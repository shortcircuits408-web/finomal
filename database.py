"""Small SQLite persistence layer; no separate database server is needed."""
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

DB_PATH = Path(__file__).with_name("finomal.db")


def connect():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with connect() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sender_id TEXT NOT NULL,
                receiver_id TEXT NOT NULL,
                amount REAL NOT NULL,
                risk_score INTEGER NOT NULL,
                risk_level TEXT NOT NULL,
                recommendation TEXT NOT NULL,
                reasons_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        connection.execute("""
            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event TEXT NOT NULL,
                detail TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


def save_analysis(transaction: dict, analysis: dict) -> int:
    timestamp = datetime.now(timezone.utc).isoformat()
    with connect() as connection:
        cursor = connection.execute("""
            INSERT INTO transactions
            (sender_id, receiver_id, amount, risk_score, risk_level,
             recommendation, reasons_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            transaction["sender_id"], transaction["receiver_id"],
            transaction["amount"], analysis["risk_score"],
            analysis["risk_level"], analysis["recommendation"],
            json.dumps(analysis["reasons"]), timestamp,
        ))
        transaction_id = cursor.lastrowid
        connection.execute(
            "INSERT INTO audit_logs (event, detail, created_at) VALUES (?, ?, ?)",
            ("TRANSACTION_ANALYZED", f"Transaction #{transaction_id}: {analysis['risk_level']} risk ({analysis['risk_score']}/100)", timestamp),
        )
        return transaction_id


def list_transactions(limit: int = 100) -> list[dict]:
    with connect() as connection:
        rows = connection.execute(
            "SELECT * FROM transactions ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
    result = []
    for row in rows:
        item = dict(row)
        item["reasons"] = json.loads(item.pop("reasons_json"))
        result.append(item)
    return result


def list_audit_logs(limit: int = 100) -> list[dict]:
    with connect() as connection:
        rows = connection.execute(
            "SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
    return [dict(row) for row in rows]


def dashboard_stats() -> dict:
    with connect() as connection:
        rows = connection.execute(
            "SELECT risk_level, COUNT(*) AS count FROM transactions GROUP BY risk_level"
        ).fetchall()
    counts = {row["risk_level"]: row["count"] for row in rows}
    low, medium, high = counts.get("LOW", 0), counts.get("MEDIUM", 0), counts.get("HIGH", 0)
    return {"total": low + medium + high, "low": low, "medium": medium, "high": high}


def reset_demo_data() -> None:
    with connect() as connection:
        connection.execute("DELETE FROM transactions")
        connection.execute("DELETE FROM audit_logs")
