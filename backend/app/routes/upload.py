
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pathlib import Path
from io import BytesIO
from datetime import datetime, timezone
from uuid import uuid4

import pandas as pd

from app.services.reconcile import reconcile_transactions
from app.database.mongodb import reconciliation_collection
from app.routes.auth import get_current_user

router = APIRouter(
    prefix="/api/upload",
    tags=["File Upload"]
)

PROJECT_ROOT = Path(__file__).resolve().parents[3]

UPLOAD_DIR = PROJECT_ROOT / "datasets" / "uploads"
PROCESSED_DIR = PROJECT_ROOT / "datasets" / "processed"
OUTPUT_DIR = PROJECT_ROOT / "datasets" / "reconciliation"

for directory in [UPLOAD_DIR, PROCESSED_DIR, OUTPUT_DIR]:
    directory.mkdir(parents=True, exist_ok=True)


FILE_CONFIG = {
    "bank": {
        "source": "Bank",
        "date_column": "transaction_date",
        "id_column": "bank_transaction_id",
        "output": "bank_processed.csv"
    },
    "razorpay": {
        "source": "Razorpay",
        "date_column": "payment_date",
        "id_column": "payment_id",
        "output": "razorpay_processed.csv"
    },
    "ledger": {
        "source": "Ledger",
        "date_column": "entry_date",
        "id_column": "entry_id",
        "output": "ledger_processed.csv"
    }
}


def read_uploaded_file(file: UploadFile):

    filename = file.filename or ""
    extension = Path(filename).suffix.lower()

    if extension not in [".csv", ".xlsx"]:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format: {filename}. Use CSV or XLSX."
        )

    content = file.file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail=f"{filename} is empty."
        )

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail=f"{filename} exceeds the 10 MB limit."
        )

    try:
        if extension == ".csv":
            df = pd.read_csv(BytesIO(content))
        else:
            df = pd.read_excel(
                BytesIO(content),
                engine="openpyxl"
            )

        return df

    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to read {filename}: {str(exc)}"
        )


def process_uploaded_file(df, file_type):

    config = FILE_CONFIG[file_type]

    df.columns = (
        df.columns.astype(str)
        .str.strip()
        .str.lower()
    )

    required_columns = [
        "reference_id",
        "amount",
        config["date_column"],
        config["id_column"]
    ]

    missing_columns = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail=(
                f"{config['source']} file is missing columns: "
                f"{', '.join(missing_columns)}"
            )
        )

    for column in df.select_dtypes(include="object").columns:
        df[column] = df[column].str.strip()

    df["transaction_date"] = pd.to_datetime(
        df[config["date_column"]],
        errors="coerce"
    )

    df["amount"] = pd.to_numeric(
        df["amount"],
        errors="coerce"
    )

    df["reference_id"] = df["reference_id"].replace(
        "", pd.NA
    )

    df[config["id_column"]] = df[
        config["id_column"]
    ].replace("", pd.NA)

    df["is_valid"] = (
        df["reference_id"].notna()
        & df["amount"].notna()
        & df["transaction_date"].notna()
        & df[config["id_column"]].notna()
    )

    df["is_duplicate_id"] = df[
        config["id_column"]
    ].duplicated(keep=False)

    df["source"] = config["source"]

    return df


def save_to_mongodb(results, user_id: str):

    """
    Insert the new user's batch first.
    Delete only this user's previous records after insertion succeeds.
    """

    batch_id = str(uuid4())

    records = results.fillna("").to_dict(
        orient="records"
    )

    if not records:
        raise HTTPException(
            status_code=400,
            detail="No reconciliation records to save."
        )

    created_at = datetime.now(timezone.utc)

    for record in records:
        record["user_id"] = user_id
        record["_batch_id"] = batch_id
        record["_created_at"] = created_at

    try:

        insert_result = reconciliation_collection.insert_many(
            records
        )

        try:

            reconciliation_collection.delete_many({
                "user_id": user_id,
                "_batch_id": {"$ne": batch_id}
            })

        except Exception:

            try:
                reconciliation_collection.delete_many({
                    "user_id": user_id,
                    "_batch_id": batch_id
                })
            except Exception as cleanup_error:
                print(
                    "MongoDB cleanup error:",
                    repr(cleanup_error)
                )

            raise

        return {
            "batch_id": batch_id,
            "inserted_records": len(insert_result.inserted_ids)
        }

    except HTTPException:
        raise

    except Exception as exc:

        print(
            "MongoDB persistence error:",
            repr(exc)
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to save reconciliation results "
                "to MongoDB Atlas."
            )
        )


@router.post("/reconcile")
def upload_and_reconcile(
    bank_file: UploadFile = File(...),
    razorpay_file: UploadFile = File(...),
    ledger_file: UploadFile = File(...),
    user: dict = Depends(get_current_user)
):

    user_id = str(user["_id"])

    # Keep local files separated by authenticated user.
    user_data_dir = PROJECT_ROOT / "datasets" / "users" / user_id
    user_upload_dir = user_data_dir / "uploads"
    user_processed_dir = user_data_dir / "processed"
    user_output_dir = user_data_dir / "reconciliation"

    for directory in [
        user_upload_dir,
        user_processed_dir,
        user_output_dir
    ]:
        directory.mkdir(parents=True, exist_ok=True)

    files = {
        "bank": bank_file,
        "razorpay": razorpay_file,
        "ledger": ledger_file
    }

    processed_data = {}

    # STEP 1: Read and validate all uploaded files.

    for file_type, uploaded_file in files.items():

        raw_df = read_uploaded_file(uploaded_file)

        if raw_df.empty:
            raise HTTPException(
                status_code=400,
                detail=f"{file_type} file contains no records."
            )

        processed_df = process_uploaded_file(
            raw_df,
            file_type
        )

        if processed_df.empty:
            raise HTTPException(
                status_code=400,
                detail=f"{file_type} file contains no records."
            )

        processed_data[file_type] = processed_df

    # STEP 2: Save processed input files in this user's folder.

    for file_type, processed_df in processed_data.items():

        config = FILE_CONFIG[file_type]

        processed_df.to_csv(
            user_processed_dir / config["output"],
            index=False
        )

    # STEP 3: Run existing reconciliation engine.

    results = reconcile_transactions(
        processed_data["bank"][
            processed_data["bank"]["is_valid"]
        ].copy(),

        processed_data["razorpay"][
            processed_data["razorpay"]["is_valid"]
        ].copy(),

        processed_data["ledger"][
            processed_data["ledger"]["is_valid"]
        ].copy()
    )

    if results.empty:
        raise HTTPException(
            status_code=400,
            detail="No valid transactions available for reconciliation."
        )

    if "status" not in results.columns:
        raise HTTPException(
            status_code=500,
            detail="Reconciliation engine returned invalid results."
        )

    # STEP 4: Save local CSV backups in this user's folder.

    results.to_csv(
        user_output_dir / "reconciliation_results.csv",
        index=False
    )

    exceptions = results[
        results["status"] != "matched"
    ]

    exceptions.to_csv(
        user_output_dir / "exceptions.csv",
        index=False
    )

    # STEP 5: Persist this user's results in MongoDB Atlas.

    mongo_result = save_to_mongodb(
        results,
        user_id
    )

    # STEP 6: Generate summary.

    counts = results["status"].value_counts()

    return {
        "message": (
            "Files uploaded, reconciliation completed, "
            "and results saved to MongoDB Atlas."
        ),

        "storage": {
            "database": "finmatch_ai",
            "collection": "reconciliation_records",
            "batch_id": mongo_result["batch_id"],
            "inserted_records": mongo_result["inserted_records"]
        },

        "uploads": {
            "bank_records": len(processed_data["bank"]),
            "razorpay_records": len(processed_data["razorpay"]),
            "ledger_records": len(processed_data["ledger"])
        },

        "validation": {
            name: {
                "total": len(df),
                "valid": int(df["is_valid"].sum()),
                "invalid": int((~df["is_valid"]).sum()),
                "duplicates": int(
                    df["is_duplicate_id"].sum()
                )
            }
            for name, df in processed_data.items()
        },

        "reconciliation": {
            "total_transactions": len(results),
            "matched": int(counts.get("matched", 0)),
            "amount_mismatches": int(
                counts.get("amount_mismatch", 0)
            ),
            "duplicates": int(
                counts.get("duplicate", 0)
            ),
            "missing_records": int(
                counts.get("missing_record", 0)
            )
        }
    }
