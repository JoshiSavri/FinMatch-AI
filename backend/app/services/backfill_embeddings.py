import time
from datetime import datetime, timezone

from app.database.mongodb import reconciliation_collection
from app.services.embedding_service import (
    generate_embedding,
    EMBEDDING_MODEL,
    EMBEDDING_DIMENSIONS
)


def build_transaction_text(record: dict) -> str:
    """Convert a reconciliation record into searchable text."""

    fields = [
        "reference_id",
        "status",
        "bank_count",
        "razorpay_count",
        "ledger_count",
        "bank_amounts",
        "razorpay_amounts",
        "ledger_amounts",
        "explanation"
    ]

    parts = ["Financial reconciliation transaction."]

    for field in fields:
        value = record.get(field)

        if value is not None:
            label = field.replace("_", " ").capitalize()
            parts.append(f"{label}: {value}.")

    return " ".join(parts)


def backfill_embeddings():
    total = reconciliation_collection.count_documents({})
    updated = 0
    skipped = 0
    failed = 0

    print(f"Total reconciliation records: {total}")
    print(f"Embedding model: {EMBEDDING_MODEL}")
    print(f"Vector dimensions: {EMBEDDING_DIMENSIONS}")
    print("-" * 50)

    for record in reconciliation_collection.find({}):
        reference_id = record.get("reference_id", "Unknown")

        try:
            existing = record.get("embedding")

            if (
                isinstance(existing, list)
                and len(existing) == EMBEDDING_DIMENSIONS
                and record.get("embedding_model") == EMBEDDING_MODEL
            ):
                skipped += 1
                print(f"SKIPPED: {reference_id}")
                continue

            transaction_text = build_transaction_text(record)

            vector = generate_embedding(transaction_text)

            result = reconciliation_collection.update_one(
                {"_id": record["_id"]},
                {
                    "$set": {
                        "embedding": vector,
                        "embedding_text": transaction_text,
                        "embedding_model": EMBEDDING_MODEL,
                        "embedding_dimensions": len(vector),
                        "embedding_updated_at": datetime.now(
                            timezone.utc
                        )
                    }
                }
            )

            if result.matched_count:
                updated += 1
                print(
                    f"SUCCESS: {reference_id} "
                    f"| Dimensions: {len(vector)}"
                )
            else:
                failed += 1
                print(f"NOT FOUND: {reference_id}")

            time.sleep(1)

        except Exception as error:
            failed += 1
            print(f"FAILED: {reference_id} | {error}")

    print("-" * 50)
    print("Backfill completed.")
    print(f"Total records: {total}")
    print(f"Updated: {updated}")
    print(f"Skipped: {skipped}")
    print(f"Failed: {failed}")


if __name__ == "__main__":
    backfill_embeddings()