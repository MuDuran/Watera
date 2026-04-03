# Etapa 1 Da Persistencia - Plano De Implementacao

## Objetivo Deste Documento

Este documento transforma o plano geral de persistencia em uma sequencia pratica de implementacao.

O objetivo agora nao e implementar tudo de uma vez, mas definir com clareza:

- quais arquivos vamos criar
- quais responsabilidades cada arquivo tera
- quais partes entram primeiro
- quais comportamentos devem ser validados antes de seguir

## Escopo Da Etapa 1

Nesta etapa, vamos preparar a base tecnica da persistencia local do Watera.

Isso inclui:

1. instalar `AsyncStorage`
2. definir os tipos do estado persistido
3. criar utilitarios de data
4. criar a camada de storage
5. integrar o carregamento inicial no `App.tsx`

Ainda nao vamos implementar nesta etapa:

- o modal visual de resumo do dia anterior
- a lista visual de registros do dia
- a tela de configuracoes
- notificacoes

Esses itens dependem da base de persistencia estar pronta primeiro.

## Resultado Esperado Ao Final Desta Etapa

Ao final da Etapa 1, o app deve:

- carregar o estado salvo ao abrir
- restaurar o total diario e a meta
- manter os registros do dia em memoria a partir do storage
- detectar se o estado salvo pertence ao dia atual ou ao dia anterior
- preparar os dados necessarios para a transicao entre dias

Mesmo que o modal ainda nao exista visualmente, a logica para suportar esse fluxo deve estar pronta.

## Decisao De Arquitetura

Para esta etapa, eu recomendo esta estrutura:

- `mobile/src/types/hydration.ts`
- `mobile/src/utils/date.ts`
- `mobile/src/storage/appStorage.ts`

E atualizar:

- `mobile/App.tsx`

## Papel De Cada Arquivo

### `src/types/hydration.ts`

Responsavel por declarar os tipos centrais da persistencia.

Tipos recomendados:

- `HydrationEntry`
- `PersistedHydrationState`
- `PreviousDaySummary`
- `LoadAppStateResult`

### `src/utils/date.ts`

Responsavel por isolar regras simples de data.

Funcoes recomendadas:

- `getTodayDateKey()`
- `isSameDay(dateA, dateB)` se necessario

### `src/storage/appStorage.ts`

Responsavel por:

- salvar estado
- carregar estado salvo
- devolver estado inicial
- preparar resumo do dia anterior
- decidir se os dados devem ser restaurados ou preparados para reset

### `App.tsx`

Responsavel por:

- carregar os dados persistidos ao abrir
- manter estado em memoria
- salvar dados quando o usuario registrar consumo
- preparar o fluxo da virada do dia

## Tipos Recomendados

### `HydrationEntry`

Representa um registro individual de consumo.

Campos sugeridos:

- `id: string`
- `amountMl: number`
- `createdAt: string`

### `PersistedHydrationState`

Representa o estado que sera salvo no `AsyncStorage`.

Campos sugeridos:

- `dailyGoalMl: number`
- `todayTotalMl: number`
- `todayEntries: HydrationEntry[]`
- `lastUpdatedDate: string`

### `PreviousDaySummary`

Representa o resumo do dia anterior detectado na abertura do app.

Campos sugeridos:

- `totalMl: number`
- `entriesCount: number`
- `date: string`

### `LoadAppStateResult`

Representa o resultado do carregamento do storage.

Campos sugeridos:

- `state: PersistedHydrationState`
- `previousDaySummary: PreviousDaySummary | null`
- `requiresDayResetConfirmation: boolean`

## Chave De Storage

Chave recomendada:

- `@watera/app-state`

Motivo:

- nome claro
- identificador unico do projeto
- simples de manter

## Estado Inicial Recomendado

Quando nao existir nada salvo, o app deve iniciar com:

- `dailyGoalMl = 2000`
- `todayTotalMl = 0`
- `todayEntries = []`
- `lastUpdatedDate = data de hoje`

## Fluxo De Carregamento

### Cenário 1. Nao existe estado salvo

Resultado esperado:

- retornar estado inicial
- `previousDaySummary = null`
- `requiresDayResetConfirmation = false`

### Cenário 2. Existe estado salvo do mesmo dia

Resultado esperado:

- restaurar estado salvo
- `previousDaySummary = null`
- `requiresDayResetConfirmation = false`

### Cenário 3. Existe estado salvo de outro dia

Resultado esperado:

- preservar a meta diaria
- preparar resumo do dia anterior
- devolver estado pronto para novo dia, mas sem apagar silenciosamente o contexto anterior
- `previousDaySummary` preenchido
- `requiresDayResetConfirmation = true`

## Estrategia Recomendada Para A Virada Do Dia

Aqui existe uma decisao importante.

Eu recomendo esta abordagem:

1. carregar o estado salvo
2. se for de outro dia, construir o `previousDaySummary`
3. devolver para o app:
   - a meta diaria preservada
   - o total e os registros ainda identificados como pertencentes ao dia anterior no resultado do carregamento
4. o `App.tsx` decide quando confirmar o novo dia
5. depois da confirmacao, o app reseta e salva o novo estado

### Por que essa abordagem e boa

- evita perder dados antes da confirmacao
- deixa clara a responsabilidade entre storage e interface
- facilita testar a regra da virada do dia

## Ordem Detalhada De Implementacao

### Passo 1. Instalar `AsyncStorage`

Objetivo:

- adicionar a dependencia oficial de armazenamento local

Validacao:

- dependencia instalada no projeto

### Passo 2. Criar os tipos

Arquivo:

- `src/types/hydration.ts`

Objetivo:

- declarar os contratos de dados antes da implementacao

Validacao:

- o restante do codigo consegue importar esses tipos

### Passo 3. Criar utilitario de data

Arquivo:

- `src/utils/date.ts`

Objetivo:

- gerar a chave de data local no formato `YYYY-MM-DD`

Validacao:

- funcao retorna a data esperada

### Passo 4. Criar camada de storage

Arquivo:

- `src/storage/appStorage.ts`

Objetivo:

- centralizar toda a leitura e escrita do `AsyncStorage`

Funcoes recomendadas nesta fase:

- `getInitialAppState()`
- `loadAppState()`
- `saveAppState(state)`
- `buildPreviousDaySummary(state)`
- `createNextDayState(previousState, todayDate)`

Validacao:

- leitura e escrita funcionando
- comportamento correto para estado inexistente
- comportamento correto para estado do mesmo dia
- comportamento correto para estado de outro dia

### Passo 5. Integrar ao `App.tsx`

Objetivo:

- carregar o estado salvo ao abrir
- salvar o estado depois de registrar consumo

Estados adicionais sugeridos em `App.tsx`:

- `isHydrationStateLoaded`
- `previousDaySummary`
- `requiresDayResetConfirmation`

Validacao:

- app inicia sem erro
- estado reaparece apos reiniciar o app

### Passo 6. Preparar a confirmacao de novo dia

Mesmo sem o modal visual completo, a etapa pode preparar:

- estado booleano de confirmacao pendente
- resumo do dia anterior carregado
- funcao para confirmar o novo dia

Validacao:

- a logica da transicao esta pronta para receber o modal na etapa seguinte

## Testes Recomendados Nesta Etapa

### Testes de utilitarios de data

- retorna a data local corretamente

### Testes da camada de storage

- retorna estado inicial quando nao ha dados
- salva e carrega corretamente
- detecta mesmo dia
- detecta novo dia
- cria resumo do dia anterior corretamente
- preserva meta diaria na virada do dia

### Testes do `App.tsx`

- restaura o total salvo
- salva novos consumos
- prepara estado de confirmacao quando abre em um novo dia

## Riscos Desta Etapa

- acoplar demais a interface ao storage
- implementar reset diario cedo demais
- deixar a regra de data espalhada por varios arquivos
- misturar responsabilidade de leitura, reset e exibicao

## Definicao De Pronto

Podemos considerar a Etapa 1 concluida quando:

1. `AsyncStorage` estiver instalado
2. o estado persistido estiver tipado
3. o app restaurar os dados ao abrir
4. a virada do dia estiver detectada corretamente
5. a base para o resumo do dia anterior estiver pronta
6. os testes cobrirem essa nova logica

## Proximo Passo Depois Desta Etapa

Quando a Etapa 1 estiver concluida, o passo seguinte sera:

- criar o modal visual de resumo do dia anterior
- conectar o botao de confirmacao ao reset do novo dia

Isso vai transformar a base tecnica da persistencia em uma experiencia real para o usuario.
