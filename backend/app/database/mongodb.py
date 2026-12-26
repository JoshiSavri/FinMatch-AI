
import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("MONGODB_DATABASE", "finmatch_ai")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI is missing from .env")

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=10000
)

database = client[DATABASE_NAME]

reconciliation_collection = database["reconciliation_records"]


def check_connection():
    try:
        client.admin.command("ping")
        return True
    except Exception as exc:
        print("MongoDB connection error:", str(exc))
        return False

users_collection = database["users"]
