
import pandas as pd
from pathlib import Path

# Locate project folders
PROJECT_ROOT = Path(__file__).resolve().parents[3]
DATASET_DIR = PROJECT_ROOT / "datasets"
PROCESSED_DIR = DATASET_DIR / "processed"

PROCESSED_DIR.mkdir(exist_ok=True)


def preprocess_file(filename, source_name, date_column, id_column):
    print(f"\nProcessing {source_name}...")

    file_path = DATASET_DIR / filename
    df = pd.read_csv(file_path)

    # Standardise column names
    df.columns = df.columns.str.strip().str.lower()

    # Remove unnecessary spaces from text columns
    for column in df.select_dtypes(include="object").columns:
        df[column] = df[column].str.strip()

    # Standardise dates
    df["transaction_date"] = pd.to_datetime(
        df[date_column], errors="coerce"
    )

    # Convert amount into numeric format
    df["amount"] = pd.to_numeric(
        df["amount"], errors="coerce"
    )

    # Check important fields
    df["is_valid"] = (
        df["reference_id"].notna()
        & df["amount"].notna()
        & df["transaction_date"].notna()
        & df[id_column].notna()
    )

    # Flag duplicate transaction IDs without deleting records
    df["is_duplicate_id"] = df[id_column].duplicated(keep=False)

    # Add source information
    df["source"] = source_name

    # Save processed file
    output_file = PROCESSED_DIR / f"{source_name.lower()}_processed.csv"
    df.to_csv(output_file, index=False)

    print(f"Total records: {len(df)}")
    print(f"Valid records: {df['is_valid'].sum()}")
    print(f"Invalid records: {(~df['is_valid']).sum()}")
    print(f"Duplicate IDs: {df['is_duplicate_id'].sum()}")
    print(f"Saved: {output_file}")

    return df


# Process all three financial sources
bank = preprocess_file(
    "bank_statement.csv",
    "Bank",
    "transaction_date",
    "bank_transaction_id"
)

razorpay = preprocess_file(
    "razorpay_transactions.csv",
    "Razorpay",
    "payment_date",
    "payment_id"
)

ledger = preprocess_file(
    "internal_ledger.csv",
    "Ledger",
    "entry_date",
    "entry_id"
)

print("\nAll preprocessing completed!")

print("\nTotal records processed:")
print("Bank:", len(bank))
print("Razorpay:", len(razorpay))
print("Ledger:", len(ledger))
