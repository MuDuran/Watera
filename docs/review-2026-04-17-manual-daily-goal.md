# Revisao 2026-04-17 - Alteracao Manual Da Meta Diaria

## Contexto

Esta revisao cobre a etapa em que o Watera passou a permitir alterar manualmente a meta diaria na tela de Configuracoes.

O fluxo implementado inclui:

- campo para digitar uma nova meta diaria em ml
- validacao de faixa segura para meta manual
- aviso para metas altas
- bloqueio para metas fora da faixa suportada
- atualizacao automatica da tela Hoje via estado global
- persistencia pelo estado ja salvo no `AsyncStorage`

## Regra De Produto Validada

A regra adotada foi baseada em pesquisa sobre ingestao adequada de agua e risco de excesso:

- `500 ml` a `4.000 ml`: salva normalmente
- `4.001 ml` a `8.000 ml`: salva com aviso de atencao
- abaixo de `500 ml` ou acima de `8.000 ml`: bloqueia

## Revisao 1

### Achado 1 - Microcopy desatualizada na tela de Configuracoes

Problema:
A secao de meta diaria ainda dizia que em breve o usuario poderia ajustar a meta, mesmo depois da funcionalidade ter sido implementada.

Risco:
O usuario poderia ficar confuso, porque a tela oferecia o campo de ajuste mas o texto ainda parecia falar de uma funcionalidade futura.

Correcao aplicada:
O texto foi atualizado para deixar claro que o ajuste manual ja esta disponivel e que, futuramente, teremos recalculo de sugestao.

Resultado:
A interface agora comunica corretamente o estado atual do produto.

### Achado 2 - Teste automatizado nao cobria limite inferior

Problema:
Os testes cobriam bloqueio para meta acima de `8.000 ml`, mas nao cobriam explicitamente valores abaixo de `500 ml`.

Risco:
Uma regressao futura poderia permitir metas baixas demais sem ser detectada pelos testes.

Correcao aplicada:
Foi adicionado teste para bloquear `300 ml`.

Resultado:
Agora os limites inferior e superior estao cobertos.

## Revisao 2

### Resultado

Nao foram encontrados novos problemas bloqueantes.

Pontos verificados:

- a nova meta altera apenas o dia atual
- dias anteriores permanecem preservados no historico
- a tela Hoje reflete automaticamente a meta atualizada
- metas altas exibem aviso sem bloquear o usuario
- metas extremas sao bloqueadas

## Revisao 3

### Resultado

Nao foram encontrados novos ajustes obrigatorios.

Pontos verificados:

- o estado global continua centralizando a regra de atualizacao
- a validacao de meta fica concentrada nos utilitarios de hidratacao
- os testes de tela cobrem os fluxos principais
- a cobertura automatizada permanece saudavel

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
53 testes passaram
0 falhas
```

## Conclusao

A etapa esta considerada concluida.

O usuario agora consegue alterar manualmente a meta diaria com limites mais seguros, feedback claro e preservacao do historico anterior.

## Proximos Passos Recomendados

- implementar recalculo da meta sugerida em Configuracoes
- registrar mudancas de meta dentro do historico do dia
- permitir alterar quantidade padrao de registro
