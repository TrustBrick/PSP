import os
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False, extra="ignore")

    DATABASE_URL: str = "postgresql+asyncpg://psp_user:psp_password@db:5432/psp_db"
    REDIS_URL: str = "redis://cache:6379/0"

    JWT_SECRET: str = "change-this-to-a-secure-random-string-in-production-please"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440

    FRONTEND_ORIGIN: str = "http://localhost:5173"

    APP_ENV: str = "development"
    APP_PORT: int = 8000


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
