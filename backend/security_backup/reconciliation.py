
from fastapi import APIRouter, HTTPException
import pandas as pd

from app.database.mongodb import reconciliation_collection

router = APIRouter(
    prefix="/api/reconciliation",
    tags=["Reconciliation"]
)


def load_results():
    try:
        records = list(
            reconciliation_collection.find({}, {"_id": 0})
        )

        if not records:
            raise HTTPException(
                status_code=404,
                detail="No reconciliation records found in MongoDB Atlas."
            )

        return pd.DataFrame(records).fillna("")

    except HTTPException:
        raise

    except Exception as exc:
        print("MongoDB read error:", repr(exc))
        raise HTTPException(
            status_code=500,
            detail="Unable to fetch reconciliation data from MongoDB."
        )


@router.get("/summary")
def get_summary():
    df = load_results()

    counts = df["status"].value_counts()

    return {
        "total_transactions": len(df),
        "matched": int(counts.get("matched", 0)),
        "amount_mismatches": int(counts.get("amount_mismatch", 0)),
        "duplicates": int(counts.get("duplicate", 0)),
        "missing_records": int(counts.get("missing_record", 0))
    }


@router.get("/results")
def get_results():
    df = load_results()

    return {
        "total": len(df),
        "transactions": df.to_dict(orient="records")
    }


@router.get("/exceptions")
def get_exceptions():
    df = load_results()

    exceptions = df[df["status"] != "matched"]

    return {
        "total_exceptions": len(exceptions),
        "exceptions": exceptions.to_dict(orient="records")
    }
