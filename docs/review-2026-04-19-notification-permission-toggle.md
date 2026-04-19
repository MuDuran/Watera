# Revisao - Permissao e Toggle de Lembretes

Data: 2026-04-19

## Contexto

Esta revisao cobre a etapa em que o Watera passou a:

- pedir permissao de notificacoes apos o onboarding, com contexto para o usuario;
- exibir um toggle de lembretes nas configuracoes;
- mostrar o status visual dos lembretes;
- impedir o disparo de notificacao de teste quando os lembretes estao desativados.

## Revisao 1 - Fluxo Principal e Coerencia de Produto

### Pontos avaliados

- O convite de permissao aparece somente depois que o estado do app foi carregado.
- O convite nao aparece durante o onboarding.
- O usuario pode aceitar ou recusar sem bloquear o uso do app.
- A tela de configuracoes mostra se os lembretes estao ativados ou desativados.
- O botao de teste respeita o toggle de lembretes.

### Resultado

Nao foram encontrados bugs bloqueantes no fluxo principal.

### Decisoes confirmadas

O toggle deve ser a fonte de verdade do Watera para decidir se uma notificacao de teste pode ser disparada.

## Revisao 2 - Persistencia, Permissao do Sistema e Corner Cases

### Achado

Foi identificado um corner case: se o usuario ativasse os lembretes no Watera, mas depois removesse a permissao de notificacoes diretamente nas configuracoes do Android, o app ainda poderia exibir o toggle como ativado ate uma nova interacao.

### Risco

O usuario poderia ver um estado incoerente:

- Watera dizendo que lembretes estao ativados;
- sistema operacional negando a permissao;
- notificacao de teste falhando sem atualizar o estado visual.

### Correcao aplicada

Quando a notificacao de teste detecta `permission-denied`, o app agora:

- desativa `areReminderNotificationsEnabled`;
- marca o convite de permissao como `dismissed`;
- mostra o feedback `Permissao de notificacao nao concedida.`

### Teste adicionado

Foi adicionado um teste automatizado garantindo que, se o sistema negar permissao durante o disparo de teste, o status visual muda para `lembretes desativados`.

## Revisao 3 - Boas Praticas e Manutencao

### Pontos avaliados

- Separacao entre estado do app, storage e servico de notificacoes.
- Compatibilidade com estados antigos salvos antes dos novos campos.
- Clareza dos nomes usados no estado persistido.
- Cobertura de testes para permissao concedida, permissao negada e toggle desligado.

### Resultado

Nao foram encontrados novos bugs nesta revisao.

### Risco futuro registrado

Hoje ainda nao temos lembretes reais agendados por horario. Quando essa etapa for implementada, desligar o toggle devera tambem cancelar notificacoes futuras ja agendadas. Esse ponto deve virar criterio obrigatorio da proxima task de agendamento.

## Validacoes Executadas

```powershell
npm run format:check
npx tsc --noEmit
npm run test:coverage -- --runInBand
```

Resultado:

- Prettier passou.
- TypeScript passou.
- Jest passou com 67 testes.

## Conclusao

A etapa esta adequada para seguir. O fluxo esta coerente para o usuario, o estado persistido esta protegido contra dados antigos e o principal corner case encontrado foi corrigido e coberto por teste.
