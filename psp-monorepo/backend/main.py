import logging
from contextlib import asynccontextmanager
from typing import Any, Optional

import redis.asyncio as aioredis
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth import (
    create_access_token,
    get_current_user,
    verify_password,
)
from config import settings
from database import get_db, init_db
from models import User
from schemas import APIResponse, LoginRequest, LoginResponse, UserOut
from seed import seed_users
from database import AsyncSessionLocal


logger = logging.getLogger("psp")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s :: %(message)s")


# ---------------------------------------------------------------------------
# Response helper
# ---------------------------------------------------------------------------

def envelope(
    *,
    success: bool = True,
    data: Any = None,
    message: str = "",
    status_code: int = 200,
) -> JSONResponse:
    body = {"success": success, "data": jsonable_encoder(data), "message": message}
    return JSONResponse(status_code=status_code, content=body)


# ---------------------------------------------------------------------------
# App lifespan: init DB, seed users, init/close Redis
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting PSP backend (env=%s)", settings.APP_ENV)

    # Database
    try:
        await init_db()
        logger.info("Database schema verified.")
    except Exception as exc:
        logger.exception("Failed to initialize database: %s", exc)

    # Seed dev accounts (idempotent)
    try:
        async with AsyncSessionLocal() as session:
            await seed_users(session)
    except Exception as exc:
        logger.exception("Seeding users failed: %s", exc)

    # Redis (for future rate-limiting hooks)
    redis_client: Optional[aioredis.Redis] = None
    try:
        redis_client = aioredis.from_url(
            settings.REDIS_URL, encoding="utf-8", decode_responses=True
        )
        await redis_client.ping()
        app.state.redis = redis_client
        logger.info("Redis connection established.")
    except Exception as exc:
        logger.warning("Redis unavailable, continuing without cache: %s", exc)
        app.state.redis = None

    yield

    if redis_client is not None:
        try:
            await redis_client.close()
        except Exception:
            pass
    logger.info("PSP backend shutdown complete.")


app = FastAPI(
    title="PSP Platform API",
    description="Payment Service Provider — foundational API.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/v1/docs",
    redoc_url="/api/v1/redoc",
    openapi_url="/api/v1/openapi.json",
)

# ---------------------------------------------------------------------------
# CORS
# ---------------------------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Unified exception handlers
# ---------------------------------------------------------------------------

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return envelope(
        success=False,
        data=None,
        message=str(exc.detail) if exc.detail else "Request failed",
        status_code=exc.status_code,
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return envelope(
        success=False,
        data={"errors": exc.errors()},
        message="Validation error",
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s: %s", request.method, request.url.path, exc)
    return envelope(
        success=False,
        data=None,
        message="An unexpected error occurred. Please try again later.",
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/", include_in_schema=False)
async def root():
    return envelope(data={"service": "psp-backend", "version": "1.0.0"}, message="OK")


@app.get("/api/v1/health")
async def health():
    return envelope(data={"status": "healthy"}, message="Service healthy")


@app.post("/api/v1/auth/login")
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()

    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )

    role_value = user.role.value if hasattr(user.role, "value") else str(user.role)
    token = create_access_token(user_id=user.id, email=user.email, role=role_value)

    response = LoginResponse(access_token=token, user=UserOut.model_validate(user)).model_dump()
    response["user"]["role"] = role_value

    return envelope(data=response, message="Login successful")


@app.get("/api/v1/auth/me")
async def me(current_user: User = Depends(get_current_user)):
    role_value = current_user.role.value if hasattr(current_user.role, "value") else str(current_user.role)
    user_out = UserOut.model_validate(current_user).model_dump()
    user_out["role"] = role_value
    return envelope(data=user_out, message="Current user retrieved")
