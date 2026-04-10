# Decisão de Navegação do Watera

## Objetivo do documento

Este documento registra o processo de decisão de produto sobre o padrão principal de navegação do `Watera`.

O objetivo é decidir, com base em produto, UX e boas práticas de design, se o aplicativo deve usar:

- um menu lateral escondido;
- ou uma barra de navegação inferior visível.

Essa decisão afeta:

- a usabilidade;
- a descoberta de funcionalidades;
- o uso com uma mão;
- a arquitetura futura para histórico e calendário;
- a consistência visual do aplicativo.

## Contexto do produto

O `Watera` é um aplicativo de lembrete de hidratação focado em interações rápidas e repetidas ao longo do dia.

A direção atual do produto já inclui, ou pretende incluir:

- `Hoje` como tela principal do uso diário;
- progresso de hidratação;
- registro de consumo;
- registros do dia atual;
- histórico de múltiplos dias;
- uma visualização futura em calendário;
- configurações e gerenciamento de lembretes.

Isso significa que a navegação deixou de ser apenas uma questão visual. Agora, ela também afeta a estrutura do produto.

## Pergunta de decisão

O `Watera` deve usar:

1. um menu lateral escondido;
2. ou uma barra de navegação inferior visível?

## Hipótese inicial

Com base no comportamento esperado do produto e na observação de aplicativos do mesmo nicho, a hipótese mais forte no momento é:

**O `Watera` deve preferir uma navegação inferior visível em vez de um menu lateral escondido.**

## Por que essa decisão importa

Aplicativos de hidratação são aplicativos de hábito. Eles costumam ser abertos com frequência e, muitas vezes, para interações muito curtas.

Isso significa que a navegação deve otimizar:

- o reconhecimento imediato;
- o baixo atrito;
- a troca rápida entre áreas principais;
- a menor carga cognitiva possível.

Se o usuário precisar abrir um menu escondido apenas para descobrir onde as coisas estão, a interação tende a ficar mais lenta e menos intuitiva.

## Observação de mercado

Durante a observação de aplicativos de hidratação, um padrão importante apareceu:

- muitos aplicativos não escondem a navegação principal em um menu lateral;
- em vez disso, mantêm a navegação visível e fácil de alcançar;
- isso costuma acontecer por meio de uma barra inferior integrada à interface.

Esse padrão é especialmente coerente em aplicativos com um número pequeno de destinos principais.

## Guias de design e plataforma

### Android / Material

As orientações do Android favorecem a navegação inferior para destinos de topo, especialmente quando o aplicativo possui poucas áreas principais.

A navegação inferior é uma boa escolha quando:

- existem cerca de `3 a 5` destinos principais;
- o usuário precisa alternar entre eles com frequência;
- o aplicativo é usado principalmente em smartphones.

Fonte:

- [BottomNavigationView — Android Developers](https://developer.android.com/reference/com/google/android/material/bottomnavigation/BottomNavigationView)

### Apple / iOS

A documentação da Apple trata as tab bars como um padrão adequado para alternar entre as principais seções de um aplicativo.

Isso combina com:

- acesso rápido;
- visibilidade persistente;
- modelos mentais simples para mobile.

Fonte:

- [UITabBarController — Apple Developer Documentation](https://developer.apple.com/documentation/uikit/uitabbarcontroller)

A Human Interface Guidelines da Apple também sugere que sidebars ocupam mais espaço e podem ser menos apropriadas que padrões mais compactos em telas menores.

Fonte:

- [Sidebars — Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/sidebars?changes=_9)

### Navegação responsiva

As orientações do Android também reforçam que o padrão de navegação pode variar conforme o tamanho da tela:

- em telas compactas, a navegação inferior tende a ser mais adequada;
- em telas maiores, navigation rail ou drawer podem se tornar mais naturais.

Isso é importante para o `Watera`, porque o foco atual é o uso em smartphones.

Fonte:

- [Responsive navigation guidance — Android Developers](https://developer.android.com/guide/navigation/responsive/config-changes?hl=en)

## Avaliação com as heurísticas de Nielsen

A seguir, está a avaliação da ideia proposta — navegação inferior visível, com aparência leve e integrada — com base nas heurísticas de usabilidade de Nielsen.

### 1. Visibilidade do status do sistema

**Ponto forte**

A navegação inferior visível mostra claramente:

- os destinos disponíveis;
- a área ativa no momento;
- para onde o usuário pode ir a seguir.

Isso é mais forte do que um menu lateral escondido.

**Risco**

Se a navegação ficar transparente ou sutil demais, o estado ativo pode ficar difícil de perceber.

### 2. Compatibilidade entre o sistema e o mundo real

**Ponto forte**

A navegação inferior é um padrão familiar em aplicativos mobile e, por isso, combina com a expectativa comum dos usuários.

**Risco**

Se os rótulos das abas forem abstratos ou técnicos demais, esse benefício diminui.

Bons rótulos para o `Watera` são simples e diretos:

- `Hoje`;
- `Histórico`;
- `Configurações`.

### 3. Controle e liberdade do usuário

**Ponto forte**

O usuário pode alternar rapidamente entre as seções principais com um toque.

**Risco**

Se a arquitetura do aplicativo não estiver bem definida, o usuário ainda pode se sentir preso dentro de determinadas seções, mesmo com uma barra inferior.

### 4. Consistência e padrões

**Ponto forte**

A navegação inferior é altamente consistente com os padrões de Android e iOS.

**Risco**

Uma personalização visual exagerada pode reduzir essa consistência e prejudicar a clareza.

### 5. Prevenção de erros

**Ponto forte**

A navegação visível reduz erros causados por destinos escondidos.

**Risco**

Se os destinos tiverem significados muito parecidos, o usuário ainda pode tocar na seção errada.

### 6. Reconhecimento em vez de memorização

**Ponto forte**

Esse é um dos argumentos mais fortes a favor da navegação inferior.

O usuário não precisa lembrar onde as funções estão escondidas. As opções permanecem visíveis o tempo todo.

### 7. Flexibilidade e eficiência de uso

**Ponto forte**

Interações frequentes entre poucas áreas principais tendem a ficar mais rápidas.

**Observação importante**

A navegação principal deve conter destinos, e não ações.

Por exemplo:

- `Hoje` é um destino;
- `Registrar consumo` é uma ação dentro da tela `Hoje`.

### 8. Estética e design minimalista

**Ponto forte**

Uma barra inferior leve e integrada pode transmitir uma sensação moderna e tranquila.

**Risco**

A ideia visual de transparência pode se tornar prejudicial se reduzir:

- o contraste;
- a clareza dos rótulos;
- a visibilidade do estado ativo;
- a acessibilidade.

### 9. Ajudar o usuário a reconhecer, diagnosticar e recuperar erros

**Observação**

A navegação, sozinha, não resolve esse ponto. Cada aba ainda precisa de bons estados vazios e mensagens claras.

### 10. Ajuda e documentação

**Observação**

Uma navegação visível e simples reduz a necessidade de ajuda, porque o produto se torna mais autoexplicativo.

## Pontos fortes da navegação inferior para o Watera

Os principais benefícios dessa abordagem para o `Watera` são:

- acesso visível às principais áreas do aplicativo;
- melhor uso com uma mão;
- menos complexidade escondida;
- menor atrito de navegação em usos recorrentes;
- melhor aderência a um produto baseado em hábito;
- preparação mais forte para os fluxos futuros de histórico e calendário.

## Problemas atuais e riscos em aberto

A ideia é promissora, mas ainda não está completamente definida.

### 1. Os destinos principais ainda não foram fechados

Este é o principal problema em aberto.

Ainda precisamos definir com precisão quais áreas realmente merecem ser destinos principais da navegação.

### 2. O conceito visual de transparência ainda está abstrato

Ainda precisamos definir:

- o nível de transparência da barra;
- se haverá blur ou apenas um fundo suave;
- a força do destaque visual da aba ativa;
- se a leitura continuará boa sobre todos os fundos da interface.

### 3. Existe risco de misturar destinos com ações

Esse é um erro comum em produto.

A navegação principal não deve incluir itens que, na prática, são ações.

Por exemplo:

- `Hoje` deve ser uma aba;
- `Registrar consumo` deve continuar como ação dentro da tela `Hoje`.

### 4. A acessibilidade ainda não foi especificada

Ainda precisamos definir:

- níveis de contraste;
- tamanho das áreas de toque;
- clareza dos ícones;
- legibilidade dos rótulos;
- visibilidade do estado ativo.

### 5. O comportamento persistente da barra ainda não foi definido

Precisamos decidir se a barra inferior:

- aparecerá apenas nas telas principais;
- ou continuará visível em todas as telas.

A consistência aqui é importante.

### 6. O crescimento futuro precisa continuar simples

A navegação deve acomodar novas funcionalidades sem ficar sobrecarregada.

Isso significa evitar adicionar abas demais cedo demais.

## Recomendação de produto

A melhor recomendação atual é:

**O `Watera` deve adotar uma barra de navegação inferior visível como padrão principal de navegação em smartphones.**

Essa navegação deve começar pequena, clara e focada.

## Estrutura inicial recomendada

A primeira versão recomendada da navegação é:

1. `Hoje`;
2. `Histórico`;
3. `Configurações`.

### Por que essas três

`Hoje`

- continua sendo a tela central de valor do produto;
- sustenta o uso diário rápido.

`Histórico`

- já se conecta ao trabalho que fizemos com histórico diário e multi-dia;
- cria um caminho natural para a futura visualização em calendário.

`Configurações`

- pode concentrar preferências do aplicativo e configuração de lembretes;
- evita sobrecarregar a tela principal.

## O que não deve virar aba agora

Neste momento, estes itens não devem virar abas principais:

- `Registrar consumo`;
- calendário como destino principal logo na primeira versão;
- `Lembretes` como área separada, a menos que essa parte cresça bastante.

## Por que não usar menu lateral agora

O menu lateral é mais fraco para o estado atual do `Watera`, porque:

- esconde destinos importantes;
- adiciona atrito a uma navegação frequente;
- é menos fácil de descobrir;
- combina menos com um número pequeno de áreas principais;
- não é o padrão mais forte para interações rápidas em smartphone.

Isso não significa que drawer seja sempre ruim. Significa apenas que ele não parece ser o melhor encaixe para o estágio atual deste produto.

## Princípios recomendados para implementação

Quando a equipe implementar a navegação inferior, estes princípios devem orientar o trabalho:

### 1. Começar com três abas

Não expandir demais a primeira versão.

### 2. Usar rótulos claros

Preferir:

- `Hoje`;
- `Histórico`;
- `Configurações`.

Evitar nomes abstratos.

### 3. Deixar o estado ativo muito evidente

A aba selecionada precisa ser identificada imediatamente.

### 4. Usar um visual leve sem sacrificar contraste

A barra pode parecer integrada e elegante, mas a legibilidade deve vencer a estética sempre que houver conflito.

### 5. Tratar a tela de histórico como ponte para o calendário

A evolução ideal é:

- lista primeiro;
- histórico mais rico depois;
- calendário depois.

## Perguntas ainda em aberto

Antes da implementação, estas perguntas ainda precisam ser respondidas:

1. `Lembretes` deve ficar dentro de `Configurações` ou ganhar uma aba própria no futuro?
2. Qual é o nível ideal de transparência da barra?
3. A barra deve aparecer apenas nas telas de topo ou também em telas internas?
4. Quais ícones são mais claros para usuários iniciantes?
5. Como o `Histórico` deve evoluir da lista atual para o calendário sem confundir o usuário?

## Decisão final

Neste estágio do produto, a decisão mais forte é:

- **não** usar menu lateral escondido como padrão principal;
- adotar uma **barra de navegação inferior visível**;
- começar com `Hoje`, `Histórico` e `Configurações`;
- manter um tratamento visual elegante, mas priorizando clareza e acessibilidade.

## Impacto esperado no produto

Se essa direção for implementada corretamente, ela deve melhorar:

- a descoberta de funcionalidades;
- a velocidade de navegação;
- o uso com uma mão;
- a clareza mental do aplicativo;
- a preparação para crescimento futuro.

Além disso, ela cria uma base estrutural mais forte para as próximas etapas do `Watera`.
