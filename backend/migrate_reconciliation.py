
import json
from pathlib import Path

import pandas as pd
from pymongo import ReplaceOne

from app.database.mongodb import reconciliation_collection

# Existing reconciliation dataset
PROJECT_ROOT = Path(__file__).resolve().parent.parent

CSV_PATH = (
    PROJECT_ROOT
    / "datasets"
    / "reconciliation"
    / "reconciliation_results.csv"
)

def migrate_data():
    if not CSV_PATH.exists():
        print("CSV file not found:", CSV_PATH)
        return

    # Read CSV
    df = pd.read_csv(CSV_PATH)

    print("CSV records found:", len(df))
    print("Columns:", df.columns.tolist())

    if "reference_id" not in df.columns:
        print("Error: reference_id column missing")
        return

    # Convert records into BSON-compatible Python values
    records = json.loads(df.to_json(orient="records"))

    operations = []

    for index, record in enumerate(records):
        record["_id"] = f"reconciliation_csv_{index}"
        record["source"] = "reconciliation_results.csv"

        operations.append(
            ReplaceOne(
                {"_id": record["_id"]},
                record,
                upsert=True
            )
        )

    if operations:
        result = reconciliation_collection.bulk_write(
            operations,
            ordered=False
        )

        print("\nMigration completed!")
        print("Inserted:", result.upserted_count)
        print("Updated:", result.modified_count)

    total = reconciliation_collection.count_documents({})

    print("Total records in Atlas:", total)

    # Verify migrated records
    migrated = reconciliation_collection.count_documents(
        {"source": "reconciliation_results.csv"}
    )

    print("Verified migrated records:", migrated)

if __name__ == "__main__":
    migrate_data()
