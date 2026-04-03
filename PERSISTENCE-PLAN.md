# Plano Tecnico De Persistencia Local - Watera

## Objetivo Desta Etapa

O objetivo desta etapa e fazer o Watera lembrar do estado do usuario mesmo depois que o app for fechado.

Ao final desta implementacao, o aplicativo deve:

- salvar a meta diaria
- salvar o total consumido no dia
- salvar os registros feitos no dia
- restaurar esses dados ao abrir o app novamente
- detectar quando um novo dia comecar
- exibir um feedback visual com o resumo do dia anterior
- permitir que o usuario confirme o inicio do novo dia
- resetar os dados diarios somente depois da confirmacao

## Por Que Esta Etapa Vem Agora

Hoje o app funciona visualmente e a logica principal esta testada, mas os dados ainda vivem apenas em memoria.

Isso significa que:

- se o usuario fechar o app, perde tudo
- o app ainda nao funciona como ferramenta real de acompanhamento

A persistencia local e o proximo passo mais importante porque transforma a interface atual em uma experiencia util de verdade.

## Escopo Desta Etapa

Nesta etapa, vamos implementar:

1. armazenamento local com `AsyncStorage`
2. leitura dos dados salvos ao abrir o app
3. escrita dos dados quando o estado mudar
4. deteccao de virada do dia baseada na data atual
5. exibicao de um modal de resumo do dia anterior
6. reset diario confirmado pelo usuario
7. estrutura de dados para historico do dia

Nesta etapa, ainda nao vamos implementar:

- sincronizacao em nuvem
- login
- notificacoes
- tela completa de configuracoes

## Dados Que Precisamos Salvar

Para esta etapa, eu recomendo salvar um unico objeto de estado persistido.

### Estrutura sugerida

- `dailyGoalMl`
- `todayTotalMl`
- `todayEntries`
- `lastUpdatedDate`
- `pendingDaySummary`

### O que cada campo representa

- `dailyGoalMl`
  - meta diaria atual do usuario
- `todayTotalMl`
  - total consumido no dia corrente
- `todayEntries`
  - lista de registros feitos no dia
- `lastUpdatedDate`
  - data usada para saber se ainda estamos no mesmo dia
- `pendingDaySummary`
  - resumo temporario do dia anterior para ser exibido ao usuario antes do reset

## Estrutura Dos Registros

Cada registro do dia pode seguir uma estrutura simples:

- `id`
- `amountMl`
- `createdAt`

### O que cada campo representa

- `id`
  - identificador unico do registro
- `amountMl`
  - quantidade registrada
- `createdAt`
  - horario em que o consumo foi registrado

## Exemplo Conceitual Do Estado Persistido

```json
{
  "dailyGoalMl": 2000,
  "todayTotalMl": 620,
  "todayEntries": [
    {
      "id": "entry-1",
      "amountMl": 250,
      "createdAt": "2026-04-03T09:10:00.000Z"
    },
    {
      "id": "entry-2",
      "amountMl": 370,
      "createdAt": "2026-04-03T11:40:00.000Z"
    }
  ],
  "lastUpdatedDate": "2026-04-03"
}
```

## Decisao De Modelagem

Eu recomendo guardar tudo em uma unica chave do `AsyncStorage`.

Exemplo conceitual:

- `@watera/app-state`

### Por que guardar em uma chave unica

- simplifica leitura
- simplifica escrita
- reduz chance de inconsistencias entre partes do estado
- e suficiente para o tamanho atual do app

### Trade-off

- se o estado crescer muito no futuro, talvez valha separar em chaves menores

Para a V1, a chave unica e a melhor escolha.

## Regra Da Virada Do Dia

Essa e uma das regras mais importantes da etapa.

### O problema

Se o usuario beber agua hoje, fechar o app e abrir amanha, o total de ontem nao pode continuar valendo.

### Solucao recomendada

Ao carregar o estado salvo:

1. ler `lastUpdatedDate`
2. comparar com a data atual
3. se for o mesmo dia:
   - restaurar tudo normalmente
4. se for um novo dia:
   - preparar um resumo do dia anterior
   - exibir um modal ou pop-up com esse resumo
   - aguardar a confirmacao do usuario
   - somente depois resetar `todayTotalMl`
   - somente depois resetar `todayEntries`
   - manter a meta diaria
   - atualizar `lastUpdatedDate`

### Decisao importante

Eu recomendo usar uma comparacao por data local no formato:

- `YYYY-MM-DD`

Isso e suficiente para esta etapa e evita depender de horarios completos para detectar a virada do dia.

### Feedback Visual Recomendado

Quando um novo dia for detectado e houver dados do dia anterior, o app deve mostrar um feedback visual como:

- titulo curto de encerramento do dia
- total consumido no dia anterior
- quantidade de registros feitos
- mensagem convidando o usuario a iniciar o novo dia
- botao de confirmacao

Exemplo conceitual:

- `Ontem voce bebeu 1.560 ml`
- `Foram 5 registros ao longo do dia`
- botao: `Iniciar novo dia`

### Regra De UX

O objetivo nao e apenas resetar o estado tecnico, mas comunicar claramente ao usuario que:

- o dia anterior foi encerrado
- o consumo foi contabilizado
- o novo dia esta pronto para comecar

## Fluxo De Persistencia

### 1. Ao abrir o app

- ler o estado do `AsyncStorage`
- validar se ele existe
- comparar a data salva com a data atual
- restaurar os dados normalmente se ainda for o mesmo dia
- preparar o resumo do dia anterior se a data mudou
- exibir o modal e aguardar confirmacao antes do reset

### 2. Ao registrar consumo

- atualizar o estado em memoria
- salvar o novo estado no `AsyncStorage`

### 3. Ao confirmar o inicio do novo dia

- fechar o modal de resumo
- resetar total e registros diarios
- manter a meta diaria
- atualizar a data salva
- persistir o novo estado

### 4. Ao alterar meta diaria no futuro

- atualizar o estado
- salvar novamente

## Estrutura De Arquivos Recomendada

Eu sugiro criar estes arquivos:

- `mobile/src/storage/appStorage.ts`
- `mobile/src/types/hydration.ts`
- possivelmente `mobile/src/utils/date.ts`
- possivelmente `mobile/src/components/DaySummaryModal.tsx`

### Papel de cada arquivo

#### `appStorage.ts`

Responsavel por:

- salvar estado
- ler estado salvo
- resetar ou normalizar quando necessario

#### `hydration.ts` em `types/`

Responsavel por:

- declarar tipos do estado persistido
- declarar tipo dos registros diarios

#### `date.ts`

Responsavel por:

- gerar a data local atual no formato usado para comparacao

#### `DaySummaryModal.tsx`

Responsavel por:

- exibir o resumo do dia anterior
- apresentar o botao de confirmacao
- isolar a interface dessa regra de transicao entre dias

## Funcoes Sugeridas

### Em `appStorage.ts`

- `loadAppState()`
- `saveAppState(state)`
- `getInitialAppState()`
- `buildPreviousDaySummary(state)`

### Em `date.ts`

- `getTodayDateKey()`

### Em `types/hydration.ts`

- `HydrationEntry`
- `PersistedHydrationState`
- `PreviousDaySummary`

## Comportamento Esperado No App

Depois dessa etapa:

1. o usuario registra agua
2. fecha o app
3. abre o app de novo
4. o valor continua la

E tambem:

1. o usuario registrou agua ontem
2. abre o app no dia seguinte
3. o app mostra um resumo visual do dia anterior
4. o usuario confirma o inicio do novo dia
5. o total diario volta para zero
6. a meta continua preservada

## Ordem Ideal De Implementacao

### Etapa 1. Instalar e configurar `AsyncStorage`

Motivo:

- preparar a base da persistencia

### Etapa 2. Criar os tipos do estado persistido

Motivo:

- deixar claro quais dados fazem parte da persistencia

### Etapa 3. Criar utilitario de data local

Motivo:

- isolar a regra da virada do dia

### Etapa 4. Criar camada de storage

Motivo:

- separar persistencia da interface

### Etapa 5. Criar o modal de resumo do dia anterior

Motivo:

- transformar a virada do dia em uma experiencia clara para o usuario

### Etapa 6. Integrar storage ao `App.tsx`

Motivo:

- carregar estado ao abrir
- salvar quando houver mudancas

### Etapa 7. Adicionar testes unitarios

Motivo:

- validar persistencia
- validar reset diario
- validar restauracao do estado
- validar o fluxo de confirmacao do novo dia

## Testes Que Devem Existir

Eu recomendo cobrir pelo menos estes cenarios:

1. carregar estado inexistente retorna estado inicial
2. salvar estado funciona corretamente
3. carregar estado do mesmo dia restaura os dados
4. carregar estado de outro dia gera um resumo do dia anterior
5. o reset diario so acontece depois da confirmacao
6. meta diaria continua preservada apos reset diario
7. registrar novo consumo atualiza o estado salvo

## Riscos Tecnicos Desta Etapa

- misturar regra de negocio com leitura e escrita de storage
- falhar no tratamento da virada do dia
- resetar o estado cedo demais antes de mostrar o resumo
- salvar um estado inconsistente
- nao tratar erro de leitura ou parse de JSON

## Minha Recomendacao Final

O foco da implementacao deve ser:

- simplicidade
- consistencia dos dados
- separacao entre interface e persistencia

Se fizermos isso bem agora, as proximas etapas ficam muito mais faceis:

- lista de registros do dia
- tela de configuracoes
- notificacoes locais
