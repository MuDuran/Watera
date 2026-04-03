# Plano Da V1 - Watera

## Objetivo

A V1 do Watera deve resolver o problema principal do produto:

> ajudar a pessoa a beber agua ao longo do dia com clareza, lembretes simples e sensacao de progresso.

A primeira versao nao precisa ser completa. Ela precisa ser:

- funcional
- compreensivel
- agradavel
- facil de evoluir

## Escopo Da V1

A proposta da V1 inclui quatro capacidades centrais:

1. definir uma meta diaria de agua
2. registrar o consumo de agua
3. visualizar o progresso do dia
4. configurar lembretes simples

Essas quatro capacidades cobrem o nucleo do produto.

## O Que Fica Fora Da V1

Para manter o foco e reduzir complexidade, estes itens ficam fora da primeira versao:

- autenticacao e login
- conta de usuario
- backup em nuvem
- integracao com smartwatch
- metas automaticas baseadas em peso
- multiplos tipos de bebida com calculos complexos
- graficos avancados
- gamificacao
- notificacoes inteligentes
- onboarding elaborado

## Resumo Do Produto

Uma forma simples de resumir o Watera e:

> defina sua meta, registre seus goles e acompanhe seu progresso ao longo do dia.

## Telas Da V1

### 1. Tela Inicial / Hoje

Sera a tela principal do app.

Objetivo:

- mostrar quanto o usuario bebeu hoje
- mostrar a meta diaria
- mostrar quanto falta
- oferecer um atalho para registrar agua

Elementos sugeridos:

- titulo ou saudacao
- meta diaria
- quantidade consumida hoje
- percentual de progresso
- barra ou circulo de progresso
- quantidade restante
- botao principal para adicionar agua
- acesso rapido as configuracoes

### 2. Tela De Registro

Objetivo:

- permitir registrar a quantidade de agua de forma rapida

Elementos sugeridos:

- botoes com quantidades rapidas
- campo para valor personalizado
- confirmacao do valor selecionado
- opcionalmente um resumo curto do dia

### 3. Tela De Configuracoes

Objetivo:

- permitir personalizar o comportamento basico do app

Elementos sugeridos:

- meta diaria em ml
- quantidade padrao por copo
- horarios de lembrete
- ligar ou desligar lembretes
- horario de inicio e fim do dia

## Fluxo Principal Do Usuario

Fluxo central da V1:

1. usuario abre o app pela primeira vez
2. define a meta diaria
3. define horarios ou frequencia de lembrete
4. acessa a tela principal
5. toca em adicionar agua quando beber
6. registra a quantidade
7. visualiza o progresso atualizado

## Dados Que O App Precisa Guardar

### Configuracoes

- meta diaria em ml
- quantidade padrao por copo
- lembretes ativados ou nao
- horarios dos lembretes
- horario de inicio do dia
- horario de fim do dia

### Dados Do Dia Atual

- quantidade total consumida hoje
- lista de registros do dia
- horario de cada registro

### Estrutura Conceitual

- `dailyGoalMl`
- `defaultIntakeMl`
- `remindersEnabled`
- `reminderTimes`
- `todayTotalMl`
- `todayEntries`

## Regras De Negocio Da V1

1. o progresso do dia e calculado por `consumido / meta`
2. a interface nao deve quebrar se passar de 100%
3. ao adicionar agua, o total do dia deve ser atualizado imediatamente
4. ao virar o dia, o total deve resetar para zero
5. os dados do dia nao devem sumir ao fechar o app
6. se os lembretes estiverem desligados, o app nao deve agendar notificacoes
7. se a meta mudar, o progresso deve ser recalculado
8. o app deve impedir valores invalidos
9. No momento do lembrete, o celular do usuário deve emitir um som, como um alarme

## Persistencia

Para a V1, a persistencia recomendada e local.

Tecnologia sugerida:

- `AsyncStorage`

Motivos:

- suficiente para a primeira versao
- simples de entender
- nao exige backend
- reduz complexidade

Trade-off:

- os dados ficam apenas no aparelho

## Lembretes E Notificacoes

Para a V1, os lembretes devem ser simples.

Modelo sugerido:

- o usuario escolhe horarios especificos
- o app agenda notificacoes locais nesses horarios

Tecnologia sugerida:

- `expo-notifications`

## Direcao De Interface

A interface da V1 deve ser:

- limpa
- amigavel
- clara
- focada em habito e bem-estar

Direcao visual sugerida:

- tons ligados a agua e saude
- poucos elementos por tela
- botoes grandes
- numeros legiveis
- progresso visual forte

## Arquitetura Inicial Recomendada

Estrutura sugerida para o app:

- `components/`
- `screens/`
- `storage/`
- `types/`
- `utils/`

Papel de cada pasta:

- `components`: partes reutilizaveis da interface
- `screens`: telas do app
- `storage`: leitura e gravacao de dados locais
- `types`: tipos TypeScript
- `utils`: funcoes auxiliares e calculos

## Ordem Ideal De Implementacao

1. estruturar a base do app
2. criar a tela inicial
3. criar estado local temporario
4. implementar registro de consumo
5. calcular progresso
6. persistir dados localmente
7. criar tela de configuracoes
8. adicionar notificacoes
9. refinar visual e experiencia

## MVP Dentro Da V1

A menor entrega util possivel pode ser:

- meta diaria fixa temporaria
- botao para adicionar agua
- total consumido hoje
- barra de progresso

Depois disso, ainda dentro da V1:

- configuracao da meta
- persistencia local
- lembretes

## Riscos Tecnicos Antecipados

- virada do dia e reset do consumo
- permissao e agendamento de notificacoes
- organizacao dos dados persistidos
- aumento excessivo de escopo

## Backlog Sugerido Da V1

### Bloco 1. Base funcional

- criar layout inicial da tela principal
- mostrar meta, total e progresso
- criar botao para adicionar agua

### Bloco 2. Registro

- adicionar botoes de quantidades rapidas
- atualizar total consumido
- mostrar lista de registros do dia

### Bloco 3. Persistencia

- salvar meta diaria
- salvar registros do dia
- restaurar dados ao abrir o app

### Bloco 4. Configuracoes

- alterar meta diaria
- alterar quantidade padrao
- definir lembretes simples

### Bloco 5. Notificacoes

- pedir permissao
- agendar lembretes
- cancelar e reagendar quando houver mudancas

## Definicao Recomendada Da V1

A V1 recomendada do Watera inclui:

- tela principal com progresso diario
- registro rapido de agua consumida
- meta diaria configuravel
- armazenamento local
- lembretes simples por horario
