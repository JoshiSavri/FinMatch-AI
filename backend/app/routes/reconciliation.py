
from fastapi import APIRouter, HTTPException, Depends
import pandas as pd

from app.database.mongodb import reconciliation_collection
from app.routes.auth import get_current_user

router = APIRouter(
    prefix="/api/reconciliation",
    tags=["Reconciliation"]
)


def load_results(user_id: str):
    try:
        records = list(
            reconciliation_collection.find(
                {"user_id": user_id},
                {"_id": 0}
            )
        )

        if not records:
            raise HTTPException(
                status_code=404,
                detail="No reconciliation records found for this user."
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
def get_summary(user: dict = Depends(get_current_user)):
    df = load_results(str(user["_id"]))

    counts = df["status"].value_counts()

    return {
        "total_transactions": len(df),
        "matched": int(counts.get("matched", 0)),
        "amount_mismatches": int(counts.get("amount_mismatch", 0)),
        "duplicates": int(counts.get("duplicate", 0)),
        "missing_records": int(counts.get("missing_record", 0))
    }


@router.get("/results")
def get_results(user: dict = Depends(get_current_user)):
    df = load_results(str(user["_id"]))

    return {
        "total": len(df),
        "transactions": df.to_dict(orient="records")
    }


@router.get("/exceptions")
def get_exceptions(user: dict = Depends(get_current_user)):
    df = load_results(str(user["_id"]))

    exceptions = df[df["status"] != "matched"]

    return {
        "total_exceptions": len(exceptions),
        "exceptions": exceptions.to_dict(orient="records")
    }
