<#
Stops processes listening on common development ports (8000, 5000, 8080) started by the dev scripts.

Usage:
  .\stop-all.ps1             # stops processes on ports 8000,5000,8080
  .\stop-all.ps1 -Ports 5000,8000 -Force

This script prefers `Get-NetTCPConnection`; if unavailable it falls back to `netstat` parsing.
#>

param(
    [int[]]$Ports = @(8000,5000,8080),
    [switch]$Force
)

Set-StrictMode -Version Latest

Write-Host "Stopping processes listening on ports: $($Ports -join ', ')"

function Stop-ByPids([int[]]$pids){
    if(-not $pids){ Write-Host "No matching processes found."; return }
    foreach($pid in $pids){
        try{
            if($Force){ Stop-Process -Id $pid -Force -ErrorAction Stop } else { Stop-Process -Id $pid -ErrorAction Stop }
            Write-Host "Stopped PID $pid" -ForegroundColor Green
        } catch {
            Write-Warning "Failed to stop PID $pid: $_"
        }
    }
}

# Try Get-NetTCPConnection first
if (Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue) {
    $conns = Get-NetTCPConnection -State Listen | Where-Object { $Ports -contains $_.LocalPort }
    $pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique
    Stop-ByPids -pids $pids
    return
}

# Fallback: use netstat and parse PIDs
$net = netstat -ano | Select-String -Pattern "LISTENING"
$pids = @()
foreach($line in $net){
    $cols = ($line -split '\s+') | Where-Object {$_ -ne ''}
    # columns: Proto, LocalAddress, ForeignAddress, State, PID
    if($cols.Length -ge 5){
        $local = $cols[1]
        $pid = $cols[-1]
        $port = ($local -split ':')[-1]
        if($Ports -contains [int]$port){ $pids += [int]$pid }
    }
}
$pids = $pids | Select-Object -Unique
Stop-ByPids -pids $pids
