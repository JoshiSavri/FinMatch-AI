
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import StreamingResponse
import pandas as pd
import io

from app.database.mongodb import reconciliation_collection
from app.routes.auth import get_current_user

router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"]
)


def load_results(user_id: str):
    """
    Fetch only the logged-in user's reconciliation records.
    """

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
        print("MongoDB reports error:", repr(exc))
        raise HTTPException(
            status_code=500,
            detail="Unable to fetch report data from MongoDB Atlas."
        )


@router.get("/summary")
def report_summary(user: dict = Depends(get_current_user)):

    df = load_results(str(user["_id"]))

    if "status" not in df.columns:
        raise HTTPException(
            status_code=500,
            detail="Status column missing from reconciliation records."
        )

    counts = df["status"].value_counts()

    total = len(df)
    matched = int(counts.get("matched", 0))

    return {
        "total_transactions": total,
        "matched": matched,
        "amount_mismatches": int(counts.get("amount_mismatch", 0)),
        "duplicates": int(counts.get("duplicate", 0)),
        "missing_records": int(counts.get("missing_record", 0)),
        "exceptions": total - matched,
        "success_rate": round(
            matched / total * 100, 2
        ) if total else 0
    }


@router.get("/download/csv")
def download_csv(user: dict = Depends(get_current_user)):

    df = load_results(str(user["_id"]))

    output = io.StringIO()
    df.to_csv(output, index=False)
    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition":
            "attachment; filename=reconciliation_report.csv"
        }
    )


@router.get("/download/excel")
def download_excel(user: dict = Depends(get_current_user)):

    df = load_results(str(user["_id"]))

    output = io.BytesIO()

    try:
        with pd.ExcelWriter(output, engine="openpyxl") as writer:

            df.to_excel(
                writer,
                index=False,
                sheet_name="Reconciliation"
            )

            exceptions = df[
                df["status"] != "matched"
            ]

            exceptions.to_excel(
                writer,
                index=False,
                sheet_name="Exceptions"
            )

        output.seek(0)

        return StreamingResponse(
            output,
            media_type=(
                "application/vnd.openxmlformats-officedocument."
                "spreadsheetml.sheet"
            ),
            headers={
                "Content-Disposition":
                "attachment; filename=reconciliation_report.xlsx"
            }
        )

    except ImportError:
        raise HTTPException(
            status_code=500,
            detail="Excel support missing. Install openpyxl."
        )


@router.get("/download/exceptions")
def download_exceptions(user: dict = Depends(get_current_user)):

    df = load_results(str(user["_id"]))

    exceptions = df[
        df["status"] != "matched"
    ]

    output = io.StringIO()
    exceptions.to_csv(output, index=False)
    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition":
            "attachment; filename=exceptions_report.csv"
        }
    )
