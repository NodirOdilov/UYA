"""Конфигурация Telegram-бота Uya."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    bot_token: str
    uya_api_base_url: str = "http://127.0.0.1:8000"
    uya_api_prefix: str = "/api/v1"
    redis_url: str | None = None
    uya_web_url: str = "http://localhost:3000"
    log_level: str = "INFO"

    @property
    def api_root(self) -> str:
        base = self.uya_api_base_url.rstrip("/")
        prefix = self.uya_api_prefix if self.uya_api_prefix.startswith("/") else f"/{self.uya_api_prefix}"
        return f"{base}{prefix.rstrip('/')}"


settings = Settings()
