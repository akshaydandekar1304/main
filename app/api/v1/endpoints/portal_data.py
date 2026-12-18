from datetime import date, datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_db, require_roles
from app.db.documents import next_id, now_utc, public_document
from app.models.user import User, UserRole

router = APIRouter()
roles = (UserRole.ADMIN, UserRole.ORGANIZATION)


def _clean(document: dict) -> dict:
    result = {key: value for key, value in public_document(document).items() if key != "code_key"}
    for key, value in result.items():
        if isinstance(value, (datetime, date)):
            result[key] = value.isoformat()
    return result


@router.get("/users")
def list_users(_: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    return [_clean(row) for row in db.portal_users.find().sort("id", -1)]


@router.post("/users", status_code=status.HTTP_201_CREATED)
def add_user(payload: dict[str, Any], _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    if not payload.get("name") or not payload.get("email") or not payload.get("handle"):
        raise HTTPException(status_code=422, detail="Name, email and username are required")
    if db.portal_users.find_one({"email": payload["email"].lower()}):
        raise HTTPException(status_code=409, detail="Email already exists")
    row = {"id": next_id("portal_users"), "name": payload["name"].strip(),
           "email": payload["email"].strip().lower(), "phone": payload.get("phone", ""),
           "handle": payload["handle"], "state": "", "joined": now_utc().isoformat(),
           "enabled": True, "type": "student", "otpVerified": False}
    db.portal_users.insert_one(row)
    return _clean(row)


@router.patch("/users/{user_id}")
def update_user(user_id: int, payload: dict[str, Any], _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    fields = {key: payload[key] for key in ("enabled",) if key in payload}
    result = db.portal_users.update_one({"id": user_id}, {"$set": fields})
    if not result.matched_count:
        raise HTTPException(status_code=404, detail="User not found")
    return _clean(db.portal_users.find_one({"id": user_id}))


@router.get("/sales")
def list_sales(_: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    return [_clean(row) for row in db.sales.find().sort("date", -1)]


@router.post("/sales", status_code=status.HTTP_201_CREATED)
def add_sale(payload: dict[str, Any], _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    row = {**payload, "created_at": now_utc()}
    if not row.get("transactionId"):
        row["transactionId"] = f"manual_{next_id('sales')}"
    db.sales.insert_one(row)
    return _clean(row)


@router.put("/sales/{transaction_id}")
def update_sale(transaction_id: str, payload: dict[str, Any], _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    allowed = {"customer", "product", "type", "date", "expiry", "earnings", "startDate",
               "aadhaarImageUrl", "refundStatus", "remark", "enabled", "invoiceEnabled"}
    fields = {key: value for key, value in payload.items() if key in allowed}
    result = db.sales.update_one({"transactionId": transaction_id}, {"$set": fields})
    if not result.matched_count:
        raise HTTPException(status_code=404, detail="Sale not found")
    return _clean(db.sales.find_one({"transactionId": transaction_id}))


@router.get("/transactions")
def list_transactions(_: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    return [_clean(row) for row in db.transactions.find().sort("id", -1)]


@router.get("/coupons")
def list_coupons(_: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    return [_clean(row) for row in db.coupons.find().sort("id", 1)]


@router.post("/coupons", status_code=status.HTTP_201_CREATED)
def add_coupon(payload: dict[str, Any], _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    code = str(payload.get("code", "")).strip()
    if not code or db.coupons.find_one({"code_key": code.casefold()}):
        raise HTTPException(status_code=409, detail="Coupon code already exists")
    row = {**payload, "code": code, "code_key": code.casefold(), "id": next_id("coupons"), "created_at": now_utc()}
    db.coupons.insert_one(row)
    return _clean(row)


@router.put("/coupons/{coupon_id}")
def update_coupon(coupon_id: int, payload: dict[str, Any], _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    allowed = {"enabled", "showCountdown", "emails", "discount", "kind", "products", "code", "affiliateUrl", "expires"}
    fields = {key: value for key, value in payload.items() if key in allowed}
    if "code" in fields:
        fields["code"] = str(fields["code"]).strip()
        fields["code_key"] = fields["code"].casefold()
    if "code_key" in fields and db.coupons.find_one({"id": {"$ne": coupon_id}, "code_key": fields["code_key"]}):
        raise HTTPException(status_code=409, detail="Coupon code already exists")
    result = db.coupons.update_one({"id": coupon_id}, {"$set": fields})
    if not result.matched_count:
        raise HTTPException(status_code=404, detail="Coupon not found")
    return _clean(db.coupons.find_one({"id": coupon_id}))


@router.delete("/coupons/{coupon_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_coupon(coupon_id: int, _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    result = db.coupons.delete_one({"id": coupon_id})
    if not result.deleted_count:
        raise HTTPException(status_code=404, detail="Coupon not found")
