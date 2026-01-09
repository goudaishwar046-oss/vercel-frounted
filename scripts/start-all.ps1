<#
Starts the development stack: Flask backend, frontend static server, and Spring Boot (optional).

Usage:
  .\start-all.ps1            # starts Flask, frontend, Spring Boot (if mvn or mvnw present)
  .\start-all.ps1 -NoSpring # skip Spring Boot
  .\start-all.ps1 -NoFrontend # skip frontend static server

This script uses the venv python in `backend\flask\venv` if present, otherwise falls back to the system `python`.
For Spring Boot it uses `mvnw.cmd` if present, otherwise `mvn` if available on PATH.
#>

param(
    [switch]$NoSpring,
    [switch]$NoFrontend
)

Set-StrictMode -Version Latest

$root = Resolve-Path "$PSScriptRoot\.."
$flaskDir = Join-Path $root 'backend\flask'
$frontendDir = Join-Path $root 'frontend'
$springDir = Join-Path $root 'backend\springboot'
$logsDir = Join-Path $PSScriptRoot 'logs'

New-Item -ItemType Directory -Path $logsDir -Force | Out-Null

function Start-Flask {
    Write-Host "Starting Flask backend..."
    $venvPy = Join-Path $flaskDir 'venv\Scripts\python.exe'
    if (Test-Path $venvPy) { $py = $venvPy } else { $py = 'python' }
    $psi = Start-Process -FilePath $py -ArgumentList 'app.py' -WorkingDirectory $flaskDir -PassThru
    Write-Host "Flask started (PID: $($psi.Id))." -ForegroundColor Green
}

function Start-Frontend {
    Write-Host "Starting frontend static server (port 8000)..."
    $psi = Start-Process -FilePath 'python' -ArgumentList '-m','http.server','8000' -WorkingDirectory $frontendDir -PassThru
    Write-Host "Frontend started (PID: $($psi.Id))." -ForegroundColor Green
}

function Start-Spring {
    Write-Host "Starting Spring Boot (if available)..."
    $mvnw = Join-Path $springDir 'mvnw.cmd'
    if (Test-Path $mvnw) {
        $psi = Start-Process -FilePath $mvnw -ArgumentList 'spring-boot:run' -WorkingDirectory $springDir -PassThru
        Write-Host "Spring Boot (mvnw) started (PID: $($psi.Id))." -ForegroundColor Green
        return
    }
    $mvn = Get-Command mvn -ErrorAction SilentlyContinue
    if ($mvn) {
        $psi = Start-Process -FilePath 'mvn' -ArgumentList 'spring-boot:run' -WorkingDirectory $springDir -PassThru
        Write-Host "Spring Boot (mvn) started (PID: $($psi.Id))." -ForegroundColor Green
        return
    }
    Write-Warning "Maven not found and mvnw missing; skipping Spring Boot startup."
}

try {
    if (-not $NoFrontend) { Start-Frontend }
    Start-Sleep -Milliseconds 500
    Start-Flask
    Start-Sleep -Seconds 1
    if (-not $NoSpring) { Start-Spring }
    Write-Host "All requested services started. Use 'Get-Process' to inspect PIDs." -ForegroundColor Cyan
} catch {
    Write-Error "Failed to start services: $_"
}
