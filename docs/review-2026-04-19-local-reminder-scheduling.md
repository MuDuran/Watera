# Revisao - Lembretes locais com cancelamento e reagendamento

Data: 2026-04-19

## Contexto

Esta revisao cobre a implementacao dos lembretes locais reais do Watera.

O escopo juntou dois cards do Notion:

1. Implementar lembretes locais.
2. Cancelar e reagendar notificacoes ao mudar configuracoes.

Motivo da unificacao:

- Agendar notificacoes sem cancelar/reagendar poderia gerar notificacoes duplicadas quando o usuario alterasse horarios ou desligasse lembretes.

## Validacoes automaticas executadas

```powershell
cd mobile
npm run format:check
npx tsc --noEmit
npm run test:coverage -- --runInBand
```

Resultado:

- Prettier sem problemas.
- TypeScript sem erros.
- 14 suites de teste passando.
- 80 testes passando.

## Revisao 1 - Boas praticas e fluxo de notificacao

Problema encontrado:

- O agendamento precisava identificar quais notificacoes pertencem ao Watera para nao cancelar notificacoes de outras features futuras.

Risco:

- Usar cancelamento global poderia remover notificacoes que nao fossem lembretes de hidratacao.

Correcao aplicada:

- Cada lembrete agendado recebe `data.source = "watera-reminder-notification"`.
- O cancelamento busca notificacoes agendadas e cancela apenas as que possuem esse `source`.

Resultado da revisao seguinte:

- O cancelamento ficou mais seguro e isolado para lembretes do Watera.

## Revisao 2 - Bugs e estados inconsistentes

Problema encontrado:

- Se o reagendamento falhasse depois de cancelar notificacoes antigas, o app poderia continuar exibindo lembretes como ativados, mesmo sem garantia de notificacoes futuras.

Risco:

- O usuario poderia acreditar que os lembretes estavam funcionando quando nao estavam.

Correcao aplicada:

- Quando o reagendamento falha ao mudar horarios, o app salva os novos horarios, desativa os lembretes e mostra uma mensagem orientando o usuario a ativar novamente.
- A funcao de agendamento tambem tenta limpar lembretes parciais caso alguma chamada de agendamento falhe no meio do processo.

Resultado da revisao seguinte:

- O estado visual do app fica mais honesto em caso de falha.
- O risco de notificacoes parciais ou duplicadas foi reduzido.

## Revisao 3 - Corner cases e cobertura

Problema encontrado:

- Era necessario testar os fluxos reais de notificacao alem da permissao simples.

Risco:

- Bugs poderiam aparecer somente ao ativar, desligar ou editar horarios com lembretes ativos.

Correcao aplicada:

- Foram adicionados testes para:
  - agendar lembretes diarios a partir dos horarios configurados;
  - nao agendar quando a permissao e negada;
  - cancelar somente notificacoes de lembrete do Watera;
  - limpar lembretes parciais se o agendamento falhar;
  - agendar no onboarding quando o usuario ativa lembretes;
  - cancelar ao desligar o toggle;
  - reagendar ao alterar horario com lembretes ativos.

Resultado final:

- As validacoes automaticas passaram com 80 testes.
- A tarefa ainda precisa de validacao manual com o usuario antes de ser marcada como concluida no Notion.

## Proxima validacao manual

Antes de considerar esta etapa concluida, testar com o usuario:

- ativar lembretes no onboarding;
- confirmar se notificacoes reais sao agendadas;
- desligar lembretes em Configuracoes;
- editar um horario com lembretes ativos;
- confirmar que nao aparecem notificacoes duplicadas;
- negar permissao do sistema e verificar se o app desativa os lembretes corretamente.

## Ajuste de UX apos revisao do usuario

Decisao:

- O usuario apontou que o botao de ativar notificacoes deve vir antes da criacao/customizacao de lembretes.
- A configuracao de horarios nao deve ficar disponivel quando notificacoes/lembretes estao desativados.

Correcao aplicada:

- O onboarding agora segue a ordem:
  1. meta diaria;
  2. decisao de ativar notificacoes;
  3. configuracao de horarios apenas se a permissao for concedida.
- Em Configuracoes, os horarios so aparecem quando os lembretes estao ativados.
- Se os lembretes estiverem desativados, o app mostra uma orientacao para ativar antes de escolher horarios.

Problema encontrado durante os testes:

- O primeiro ajuste agendava notificacoes ao aceitar permissao e agendava novamente ao finalizar a tela de horarios.

Risco:

- Apesar de o agendamento cancelar lembretes anteriores, isso gerava trabalho duplicado e poderia dificultar a manutencao do fluxo.

Correcao aplicada:

- O onboarding agora pede permissao primeiro, mas so agenda notificacoes depois que o usuario confirma os horarios.

Validacoes apos o ajuste:

```powershell
cd mobile
npm run format:check
npx tsc --noEmit
npm run test:coverage -- --runInBand
```

Resultado:

- Prettier sem problemas.
- TypeScript sem erros.
- 14 suites de teste passando.
- 80 testes passando.
