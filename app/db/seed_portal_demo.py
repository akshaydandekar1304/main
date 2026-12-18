"""Insert the portal's starter records once so the UI reads persisted Mongo documents."""
from app.db.session import database


CUSTOMERS = [
    {"id": 13039, "name": "Milan Verma", "email": "milan@example.com", "phone": "5550111", "handle": "@milan", "state": "Madhya Pradesh", "joined": "2026-11-25T09:00:00+05:30"},
    {"id": 13029, "name": "Anika Singh", "email": "anika@example.com", "phone": "5550112", "handle": "@anika", "state": "Chhattisgarh", "joined": "2026-11-24T09:00:00+05:30"},
]
TRANSACTION_CUSTOMERS = [
    {"id": 13039 - i, "name": name, "email": f"customer{i + 1}@example.com", "phone": f"555012{i}",
     "handle": f"@customer{i + 1}", "state": "Chhattisgarh" if i % 2 else "Madhya Pradesh", "joined": "2026-11-01T00:00:00+05:30"}
    for i, name in enumerate(["Avery Gupta", "Milan Verma", "Anika Singh", "Dev Patel", "Priya Rao", "Yash Shah"])
]


def seed_portal_demo() -> None:
    if database.portal_users.count_documents({}) == 0:
        database.portal_users.insert_many([
            {"id": 13048, "name": "Sam Kapoor", "email": "sam@example.com", "phone": "5550101", "handle": "@sam", "state": "Madhya Pradesh", "joined": "2026-11-29T14:11:00+05:30", "referralCredits": 20, "otpVerified": True, "enabled": True},
            {"id": 13047, "name": "Chandra Rao", "email": "chandra@example.com", "phone": "5550102", "handle": "@chandra", "state": "Madhya Pradesh", "joined": "2026-11-29T11:34:00+05:30", "enabled": True},
            {"id": 13046, "name": "Asha Verma", "email": "asha@example.com", "phone": "5550103", "handle": "@asha", "state": "Madhya Pradesh", "joined": "2026-11-28T14:53:00+05:30", "enabled": True},
            {"id": 13045, "name": "Sanjay Mehta", "email": "sanjay@example.com", "phone": "5550104", "handle": "@sanjay", "state": "Chhattisgarh", "joined": "2026-11-28T08:22:00+05:30", "type": "staff", "otpVerified": True, "enabled": True},
            {"id": 13044, "name": "Vidya Shah", "email": "vidya@example.com", "phone": "5550105", "handle": "@vidya", "state": "Madhya Pradesh", "joined": "2026-11-28T00:25:00+05:30", "enabled": True},
        ])
        database.counters.update_one({"_id": "portal_users"}, {"$max": {"value": 13048}}, upsert=True)

    if database.sales.count_documents({}) == 0:
        database.sales.insert_many([
            {"transactionId": "pay_demo_13039_test", "customer": CUSTOMERS[0], "product": "MEGA TEST SERIES | MPPSC Forest (Main) 2024", "type": "Test Series", "date": "2026-11-27T17:50:00+05:30", "expiry": "2027-11-27", "earnings": 20, "enabled": True, "invoiceEnabled": True},
            {"transactionId": "pay_demo_13039_batch", "customer": CUSTOMERS[0], "product": "CGPSC Forest 2027", "type": "Batches", "date": "2026-11-27T17:50:00+05:30", "expiry": "2028-11-27", "earnings": 1220, "enabled": True, "invoiceEnabled": True},
            {"transactionId": "pay_demo_13029_batch", "customer": CUSTOMERS[1], "product": "CGPSC Forest 2027", "type": "Batches", "date": "2026-11-26T13:00:00+05:30", "expiry": "2028-11-26", "earnings": 1220, "enabled": True, "invoiceEnabled": True},
        ])

    if database.transactions.count_documents({}) == 0:
        items = [
            (3420, 3207.22, "MPPSC Forest 2026 – Lakshya Batch", "2026-11-30T14:46:00+05:30"),
            (1240, 1131.96, "CGPSC Forest 2027", "2026-11-27T17:50:00+05:30"),
            (1220, 1131.96, "CGPSC Forest 2027", "2026-11-26T13:00:00+05:30"),
            (1820, 1697.94, "UPSC IFoS (Main) 2027", "2026-11-25T14:44:00+05:30"),
            (1240, 1131.96, "CGPSC Forest 2027", "2026-11-23T16:27:00+05:30"),
            (1420, 1320.62, "MPPSC Forest 2026 – Arjun batch", "2026-11-23T10:56:00+05:30"),
        ]
        database.transactions.insert_many([
            {"id": 7391 - i, "customer": TRANSACTION_CUSTOMERS[i], "status": "Captured",
             "paymentId": f"pay_demo_{7391 - i}", "transferId": f"trf_demo_{7391 - i}",
             "transferAmount": transfer, "amount": amount, "itemType": "Batches", "item": item,
             "date": dt, "invoiceNumber": str(5580 - i), "paymentMethod": "upi",
             "paymentSource": "ANDROID", "razorpayEmail": TRANSACTION_CUSTOMERS[i]["email"]}
            for i, (amount, transfer, item, dt) in enumerate(items)
        ])

    if database.coupons.count_documents({}) == 0:
        coupons = [
            {"id": 1, "emails": "", "discount": 80, "kind": "percent", "products": "UPSC IFoS (Main) 2027, CGPSC Forest 2027, MPPSC Forest 2026", "code": "HORNBILL2026IFOSACTION", "affiliateUrl": "", "expires": "2026-12-30T00:00:00", "enabled": True, "showCountdown": False},
            {"id": 2, "emails": "", "discount": 80, "kind": "percent", "products": "Aranya GS Batch 2027", "code": "HORNBILL2027GS", "affiliateUrl": "", "expires": "2026-12-30T00:00:00", "enabled": True, "showCountdown": False},
            {"id": 3, "emails": "", "discount": 11000, "kind": "fixed", "products": "MPPSC Forest 2026 – Eklabya Batch", "code": "RISEACADEMY2026OFFLINE", "affiliateUrl": "", "expires": "2026-06-30T00:00:00", "enabled": True, "showCountdown": False},
            {"id": 4, "emails": "", "discount": 80, "kind": "percent", "products": "Assam PSC: Forest Ranger (FRO) / Soil Conservation", "code": "PayHORNBILL30Action", "affiliateUrl": "", "expires": "2026-10-30T00:00:00", "enabled": True, "showCountdown": False},
            {"id": 5, "emails": "", "discount": 70, "kind": "percent", "products": "Assam PSC: Forest Ranger (FRO) / Soil Conservation", "code": "PAY_HORNBILL_@_2026_ACTION", "affiliateUrl": "", "expires": "2026-10-13T00:00:00", "enabled": True, "showCountdown": False},
        ]
        for coupon in coupons:
            coupon["code_key"] = coupon["code"].casefold()
        database.coupons.insert_many(coupons)
        database.counters.update_one({"_id": "coupons"}, {"$max": {"value": 5}}, upsert=True)
