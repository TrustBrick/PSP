import asyncio
import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth import hash_password
from database import AsyncSessionLocal, init_db
from models import User, UserRole


logger = logging.getLogger("seed")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")


SEED_USERS = [
    {
        "email": "merchant@test.com",
        "password": "Test@1234",
        "full_name": "Test Merchant",
        "role": UserRole.merchant,
    },
    {
        "email": "admin@test.com",
        "password": "Test@1234",
        "full_name": "Test Admin",
        "role": UserRole.admin,
    },
    {
        "email": "superadmin@test.com",
        "password": "Test@1234",
        "full_name": "Test Super Admin",
        "role": UserRole.super_admin,
    },
]


async def seed_users(session: AsyncSession) -> None:
    for entry in SEED_USERS:
        result = await session.execute(select(User).where(User.email == entry["email"]))
        existing = result.scalar_one_or_none()
        if existing:
            logger.info("User already present, skipping: %s", entry["email"])
            continue

        user = User(
            email=entry["email"],
            password_hash=hash_password(entry["password"]),
            full_name=entry["full_name"],
            role=entry["role"],
            is_active=True,
        )
        session.add(user)
        logger.info("Seeded user: %s (%s)", entry["email"], entry["role"].value)
    await session.commit()


async def run_seed() -> None:
    await init_db()
    async with AsyncSessionLocal() as session:
        await seed_users(session)


if __name__ == "__main__":
    asyncio.run(run_seed())
