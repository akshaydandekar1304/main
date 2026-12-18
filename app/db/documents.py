from datetime import datetime, timezone
from types import SimpleNamespace

from pymongo import ReturnDocument

from app.db.session import database


def next_id(sequence: str) -> int:
    row = database.counters.find_one_and_update(
        {"_id": sequence}, {"$inc": {"value": 1}},
        upsert=True, return_document=ReturnDocument.AFTER,
    )
    return int(row["value"])


def public_document(document: dict | None) -> dict | None:
    if document is None:
        return None
    result = {key: value for key, value in document.items() if key != "_id"}
    return result


def user_object(document: dict | None) -> SimpleNamespace | None:
    data = public_document(document)
    return SimpleNamespace(**data) if data else None


def now_utc() -> datetime:
    return datetime.now(timezone.utc)
