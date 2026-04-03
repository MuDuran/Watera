#requires -Version 5.1

<#
.SYNOPSIS
  Prepara um ambiente Windows para desenvolvimento mobile com Expo/React Native.

.DESCRIPTION
  Este script instala ferramentas essenciais usando winget, quando disponivel.
  Ele foi escrito para ser didatico: ha mensagens explicando cada etapa e
  comentarios para ajudar no entendimento.

  Ferramentas instaladas:
  - Git
  - Node.js LTS
  - Visual Studio Code
  - Android Studio
  - OpenJDK 17
  - GitHub CLI
  - PowerShell 7

  Observacao:
  Algumas configuracoes ainda precisam ser feitas manualmente depois, como:
  - aceitar componentes do Android SDK no Android Studio
  - criar um emulador Android
  - instalar o app Expo Go no celular
#>

[CmdletBinding()]
param(
    [switch]$IncludeOptionalTools
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Write-Step {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )

    Write-Host ""
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Write-Info {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Message
    )

    Write-Host " - $Message" -ForegroundColor Gray
}

function Test-CommandExists {
    param(
        [Parameter(Mandatory = $true)]
        [string]$CommandName
    )

    return [bool](Get-Command -Name $CommandName -ErrorAction SilentlyContinue)
}

function Test-WingetAvailable {
    return Test-CommandExists -CommandName "winget"
}

function Get-InstalledWingetPackage {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Id
    )

    try {
        $output = winget list --exact --id $Id --accept-source-agreements 2>$null
        if ($LASTEXITCODE -ne 0) {
            return $null
        }

        if ($output -match [regex]::Escape($Id)) {
            return $output
        }

        return $null
    }
    catch {
        return $null
    }
}

function Install-WingetPackageIfMissing {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Id,

        [Parameter(Mandatory = $true)]
        [string]$Name
    )

    Write-Step "Verificando $Name"

    $installedPackage = Get-InstalledWingetPackage -Id $Id

    if ($installedPackage) {
        Write-Info "$Name ja parece estar instalado. Nenhuma acao sera executada."
        return
    }

    Write-Info "$Name nao foi encontrado. Iniciando instalacao via winget..."

    winget install --exact --id $Id --accept-package-agreements --accept-source-agreements

    if ($LASTEXITCODE -ne 0) {
        throw "Falha ao instalar $Name."
    }

    Write-Info "$Name instalado com sucesso."
}

function Show-PostInstallGuidance {
    Write-Host ""
    Write-Host "Configuracoes manuais recomendadas depois da instalacao:" -ForegroundColor Yellow
    Write-Host "1. Abrir o Android Studio e concluir o setup inicial." -ForegroundColor Yellow
    Write-Host "2. Instalar Android SDK, Platform Tools e criar um emulador." -ForegroundColor Yellow
    Write-Host "3. Fazer login no GitHub com: gh auth login" -ForegroundColor Yellow
    Write-Host "4. Instalar Expo Go no seu celular." -ForegroundColor Yellow
    Write-Host "5. Reiniciar o terminal apos as instalacoes para atualizar PATH." -ForegroundColor Yellow
}

Write-Step "Iniciando preparo do ambiente de desenvolvimento"
Write-Info "Este script foi pensado para um app mobile com Expo, React Native e TypeScript."

if (-not (Test-WingetAvailable)) {
    throw @"
O comando winget nao foi encontrado neste computador.

Para continuar, atualize ou instale o App Installer pela Microsoft Store.
Depois disso, feche e abra o terminal novamente e rode este script outra vez.
"@
}

Write-Info "winget encontrado com sucesso."

$requiredPackages = @(
    @{ Id = "Git.Git"; Name = "Git" },
    @{ Id = "OpenJS.NodeJS.LTS"; Name = "Node.js LTS" },
    @{ Id = "Microsoft.VisualStudioCode"; Name = "Visual Studio Code" },
    @{ Id = "Google.AndroidStudio"; Name = "Android Studio" },
    @{ Id = "Microsoft.OpenJDK.17"; Name = "OpenJDK 17" },
    @{ Id = "GitHub.cli"; Name = "GitHub CLI" }
)

$optionalPackages = @(
    @{ Id = "Microsoft.PowerShell"; Name = "PowerShell 7" }
)

Write-Step "Instalando ferramentas essenciais"

foreach ($package in $requiredPackages) {
    Install-WingetPackageIfMissing -Id $package.Id -Name $package.Name
}

if ($IncludeOptionalTools) {
    Write-Step "Instalando ferramentas opcionais"

    foreach ($package in $optionalPackages) {
        Install-WingetPackageIfMissing -Id $package.Id -Name $package.Name
    }
}
else {
    Write-Step "Pulando ferramentas opcionais"
    Write-Info "Use -IncludeOptionalTools se quiser instalar PowerShell 7 tambem."
}

Show-PostInstallGuidance

Write-Host ""
Write-Host "Ambiente preparado. Revise as orientacoes acima antes de iniciar o projeto." -ForegroundColor Green
