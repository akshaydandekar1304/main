from pymongo import ASCENDING, MongoClient
from app.core.config import settings

client = MongoClient(settings.mongo_uri, serverSelectionTimeoutMS=5000)
database = client[settings.mongo_database]


def ensure_indexes() -> None:
    for user in database.portal_users.find({"handle_key": {"$exists": False}}, {"id": 1, "handle": 1}):
        database.portal_users.update_one(
            {"id": user["id"]}, {"$set": {"handle_key": user["handle"].casefold()}}
        )
    for coupon in database.coupons.find({"code_key": {"$exists": False}}, {"id": 1, "code": 1}):
        database.coupons.update_one(
            {"id": coupon["id"]}, {"$set": {"code_key": coupon["code"].casefold()}}
        )
    database.users.create_index("email", unique=True)
    database.users.create_index("id", unique=True)
    database.courses.create_index("id", unique=True)
    database.courses.create_index([("title", 1), ("created_at", -1)])
    database.enrollments.create_index([("student_id", 1), ("course_id", 1)], unique=True)
    database.enrollments.create_index([("created_at", -1)])
    database.enrollments.create_index("id", unique=True)
    database.password_reset_tokens.create_index("token_hash", unique=True)
    database.password_reset_tokens.create_index("expires_at", expireAfterSeconds=0)
    database.portal_users.create_index("email", unique=True)
    database.portal_users.create_index("id", unique=True)
    database.portal_users.create_index("handle_key", unique=True)
    database.coupons.create_index("id", unique=True)
    database.coupons.create_index([("code_key", ASCENDING)], unique=True)
    database.sales.create_index("transactionId", unique=True)
    database.transactions.create_index("id", unique=True)
