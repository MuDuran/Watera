# Plano Tecnico Do Historico Multi-Dia - Watera

## Objetivo Desta Etapa

O objetivo desta etapa e fazer o Watera deixar de lembrar apenas do dia atual e passar a guardar tambem os dias anteriores.

Ao final desse bloco, o app deve ser capaz de:

- manter o estado do dia atual
- arquivar o dia anterior quando um novo dia comecar
- preservar esse historico no armazenamento local
- preparar a base para uma futura tela de historico
- preparar a base para uma futura visualizacao em calendario

## Por Que Esta Etapa Vem Agora

Neste momento, o app ja consegue:

- registrar consumos
- salvar o estado atual
- restaurar o estado ao abrir
- detectar a virada do dia
- mostrar um resumo do dia anterior

O passo seguinte natural e:

- transformar o dia anterior em historico persistido, em vez de apenas descartar os dados apos a confirmacao

Sem isso, o usuario consegue acompanhar o presente, mas nao consegue consultar seu passado.

## Escopo Desta Etapa

Nesta etapa, vamos implementar:

1. modelagem de historico por data
2. persistencia desse historico no storage local
3. arquivamento do dia anterior no momento da confirmacao do novo dia
4. leitura do historico salvo junto com o estado atual

Nesta etapa, ainda nao vamos implementar:

- tela visual de historico
- calendario
- filtros por periodo
- estatisticas semanais ou mensais

## Decisao De Produto

O historico deve funcionar por dia.

Cada dia arquivado deve representar:

- a data
- o total consumido
- a lista de registros daquele dia
- opcionalmente a meta que estava vigente naquele dia

Essa decisao e importante porque o usuario pensa em hidratacao por ciclos diarios.

## Estrutura Recomendada

Eu recomendo evoluir o estado persistido para incluir:

- `currentDay`
- `historyByDate`

## Estrutura Conceitual Sugerida

### `currentDay`

Representa o dia atual em andamento.

Campos sugeridos:

- `date`
- `dailyGoalMl`
- `totalMl`
- `entries`

### `historyByDate`

Representa os dias anteriores arquivados.

Estrutura sugerida:

- objeto indexado por data

Exemplo conceitual:

```json
{
  "historyByDate": {
    "2026-04-03": {
      "date": "2026-04-03",
      "dailyGoalMl": 2000,
      "totalMl": 1560,
      "entries": [
        {
          "id": "entry-1",
          "amountMl": 250,
          "createdAt": "2026-04-03T09:10:00.000Z"
        }
      ]
    }
  }
}
```

## Por Que Usar Um Objeto Indexado Por Data

Eu recomendo usar um objeto indexado por data e nao um array simples.

### Vantagens

- acesso direto por chave de data
- mais facil consultar um dia especifico no futuro
- combina bem com historico por calendario
- evita buscas lineares para casos simples

### Trade-off

- se quisermos ordenar dias, precisaremos ordenar as chaves depois

Para a nossa evolucao planejada, esse formato vale a pena.

## Tipos Recomendados

### `HydrationDayRecord`

Representa um dia completo de consumo.

Campos sugeridos:

- `date: string`
- `dailyGoalMl: number`
- `totalMl: number`
- `entries: HydrationEntry[]`

### `HydrationHistoryByDate`

Representa o mapa de historico.

Formato sugerido:

- `Record<string, HydrationDayRecord>`

### Evolucao do estado persistido

O estado principal pode passar a ter:

- `currentDay: HydrationDayRecord`
- `historyByDate: HydrationHistoryByDate`

## Regra Principal Desta Etapa

Quando o usuario confirmar o inicio de um novo dia:

1. o dia anterior deve ser salvo no historico
2. o novo dia atual deve ser criado vazio
3. a meta diaria deve ser preservada no novo dia
4. o storage deve ser atualizado com:
   - novo `currentDay`
   - `historyByDate` atualizado

## Fluxo Da Virada Do Dia Com Historico

### Antes desta etapa

Na confirmacao do novo dia:

- resetamos o dia atual
- descartamos os detalhes do dia anterior depois do resumo

### Depois desta etapa

Na confirmacao do novo dia:

- arquivamos o dia anterior em `historyByDate`
- criamos um novo `currentDay`
- preservamos a meta
- salvamos tudo no `AsyncStorage`

## Arquivos Que Devem Evoluir

Eu recomendo alterar:

- `mobile/src/types/hydration.ts`
- `mobile/src/storage/appStorage.ts`
- `mobile/App.tsx`

Talvez tambem:

- `mobile/src/utils/history.ts`

se a transformacao de historico crescer o bastante para justificar um utilitario proprio.

## Responsabilidade De Cada Arquivo

### `types/hydration.ts`

Deve passar a descrever:

- o dia atual
- o historico por data
- o novo formato persistido

### `appStorage.ts`

Deve passar a:

- salvar e carregar o novo formato
- arquivar dias anteriores
- preservar compatibilidade com o estado atual se necessario

### `App.tsx`

Deve:

- trabalhar com a nova estrutura de estado
- continuar exibindo o dia atual
- confirmar o novo dia arquivando o anterior

## Compatibilidade E Migracao

Aqui existe um ponto importante.

Ja temos usuarios de teste com um formato persistido atual.

Entao precisamos decidir:

- quebrar o formato antigo
ou
- suportar uma migracao simples

### Minha recomendacao

Implementar uma migracao simples.

Se o storage antigo tiver o formato:

- `dailyGoalMl`
- `todayTotalMl`
- `todayEntries`
- `lastUpdatedDate`

o loader pode converter isso para o novo formato com:

- `currentDay`
- `historyByDate`

Isso evita comportamento estranho em quem ja testou o app.

## Ordem Ideal De Implementacao

### Etapa 1. Evoluir os tipos

Objetivo:

- formalizar o novo modelo de historico

### Etapa 2. Atualizar a camada de storage

Objetivo:

- carregar e salvar o novo formato
- migrar o formato antigo se necessario

### Etapa 3. Implementar a funcao de arquivamento

Objetivo:

- mover o dia anterior para `historyByDate` no momento certo

### Etapa 4. Integrar ao `App.tsx`

Objetivo:

- continuar mostrando o dia atual
- arquivar o dia anterior quando o novo dia for confirmado

### Etapa 5. Atualizar testes

Objetivo:

- validar migracao
- validar arquivamento
- validar preservacao da meta
- validar persistencia do historico

## Testes Recomendados

1. migrar o estado antigo para o novo formato
2. carregar corretamente um estado ja no novo formato
3. arquivar o dia anterior ao confirmar novo dia
4. preservar a meta no novo dia
5. manter historico salvo depois de fechar e abrir o app
6. nao sobrescrever um historico ja existente indevidamente

## Riscos Desta Etapa

- sobrescrever o historico ao salvar um novo dia
- perder compatibilidade com estados persistidos antigos
- misturar demais o estado atual com o historico
- dificultar a futura tela de historico por escolher uma estrutura ruim agora

## Definicao De Pronto

Podemos considerar essa etapa concluida quando:

1. o dia anterior passa a ser arquivado ao confirmar o novo dia
2. o historico fica salvo no storage local
3. o app continua restaurando corretamente o dia atual
4. a estrutura ja suporta listar dias anteriores no futuro
5. os testes cobrirem o novo comportamento

## Proximo Passo Depois Desta Etapa

Quando essa etapa estiver pronta, o proximo passo natural sera:

- criar uma tela simples de historico em lista

Essa tela sera muito mais facil de implementar porque os dados ja estarao organizados por data.
