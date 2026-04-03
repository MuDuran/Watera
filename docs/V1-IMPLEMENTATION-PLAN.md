# Plano Tecnico Da Primeira Entrega - Watera

## Objetivo Desta Entrega

A primeira entrega implementavel do Watera deve provar o nucleo do produto com o menor nivel de complexidade possivel.

Objetivo pratico:

- exibir a meta diaria
- mostrar quanto o usuario ja bebeu no dia
- permitir registrar a quantidade de agua informada pelo usuario
- atualizar o progresso imediatamente na tela

Nesta etapa, ainda nao vamos implementar:

- persistencia local
- configuracoes editaveis
- notificacoes
- multiplas telas

Esses itens virao depois, quando a base funcional estiver validada.

## Resultado Esperado

Ao final desta entrega, o app deve abrir no emulador e mostrar:

- titulo ou cabecalho simples
- meta diaria fixa
- total consumido hoje
- percentual de progresso
- barra de progresso
- campo para informar a quantidade consumida em `ml`
- botao para registrar o consumo

Quando o usuario tocar no botao:

- o valor digitado deve ser validado
- o total consumido deve aumentar com base no valor informado
- o percentual deve ser recalculado
- a interface deve refletir o novo estado imediatamente

## Decisao De Produto Desta Etapa

Vamos usar uma meta fixa temporaria, por exemplo:

- `2000 ml`

Essa decisao foi escolhida porque reduz a complexidade inicial e permite focar nos conceitos centrais:

- estado
- atualizacao de interface
- calculo de progresso
- estrutura de componentes
- validacao de entrada do usuario

Regra adicional desta etapa:

- o app deve priorizar valores inteiros em `ml`
- o usuario pode digitar usando `,` ou `.`
- se o usuario informar um decimal, o valor deve ser arredondado antes do registro
- a interface deve exibir apenas valores inteiros

## Conceitos Tecnicos Que Voce Vai Aprender Aqui

Esta primeira entrega e importante pedagogicamente porque introduz:

- componente React Native
- estado com `useState`
- renderizacao reativa
- funcoes de atualizacao
- organizacao basica de interface
- separacao entre dado, logica e exibicao

## Estado Inicial Do App

Nesta entrega, o estado pode ser bem simples.

Valores sugeridos:

- `dailyGoalMl = 2000`
- `consumedMl = 0`
- `intakeInput = ""`

### O que cada valor representa

- `dailyGoalMl`
  - a meta diaria de agua
- `consumedMl`
  - quanto o usuario ja bebeu hoje
- `intakeInput`
  - o valor digitado pelo usuario no campo de entrada

## Logica Principal

A logica principal desta entrega e pequena, mas muito importante.

### 1. Ler e validar o valor informado

Quando o usuario digitar uma quantidade:

- o valor fica armazenado como texto no estado

Quando o usuario tocar no botao de registro:

- o app deve converter esse texto para numero
- o app deve validar se o valor e numerico
- o app deve validar se o valor e maior que zero
- se o valor for invalido, o registro nao deve acontecer
- se o valor for decimal, o app deve arredondar antes de salvar

Exemplo:

- entrada: `180`
- valor convertido: `180`
- registro permitido

Exemplos adicionais:

- `180,5` deve ser aceito
- `180.25` deve ser aceito
- `180.25` deve ser registrado como `180 ml`
- `180.5` deve ser registrado como `181 ml`
- `abc` deve ser rejeitado

### 2. Adicionar agua

Se o valor informado for valido:

- o app soma esse valor ao `consumedMl`
- o campo pode ser limpo depois do registro

Exemplo:

- antes: `0 ml`
- usuario informa `180`
- depois: `180 ml`

### 3. Calcular percentual

O percentual sera calculado por:

- `consumedMl / dailyGoalMl * 100`

Exemplo:

- meta: `2000 ml`
- consumido: `500 ml`
- progresso: `25%`

### 4. Limitar visualmente o progresso

Mesmo que o usuario ultrapasse a meta, a barra visual nao deve quebrar.

Entao:

- o valor visual da barra deve ser limitado a `100%`
- mas o valor textual pode continuar mostrando o total real

Exemplo:

- meta: `2000 ml`
- consumido: `2250 ml`
- texto: `2250 ml`
- barra: no maximo `100%`

## Estrutura Recomendada Para Esta Primeira Entrega

Para nao complicar cedo demais, eu recomendo uma estrutura minima.

Arquivos sugeridos:

- `mobile/App.tsx`
- `mobile/src/components/ProgressCard.tsx`
- `mobile/src/components/WaterIntakeForm.tsx`
- `mobile/src/utils/hydration.ts`

## Papel De Cada Arquivo

### `App.tsx`

Responsavel por:

- armazenar o estado principal
- coordenar os componentes da tela
- conectar logica e interface

### `ProgressCard.tsx`

Responsavel por:

- exibir meta diaria
- exibir total consumido
- exibir percentual
- exibir barra de progresso

### `WaterIntakeForm.tsx`

Responsavel por:

- renderizar o campo de entrada
- renderizar o botao de registro
- controlar a interacao de entrada do usuario

### `hydration.ts`

Responsavel por:

- concentrar funcoes simples de calculo
- evitar colocar toda a logica diretamente dentro da tela

## Funcoes Utilitarias Sugeridas

No arquivo `hydration.ts`, eu sugiro algo conceitualmente assim:

- funcao para calcular percentual
- funcao para limitar valor visual da barra
- funcao para calcular quanto falta
- funcao para arredondar o valor informado
- funcao para formatar valores inteiros para exibicao

Exemplos conceituais:

- `calculateProgressPercentage(consumedMl, dailyGoalMl)`
- `getClampedProgress(progress)`
- `getRemainingMl(consumedMl, dailyGoalMl)`
- `roundWaterIntake(value)`
- `formatNumber(value)`

## Estrutura Visual Recomendada

A interface desta entrega pode ser composta por tres blocos principais:

### 1. Cabecalho

Conteudo sugerido:

- nome `Watera`
- subtitulo curto, como "Seu progresso de hoje"

### 2. Cartao De Progresso

Conteudo sugerido:

- total consumido
- meta diaria
- percentual
- barra de progresso
- quantidade restante

### 3. Area De Acao

Conteudo sugerido:

- campo de texto para informar quantos `ml` foram consumidos
- botao principal com texto como:
  - `Registrar consumo`

## Ordem Ideal De Implementacao

### Etapa 1. Preparar a estrutura

Criar:

- pasta `src/`
- subpastas `components/` e `utils/`

Motivo:

- desde o inicio o projeto fica organizado
- evita crescer tudo dentro do `App.tsx`

### Etapa 2. Ajustar o `App.tsx`

Implementar:

- estado com `useState`
- valores iniciais
- funcao de atualizar o campo de entrada
- funcao de registrar consumo
- composicao basica da tela

Motivo:

- o `App.tsx` sera o centro da primeira versao funcional

### Etapa 3. Criar o cartao de progresso

Implementar:

- componente visual de resumo
- exibicao de total, meta, percentual e restante

Motivo:

- separa a apresentacao do estado principal

### Etapa 4. Criar o botao principal

Implementar:

- componente de formulario simples
- campo de entrada para quantidade
- botao ligado ao registro

Motivo:

- mantem a interface organizada
- facilita evolucao posterior

### Etapa 5. Extrair calculos para utilitarios

Implementar:

- funcoes de calculo em arquivo proprio

Motivo:

- melhora leitura
- facilita testes futuros
- evita duplicacao de logica

### Etapa 6. Refinar visual

Implementar:

- espacamento
- hierarquia visual
- barra de progresso clara
- botao com destaque

Motivo:

- mesmo uma V1 simples precisa comunicar bem o estado do usuario

## Comportamentos Que Devem Ser Validados

Depois da implementacao, devemos testar:

1. o app abre sem erro
2. o usuario consegue digitar um valor em `ml`
3. valores invalidos nao sao registrados
4. valores decimais sao arredondados antes do registro
5. o total consumido muda corretamente com base no valor informado
6. o percentual muda corretamente
7. o campo pode ser limpo depois do registro
8. a barra visual acompanha o percentual
9. ao ultrapassar a meta, a barra nao quebra
10. os textos continuam legiveis e coerentes

## Riscos Tecnicos Desta Entrega

Os riscos sao baixos, mas existem:

- misturar logica e interface no mesmo arquivo
- nao tratar progresso acima de 100%
- nao validar corretamente o valor digitado
- inconsistencias entre o valor digitado, o valor arredondado e o valor exibido
- criar uma interface ainda muito provisoria e dificil de evoluir

Por isso a estrategia recomendada e:

- estado simples
- componentes pequenos
- calculos extraidos para utilitarios

## O Que Vem Depois Desta Entrega

Quando essa primeira entrega estiver funcionando, os proximos passos naturais serao:

1. permitir quantidades diferentes de agua
2. salvar os dados localmente com `AsyncStorage`
3. adicionar configuracao de meta diaria
4. criar tela de configuracoes
5. implementar lembretes com notificacoes locais

## Resumo Final

A primeira entrega do Watera deve ser um app de tela unica que:

- mostra uma meta diaria fixa
- mostra o progresso atual
- permite registrar a quantidade de agua informada pelo usuario
- atualiza a interface instantaneamente

Essa entrega e pequena de proposito.

Ela foi escolhida para ensinar bem os fundamentos e validar o nucleo do produto antes de adicionar persistencia, configuracoes e notificacoes.
