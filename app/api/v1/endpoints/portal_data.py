from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pymongo.errors import DuplicateKeyError

from app.api.deps import get_db, require_roles
from app.db.documents import next_id, now_utc, public_document
from app.models.user import User, UserRole
from app.schemas.portal import CouponWrite, PortalSaleWrite, PortalUserCreate, PortalUserUpdate

router = APIRouter()
roles = (UserRole.ADMIN, UserRole.ORGANIZATION)


def _clean(document: dict) -> dict:
    result = {
        key: value
        for key, value in public_document(document).items()
        if key not in {"code_key", "handle_key"}
    }
    for key, value in result.items():
        if isinstance(value, (datetime, date)):
            result[key] = value.isoformat()
    return result


@router.get("/users")
def list_users(_: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    return [_clean(row) for row in db.portal_users.find().sort("id", -1)]


@router.post("/users", status_code=status.HTTP_201_CREATED)
def add_user(payload: PortalUserCreate, _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    email = str(payload.email).lower()
    handle_key = payload.handle.casefold()
    if db.portal_users.find_one({"$or": [{"email": email}, {"handle_key": handle_key}]}):
        raise HTTPException(status_code=409, detail="Email or username already exists")
    row = {"id": next_id("portal_users"), "name": payload.name.strip(),
           "email": email, "phone": payload.phone,
           "handle": payload.handle, "handle_key": handle_key,
           "state": "", "joined": now_utc().isoformat(),
           "enabled": True, "type": "student", "otpVerified": False}
    try:
        db.portal_users.insert_one(row)
    except DuplicateKeyError as error:
        raise HTTPException(status_code=409, detail="Email or username already exists") from error
    return _clean(row)


@router.patch("/users/{user_id}")
def update_user(user_id: int, payload: PortalUserUpdate, _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    fields = payload.model_dump()
    result = db.portal_users.update_one({"id": user_id}, {"$set": fields})
    if not result.matched_count:
        raise HTTPException(status_code=404, detail="User not found")
    return _clean(db.portal_users.find_one({"id": user_id}))


@router.get("/sales")
def list_sales(_: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    return [_clean(row) for row in db.sales.find().sort("date", -1)]


def _validated_sale_customer(customer: dict, db) -> dict:
    saved = db.portal_users.find_one({"id": customer["id"]})
    if saved is None:
        sale = db.sales.find_one({"customer.id": customer["id"]}, {"customer": 1})
        saved = sale.get("customer") if sale else None
    if (saved is None or str(saved.get("email", "")).casefold() != str(customer["email"]).casefold()
            or str(saved.get("phone", "")).strip() != str(customer["phone"]).strip()):
        raise HTTPException(status_code=422, detail="Select a customer record from MongoDB")
    return {key: value for key, value in saved.items() if key not in {"_id", "handle_key"}}


def _validate_sale_product(product: str, sale_type: str, db) -> None:
    if not db.sales.find_one({"product": product, "type": sale_type}, {"_id": 1}):
        raise HTTPException(status_code=422, detail="Select a product and type from the MongoDB catalog")


@router.post("/sales", status_code=status.HTTP_201_CREATED)
def add_sale(payload: PortalSaleWrite, _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    values = payload.model_dump(exclude={"transactionId"}, exclude_none=True)
    values["customer"] = _validated_sale_customer(values["customer"], db)
    _validate_sale_product(values["product"], values["type"], db)
    values.setdefault("enabled", True)
    values.setdefault("invoiceEnabled", True)
    row = {**values, "created_at": now_utc()}
    if not payload.transactionId:
        row["transactionId"] = f"manual_{next_id('sales')}"
    else:
        row["transactionId"] = payload.transactionId
    try:
        db.sales.insert_one(row)
    except DuplicateKeyError as error:
        raise HTTPException(status_code=409, detail="Transaction ID already exists") from error
    return _clean(row)


@router.put("/sales/{transaction_id}")
def update_sale(transaction_id: str, payload: PortalSaleWrite, _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    fields = payload.model_dump(exclude={"transactionId"}, exclude_none=True)
    fields["customer"] = _validated_sale_customer(fields["customer"], db)
    _validate_sale_product(fields["product"], fields["type"], db)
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
def add_coupon(payload: CouponWrite, _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    values = payload.model_dump()
    code = values["code"]
    if db.coupons.find_one({"code_key": code.casefold()}):
        raise HTTPException(status_code=409, detail="Coupon code already exists")
    row = {**values, "code_key": code.casefold(), "id": next_id("coupons"), "created_at": now_utc()}
    try:
        db.coupons.insert_one(row)
    except DuplicateKeyError as error:
        raise HTTPException(status_code=409, detail="Coupon code already exists") from error
    return _clean(row)


@router.put("/coupons/{coupon_id}")
def update_coupon(coupon_id: int, payload: CouponWrite, _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    fields = payload.model_dump()
    fields["code_key"] = fields["code"].casefold()
    if "code_key" in fields and db.coupons.find_one({"id": {"$ne": coupon_id}, "code_key": fields["code_key"]}):
        raise HTTPException(status_code=409, detail="Coupon code already exists")
    try:
        result = db.coupons.update_one({"id": coupon_id}, {"$set": fields})
    except DuplicateKeyError as error:
        raise HTTPException(status_code=409, detail="Coupon code already exists") from error
    if not result.matched_count:
        raise HTTPException(status_code=404, detail="Coupon not found")
    return _clean(db.coupons.find_one({"id": coupon_id}))


@router.delete("/coupons/{coupon_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_coupon(coupon_id: int, _: User = Depends(require_roles(*roles)), db=Depends(get_db)):
    result = db.coupons.delete_one({"id": coupon_id})
    if not result.deleted_count:
        raise HTTPException(status_code=404, detail="Coupon not found")
