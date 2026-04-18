# Revisao 2026-04-17 - Recalculo Da Meta Sugerida

## Contexto

Esta revisao cobre a etapa em que o Watera passou a permitir recalcular a meta sugerida dentro da tela de Configuracoes.

O fluxo implementado inclui:

- informacao de peso, perfil usado na estimativa e nivel de atividade
- exibicao de uma nova sugestao de meta diaria
- aplicacao da meta sugerida ao dia atual
- validacao de peso entre `20 kg` e `300 kg`
- reutilizacao da mesma regra de calculo usada no onboarding

## Revisao 1

### Achado 1 - Perfil usado no recálculo não era salvo

Problema:
Ao aplicar uma meta recalculada, a tela atualizava `currentDay.dailyGoalMl`, mas nao atualizava `userProfile`.

Risco:
O usuario poderia recalcular a meta com novos dados, mas ao abrir Configuracoes futuramente o app ainda teria o perfil anterior como base.

Correcao aplicada:
Foi adicionada uma funcao especifica no contexto:

```ts
handleUpdateSuggestedDailyGoal(userProfile)
```

Ela atualiza:

- `userProfile`
- `currentDay.dailyGoalMl`

Resultado:
O recálculo agora altera a meta ativa e tambem preserva os dados usados para gerar essa sugestao.

### Achado 2 - Texto da tela ainda tratava recálculo como futuro

Problema:
A descricao da meta dizia que o usuario poderia recalcular uma nova sugestao futuramente, mesmo com a funcionalidade ja implementada.

Risco:
Microcopy incoerente pode gerar duvida sobre o que esta ou nao disponivel na tela.

Correcao aplicada:
O texto foi atualizado para comunicar que o usuario pode ajustar manualmente ou recalcular uma sugestao na propria tela.

Resultado:
A comunicacao da interface ficou alinhada com o comportamento atual.

## Revisao 2

### Resultado

Nao foram encontrados novos problemas bloqueantes.

Pontos verificados:

- o recálculo usa a mesma funcao do onboarding
- o peso fora da faixa continua bloqueado
- a meta recalculada atualiza o dia atual
- o perfil usado no recálculo passa a ser mantido no estado
- dias anteriores continuam preservados

## Revisao 3

### Resultado

Nao foram encontrados novos ajustes obrigatorios.

Pontos verificados:

- testes cobrem fluxo feliz do recálculo
- testes cobrem peso invalido no recálculo
- TypeScript cobre a assinatura da nova funcao do contexto
- Prettier e cobertura continuam saudaveis

## Validacao Automatizada

Comandos executados:

```powershell
npm run format:check
npx tsc --noEmit
npm run test:coverage -- --runInBand
```

Resultado:

```text
11 suites passaram
56 testes passaram
0 falhas
```

## Conclusao

A etapa esta considerada concluida.

O usuario agora consegue recalcular uma meta sugerida em Configuracoes, aplicar essa meta ao dia atual e manter os dados usados como base para proximos ajustes.

## Proximos Passos Recomendados

- registrar mudancas de meta no historico do dia
- discutir se faz sentido adicionar atalhos de consumo rapido
- revisar a organizacao visual da tela de Configuracoes, que comecou a concentrar muitos controles
