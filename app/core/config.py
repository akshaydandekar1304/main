from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "EduConnect API"
    app_env: str = "development"
    debug: bool = True
    api_v1_prefix: str = "/api/v1"
    mongo_uri: str = "mongodb://127.0.0.1:27017"
    mongo_database: str = "educonnect"
    secret_key: str
    access_token_expire_minutes: int = 30
    frontend_base_url: str = "http://127.0.0.1:4200"
    mail_host: str | None = None
    mail_port: int = 587
    mail_username: str | None = None
    mail_password: str | None = None
    mail_from: str = "noreply@educonnect.local"
    mail_starttls: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
