# Переименование корневой папки репозитория: UYA -> Uya
# Закройте Cursor/VS Code и все терминалы в этой папке перед запуском.

$ErrorActionPreference = "Stop"

$oldPath = Split-Path $PSScriptRoot -Parent
$parent = Split-Path $oldPath -Parent
$folderName = Split-Path $oldPath -Leaf
$newPath = Join-Path $parent "Uya"
$tempName = "uya-rename-temp"
$tempPath = Join-Path $parent $tempName

if ($folderName -eq "Uya") {
    Write-Host "Папка уже называется Uya: $oldPath" -ForegroundColor Green
    exit 0
}

if ($folderName -ne "UYA") {
    Write-Error "Ожидалась папка UYA, найдено: $folderName ($oldPath)"
}

if (Test-Path $newPath) {
    Write-Error "Папка Uya уже существует: $newPath"
}

Write-Host "Переименование: $oldPath -> $newPath" -ForegroundColor Cyan
Write-Host "Убедитесь, что Cursor и терминалы закрыты." -ForegroundColor Yellow
Start-Sleep -Seconds 2

try {
    Rename-Item -LiteralPath $oldPath -NewName $tempName
    Rename-Item -LiteralPath $tempPath -NewName "Uya"
    Write-Host "Готово: $newPath" -ForegroundColor Green
    Write-Host "Откройте в Cursor: $newPath"
}
catch {
    Write-Host "Ошибка: папка занята (Cursor, терминал, Docker volume)." -ForegroundColor Red
    Write-Host $_.Exception.Message
    if (Test-Path $tempPath) {
        Rename-Item -LiteralPath $tempPath -NewName "UYA" -ErrorAction SilentlyContinue
    }
    exit 1
}
