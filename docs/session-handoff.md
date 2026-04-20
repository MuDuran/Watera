# Watera - Session Handoff

Data do handoff: 2026-04-20

## Como Usar Este Documento

Use este arquivo no inicio de uma nova conversa para retomar o projeto sem perder contexto.

Prompt recomendado:

```text
Leia o arquivo docs/session-handoff.md e retome o trabalho do Watera a partir dele. Responda em portugues do Brasil, siga o AGENTS.md e consulte o Notion antes de iniciar qualquer nova tarefa.
```

## Regras De Colaboracao Do Projeto

- Responder sempre em portugues do Brasil.
- Explicar conceitos de forma simples e didatica, pois o usuario esta aprendendo desenvolvimento.
- Antes de editar codigo, criar arquivo, instalar dependencia ou executar comando que altere o projeto, apresentar:
  - problema identificado;
  - abordagem proposta;
  - arquivos e comandos afetados;
  - impacto esperado.
- Aguardar aprovacao explicita antes de alterar arquivos ou ambiente.
- Nunca fazer commit, push, PR, exclusoes ou mudancas sensiveis sem autorizacao explicita.
- Usar o Notion como fonte principal para decidir proximos passos.
- Antes de iniciar nova tarefa, revisar e atualizar no Notion os status dos cards relacionados.
- Decisoes de UX/UI devem passar pelo usuario antes de implementar.
- Apos mudancas funcionais ou de experiencia do usuario, fazer bateria de testes manuais com o usuario antes de marcar a tarefa como concluida.
- Apos validacoes relevantes, executar 3 revisoes com foco em boas praticas, bugs e corner cases, registrando achados em `docs/`.
- Mensagens de commit devem ser em ingles.

## Estado Atual Do Projeto

O projeto se chama Watera.

Objetivo atual: aplicativo mobile de hidratacao em React Native/Expo.

Pasta principal:

```text
C:\Users\muril\Documents\New project
```

App mobile:

```text
mobile/
```

Stack atual:

- Expo SDK 54
- React Native
- TypeScript
- Expo Router com bottom navigation
- AsyncStorage para persistencia local
- expo-notifications para notificacoes locais
- EAS Build configurado para development build Android
- Jest + Testing Library para testes
- Prettier configurado

## Estado Do Git

Branch:

```text
master
```

Remote:

```text
origin https://github.com/MuDuran/Watera.git
```

Ultimo commit enviado para o GitHub:

```text
ee6be5f feat: add notification permission flow and reminder toggle
```

Observacao importante:

- Existem mudancas locais ainda nao commitadas com a finalizacao da logica de lembretes, atualizacao do AGENTS.md, testes e documentacao.
- Nenhum commit, push ou PR foi feito depois dessas mudancas.

## Funcionalidades Ja Implementadas

### Tela Inicial / Hoje

- Exibe progresso de hidratacao do dia.
- Mostra meta diaria atual.
- Permite registrar consumo customizado.
- Permite usar botoes rapidos:
  - 250 ml
  - 500 ml
  - 1 L
- Permite desfazer o ultimo registro.
- Lista registros do dia.
- Mostra historico recente.
- Centralizacao visual do titulo Watera foi ajustada.
- SafeAreaView do pacote correto foi adotado.

### Persistencia

- AsyncStorage salva o estado do app.
- Ao abrir no mesmo dia, restaura dados salvos.
- Ao abrir em novo dia, exibe modal de resumo do dia anterior.
- O reset do dia so acontece apos confirmacao do usuario.
- Historico tem retencao planejada de 90 dias.
- Estado antigo e parcialmente legado e normalizado para evitar crash.
- Horarios de lembrete sao persistidos e normalizados.

### Onboarding

- Primeiro acesso coleta dados minimos para sugerir meta diaria:
  - peso;
  - perfil;
  - nivel de atividade.
- Altura foi descartada por decisao de produto.
- Meta sugerida e calculada com base em peso, perfil e atividade.
- Ha botao/info explicando que a meta e estimativa, nao prescricao medica.
- Depois da meta, o usuario decide se quer ativar notificacoes.
- A configuracao de horarios so aparece se notificacoes/lembretes forem ativados.
- Ferramenta de teste permite reabrir onboarding sem apagar todo consumo salvo.

### Meta Diaria

- Usuario pode alterar meta manualmente nas Configuracoes.
- Usuario pode recalcular sugestao com novos dados.
- Valores muito altos exibem alerta.
- Alteracoes de meta sao registradas no historico do dia.
- Dias anteriores mantem a meta que era valida naquele dia.

### Navegacao

- Migrado para bottom navigation.
- Abas:
  - Hoje
  - Historico
  - Configuracoes
- Icones mantidos conforme decisao do usuario.
- Decisoes de UX sobre menu lateral vs bottom navigation foram documentadas.

### Configuracoes

- Tela de Configuracoes criada.
- Mostra meta diaria.
- Permite alterar meta manualmente.
- Permite recalcular meta sugerida.
- Possui area de Lembretes.
- O toggle de lembretes controla notificacoes reais.
- Horarios de lembrete aparecem apenas quando lembretes estao ativados.
- Em desenvolvimento, possui ferramentas de teste:
  - reabrir onboarding;
  - disparar notificacao de teste.

### Notificacoes E Lembretes

- `expo-notifications` instalado.
- `expo-dev-client` instalado.
- EAS development build configurado.
- Build Android gerada, instalada e validada.
- Notificacao local de teste funciona.
- Som da notificacao validado manualmente.
- Pedido de permissao acontece com contexto.
- Se o sistema negar permissao, o Watera mantem/desativa o toggle corretamente.
- Lembretes locais reais sao agendados nos horarios escolhidos.
- Desligar lembretes cancela notificacoes futuras do Watera.
- Alterar horarios com lembretes ativos cancela e reagenda notificacoes.
- Cancelamento filtra apenas notificacoes do Watera para nao afetar features futuras.

## Arquivos Tecnicos Relevantes

### Estado e Persistencia

```text
mobile/src/types/hydration.ts
mobile/src/context/HydrationContext.tsx
mobile/src/storage/appStorage.ts
mobile/src/utils/reminders.ts
```

Campos importantes:

```ts
notificationPermissionPromptStatus: 'notAsked' | 'accepted' | 'dismissed'
areReminderNotificationsEnabled: boolean
reminderTimes: HydrationReminderTime[]
```

### Notificacoes

```text
mobile/src/notifications/notifications.ts
```

Funcoes importantes:

```ts
hasNotificationPermission()
requestNotificationPermission()
scheduleTestHydrationNotification()
scheduleHydrationReminderNotifications()
cancelHydrationReminderNotifications()
```

### Onboarding

```text
mobile/src/screens/OnboardingScreen.tsx
```

Responsavel por:

- coletar dados da meta sugerida;
- pedir ativacao/permissao de notificacoes;
- liberar configuracao de horarios apenas quando lembretes estao ativos;
- concluir onboarding com estado coerente.

### Configuracoes

```text
mobile/src/screens/SettingsScreen.tsx
```

Responsavel por:

- meta diaria;
- recalculo de meta;
- toggle de lembretes;
- edicao de horarios quando lembretes estao ativos;
- reagendamento ao alterar horarios;
- ferramenta de teste de notificacao;
- ferramenta de teste de onboarding.

### Editor De Horarios

```text
mobile/src/components/ReminderTimesEditor.tsx
```

Responsavel por:

- adicionar horario;
- editar horario;
- remover horario;
- validar formato `HH:MM`;
- bloquear horarios duplicados.

## Validacoes Recentes

Ultima validacao tecnica executada em 2026-04-20:

```powershell
cd mobile
npm run format:check
npx tsc --noEmit
npm run test:coverage -- --runInBand
```

Resultado:

```text
14 suites passando
80 testes passando
```

Validacao manual:

- Usuario confirmou os testes manuais do fluxo de lembretes locais.
- Card de lembretes locais foi atualizado como concluido no Notion.

## Build / Android

Development build Android ja foi configurada e validada.

Arquivo EAS:

```text
mobile/eas.json
```

Package Android:

```text
com.muranzito.watera
```

Comandos uteis:

```powershell
cd mobile
npx expo start --dev-client
```

Limpar dados do app no emulador:

```powershell
adb shell pm clear com.muranzito.watera
```

Abrir app via adb:

```powershell
adb shell monkey -p com.muranzito.watera 1
```

Instalar APK local, se existir:

```powershell
adb install -r mobile\builds\watera-development.apk
```

Observacao: `mobile/builds/` esta no `.gitignore` para evitar commitar APKs grandes.

## Notion

Data source principal:

```text
collection://627e73f6-2f3b-47d8-8c07-2df3efc48a50
```

Nome:

```text
Watera Tasks
```

Status usados:

- Todo
- In Progress
- Done
- Descartado

Cards tecnicos/logicos relevantes concluidos:

- Criar onboarding para calcular meta diaria sugerida
- Salvar perfil basico do usuario
- Permitir alterar meta diaria
- Adicionar opcao de recalcular meta sugerida
- Registrar mudancas de meta no historico do dia
- Definir horarios de lembrete
- Implementar lembretes locais com cancelamento e reagendamento
- Pedir permissao para notificacoes
- Solicitar permissao de notificacoes no fluxo inicial
- Exibir controle visual de lembretes nas configuracoes
- Garantir som no momento do lembrete
- Validar notificacoes locais com botao de teste

Cards descartados/incorporados:

- Permitir alterar quantidade padrao
- Cancelar e reagendar notificacoes ao mudar configuracoes foi incorporado ao card de lembretes locais.

## Fase Atual

A fase de backend/logica local da V1 esta considerada fechada.

Proxima macro fase:

```text
Branding e UX/UI do Watera
```

Card de UX ja existente no Notion:

```text
Refinar hierarquia visual e UX da tela inicial
```

Observacao:

- O card `Evoluir historico para visualizacao em calendario` ainda esta como Todo, mas deve ser tratado como evolucao de UX/historico, nao como bloqueador da fase de logica.

## Proximo Bloco Sugerido

Iniciar Branding e UX/UI:

- Definir direcao visual do Watera.
- Revisar tom de voz e microcopy.
- Refinar tela inicial.
- Refinar onboarding e Configuracoes com base na nova logica de lembretes.
- Decidir se o historico por calendario entra agora ou fica para uma etapa posterior.

## Documentos Relevantes

```text
docs/history-plan.md
docs/navigation-decision.md
docs/navigation-implementation-comparison.md
docs/review-2026-04-12-navigation-migration.md
docs/review-2026-04-19-local-notifications-dev-build.md
docs/review-2026-04-19-notification-permission-toggle.md
docs/review-2026-04-19-reminder-times-onboarding.md
docs/review-2026-04-19-local-reminder-scheduling.md
docs/technical-logic-closeout-2026-04-20.md
```
