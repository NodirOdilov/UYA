# Запуск Telegram-бота Uya (Windows)
Set-Location "$PSScriptRoot\..\telegram-bot"
if (-not (Test-Path .venv)) {
  python -m venv .venv
  .\.venv\Scripts\pip install -r requirements.txt
}
if (-not (Test-Path .env)) {
  Copy-Item .env.example .env
  Write-Host "Создан telegram-bot/.env — укажите BOT_TOKEN от @BotFather"
}
.\.venv\Scripts\python -m bot
