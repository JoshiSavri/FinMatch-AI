from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.reconciliation import router as reconciliation_router
from app.routes.upload import router as upload_router
from app.routes.reports import router as reports_router
from app.routes.ai_assistant import router as ai_assistant_router
from app.routes.auth import router as auth_router
from app.database.mongodb import check_connection


app = FastAPI(
    title="FinMatch AI",
    description="Automated Financial Reconciliation Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(reconciliation_router)
app.include_router(upload_router)
app.include_router(reports_router)
app.include_router(ai_assistant_router)
app.include_router(auth_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to FinMatch AI",
        "status": "running"
    }


@app.get("/health")
def health_check():
    mongo_connected = check_connection()

    return {
        "status": "healthy" if mongo_connected else "degraded",
        "application": "FinMatch AI",
        "services": {
            "fastapi": "online",
            "mongodb": (
                "connected" if mongo_connected else "disconnected"
            )
        }
    }