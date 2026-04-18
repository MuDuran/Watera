# Revisao 2026-04-17 - Onboarding de Meta Diaria

## Contexto

Esta revisao cobre a etapa em que o Watera passou a sugerir uma meta diaria no primeiro acesso do usuario.

O fluxo implementado inclui:

- onboarding inicial para instalacoes limpas
- calculo de meta sugerida com base em peso, perfil e nivel de atividade
- persistencia do perfil basico do usuario
- migracao de estados antigos para nao forcar onboarding em usuarios existentes
- explicacao das fontes usadas como base da estimativa
- ferramenta de teste para reabrir o onboarding em ambiente de desenvolvimento

## Criterios Da Revisao

Foram feitos tres ciclos de revisao com os mesmos criterios combinados no projeto:

- boas praticas de codigo
- busca por bugs
- busca por corner cases
- melhoria do codigo atual
- preservacao da experiencia do usuario

## Revisao 1

### Achado 1 - Peso sem limite superior ou inferior realista

Problema:
O onboarding aceitava qualquer peso maior que zero. Isso permitia valores como `1 kg` ou `720 kg`, que poderiam gerar metas irreais.

Risco:
Um erro simples de digitacao poderia criar uma meta diaria absurda e confundir o usuario logo no primeiro uso.

Correcao aplicada:
Foi criada uma validacao de faixa para peso de perfil:

- minimo: `20 kg`
- maximo: `300 kg`

Tambem foi adicionada a mensagem:

```text
Informe um peso entre 20 kg e 300 kg.
```

Arquivos afetados:

- `mobile/src/utils/hydration.ts`
- `mobile/src/screens/OnboardingScreen.tsx`
- `mobile/src/storage/appStorage.ts`
- `mobile/__tests__/App.test.tsx`
- `mobile/__tests__/hydration.test.ts`

Resultado:
O fluxo agora evita metas fora de uma faixa minima razoavel e os testes cobrem esse comportamento.

## Revisao 2

### Resultado

Nao foram encontrados novos bugs bloqueantes.

Pontos verificados:

- usuarios novos continuam vendo o onboarding
- usuarios antigos com estado salvo valido nao sao forcados a ver onboarding
- estados antigos sem `hasCompletedOnboarding` sao tratados como usuarios existentes
- a meta sugerida e salva no estado atual apos conclusao do onboarding
- a ferramenta de teste reabre o onboarding sem apagar o consumo do dia

Observacao:
A funcao de calculo continua propositalmente simples. Ela deve ser tratada como estimativa inicial, nao como prescricao medica.

## Revisao 3

### Resultado

Nao foram encontrados novos bugs ou ajustes obrigatorios.

Pontos verificados:

- tipos TypeScript permanecem coerentes com o novo estado persistido
- `AsyncStorage` continua recebendo um unico estado serializado
- a migracao de estado antigo nao quebra historico, consumo atual ou modal de novo dia
- testes automatizados cobrem instalacao limpa, usuario antigo, onboarding concluido e peso fora da faixa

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
46 testes passaram
0 falhas
```

## Conclusao

A etapa esta considerada concluida.

O onboarding de meta diaria esta funcional, testado e protegido contra o principal corner case identificado nesta revisao: entrada de peso irrealista.

## Proximos Passos Recomendados

- permitir alterar manualmente a meta diaria em Configuracoes
- permitir recalcular a meta sugerida em Configuracoes
- refinar visualmente o onboarding depois de mais testes manuais
- documentar a formula da meta em uma pagina de produto ou ajuda
