# Запуск Django API локально (Windows PowerShell)
Set-Location "$PSScriptRoot\..\backend"
if (-not (Test-Path .venv)) {
  python -m venv .venv
  .\.venv\Scripts\pip install -r requirements.txt
}
$env:DJANGO_SETTINGS_MODULE = "config.settings.development"
.\.venv\Scripts\python manage.py runserver 0.0.0.0:8000
