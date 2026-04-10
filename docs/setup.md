# Setup Do Ambiente

Este guia explica como preparar o computador para desenvolver o aplicativo mobile de lembrete para tomar agua.

O objetivo deste setup e deixar o ambiente pronto para:
- criar o projeto
- rodar o app no Android
- preparar o fluxo para Android e iOS

## 1. Softwares necessarios

Estes sao os softwares que usamos neste projeto:

- `Git`
  - Serve para versionar o codigo e trabalhar com GitHub.
- `Node.js LTS`
  - Serve para instalar dependencias e executar ferramentas do projeto.
- `Visual Studio Code`
  - Editor onde vamos trabalhar no codigo.
- `Android Studio`
  - Fornece o Android SDK, o emulador e ferramentas do ecossistema Android.
- `OpenJDK 17`
  - Necessario para parte do toolchain Android.
- `GitHub CLI`
  - Facilita autenticacao e comandos do GitHub no terminal.
- `PowerShell 7` (opcional)
  - Melhora a experiencia de terminal no Windows.

## 2. Script de instalacao

Foi criado um script para automatizar a instalacao:

- [setup-dev-environment.ps1](C:/Users/muril/Documents/New%20project/setup-dev-environment.ps1)

Para rodar o script:

```powershell
.\setup-dev-environment.ps1
```

Se quiser instalar tambem as ferramentas opcionais:

```powershell
.\setup-dev-environment.ps1 -IncludeOptionalTools
```

## 3. O que o script faz

O script:

- verifica se o `winget` existe
- checa se cada software ja esta instalado
- instala apenas o que estiver faltando
- mostra orientacoes finais depois da instalacao

Isso ajuda a evitar reinstalacoes desnecessarias e deixa o processo mais previsivel.

## 4. Configuracoes manuais depois da instalacao

Algumas etapas ainda precisam ser feitas manualmente.

### Android Studio

Abra o Android Studio e conclua o assistente inicial.

Depois disso, verifique se os seguintes componentes estao instalados:

- Android SDK
- Android SDK Platform-Tools
- Android SDK Build-Tools
- um emulador Android configurado no Device Manager

### GitHub CLI

Depois da instalacao, faca login com:

```powershell
gh auth login
```

Esse comando conecta seu terminal com sua conta do GitHub.

### Expo Go

Instale o aplicativo `Expo Go` no seu celular.

Ele permite testar o app rapidamente em dispositivo fisico, o que e muito util no comeco do projeto.

## 5. Como verificar se o ambiente esta funcionando

Voce pode testar os principais comandos no terminal:

```powershell
git --version
node --version
npm --version
gh --version
java --version
```

Se tudo estiver instalado corretamente, cada comando deve mostrar a versao correspondente.

## 6. Observacao sobre iOS no Windows

Como este computador usa Windows, o desenvolvimento cross-platform continua fazendo sentido, mas existe uma limitacao importante:

- voce consegue desenvolver normalmente para Android e iOS na mesma base de codigo
- voce consegue testar muito bem no Android
- para simulador iOS local, o caminho normal exige macOS

No Windows, o fluxo mais comum para iOS e:

- testar em dispositivo fisico quando possivel
- usar builds em nuvem com Expo/EAS
- ou usar um Mac no futuro, se quiser um fluxo nativo completo

## 7. Proximo passo depois do setup

Depois que o ambiente estiver pronto, o proximo passo recomendado e:

1. criar o repositorio no GitHub
2. inicializar o app com Expo e TypeScript
3. definir a versao inicial do aplicativo
4. implementar as primeiras telas e a logica de lembretes

## 8. Ideia da primeira versao do app

Para manter o projeto simples e didatico no inicio, a primeira versao pode ter:

- meta diaria de agua
- horarios de lembrete
- botao para registrar consumo
- progresso do dia

Essa decisao ajuda a focar primeiro na logica principal do produto, antes de adicionar complexidades maiores.
