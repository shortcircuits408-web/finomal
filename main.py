from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from database import (
    dashboard_stats,
    init_db,
    list_audit_logs,
    list_transactions,
    reset_demo_data,
    save_analysis,
)
from fraud_engine import calculate_risk
from graph_engine import inspect_receiver, network_snapshot


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="FINOMAL API",
    description="Synthetic hackathon demo for explainable transaction risk assessment.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["*"],
)


class TransactionInput(BaseModel):
    sender_id: str = Field(min_length=2, max_length=32)
    receiver_id: str = Field(min_length=2, max_length=32)
    amount: float = Field(gt=0, le=10_000_000_000)
    new_beneficiary: bool = False
    unfamiliar_device: bool = False
    unusual_location: bool = False
    recent_transaction_count: int = Field(default=0, ge=0, le=10000)


@app.get("/api/health")
def health():
    return {"status": "healthy", "service": "FINOMAL API"}


@app.post("/api/analyze")
def analyze_transaction(payload: TransactionInput):
    transaction = payload.model_dump()
    network = inspect_receiver(transaction["receiver_id"])
    transaction["network_risk"] = network["network_risk"]

    analysis = calculate_risk(transaction)
    analysis["network_reasons"] = network["network_reasons"]
    analysis["related_accounts"] = network["related_accounts"]

    transaction_id = save_analysis(transaction, analysis)
    return {
        "transaction_id": transaction_id,
        "transaction": transaction,
        "analysis": analysis,
    }


@app.get("/api/transactions")
def transactions(limit: Annotated[int, Query(ge=1, le=500)] = 100):
    return {"items": list_transactions(limit)}


@app.get("/api/audit-logs")
def audit_logs(limit: Annotated[int, Query(ge=1, le=500)] = 100):
    return {"items": list_audit_logs(limit)}


@app.get("/api/stats")
def stats():
    return dashboard_stats()


@app.get("/api/network")
def network():
    return network_snapshot()


@app.delete("/api/demo/reset")
def reset_demo():
    reset_demo_data()
    return {"message": "Demo transaction and audit history cleared"}
