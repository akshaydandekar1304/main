from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.core.config import settings
from app.db.session import client, database, ensure_indexes
from app.db.seed_portal_demo import seed_portal_demo
from app.api.v1.api import api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    client.admin.command("ping")
    ensure_indexes()
    seed_portal_demo()
    app.state.database = database
    try:
        yield
    finally:
        client.close()


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    debug=settings.debug,
    lifespan=lifespan,
)

app.include_router(api_router, prefix=settings.api_v1_prefix)


@app.get("/", tags=["Health"])
def root():
    return {"application": "EduConnect", "message": "API is running"}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}


@app.get("/health/database", tags=["Health"])
def database_health():
    client.admin.command("ping")
    return {"status": "connected", "database": settings.mongo_database}
