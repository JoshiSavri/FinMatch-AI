
import csv
import random
from datetime import date, timedelta
from pathlib import Path

random.seed(42)

# Project root / datasets folder
PROJECT_ROOT = Path(__file__).resolve().parents[3]
DATASET_DIR = PROJECT_ROOT / "datasets"
DATASET_DIR.mkdir(exist_ok=True)

bank_records = []
razorpay_records = []
ledger_records = []
ground_truth = []

start_date = date(2026, 12, 1)

for i in range(1, 61):
    reference_id = f"FIN-{i:04d}"
    transaction_date = start_date + timedelta(days=i - 1)
    amount = round(random.uniform(500, 10000), 2)

    # Intentionally introduce different scenarios
    if i <= 50:
        expected_status = "matched"
    elif i <= 53:
        expected_status = "amount_mismatch"
    elif i <= 55:
        expected_status = "duplicate_bank_record"
    else:
        expected_status = "missing_bank_record"

    # Razorpay record
    razorpay_records.append({
        "payment_id": f"pay_{i:04d}",
        "reference_id": reference_id,
        "payment_date": transaction_date.isoformat(),
        "amount": f"{amount:.2f}",
        "fee": f"{amount * 0.02:.2f}",
        "net_amount": f"{amount * 0.98:.2f}",
        "status": "captured"
    })

    # Internal ledger record
    ledger_records.append({
        "entry_id": f"LED-{i:04d}",
        "reference_id": reference_id,
        "entry_date": transaction_date.isoformat(),
        "description": f"Customer payment {reference_id}",
        "debit": "0.00",
        "credit": f"{amount:.2f}",
        "amount": f"{amount:.2f}"
    })

    # Bank record: skip transactions 56–60
    if i <= 55:
        bank_amount = amount

        # Add an intentional amount discrepancy for 51–53
        if 51 <= i <= 53:
            bank_amount += 25.00

        bank_records.append({
            "bank_transaction_id": f"BNK-{i:04d}",
            "reference_id": reference_id,
            "transaction_date": transaction_date.isoformat(),
            "description": f"Payment received {reference_id}",
            "amount": f"{bank_amount:.2f}",
            "currency": "INR"
        })

        # Add an extra bank row for 54 and 55
        if 54 <= i <= 55:
            bank_records.append({
                "bank_transaction_id": f"BNK-DUP-{i:04d}",
                "reference_id": reference_id,
                "transaction_date": transaction_date.isoformat(),
                "description": f"Duplicate payment {reference_id}",
                "amount": f"{amount:.2f}",
                "currency": "INR"
            })

    ground_truth.append({
        "reference_id": reference_id,
        "expected_status": expected_status,
        "expected_bank_rows": 0 if i >= 56 else (2 if i >= 54 else 1),
        "expected_razorpay_rows": 1,
        "expected_ledger_rows": 1
    })


def save_csv(filename, records):
    if not records:
        return

    file_path = DATASET_DIR / filename

    with open(file_path, "w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=records[0].keys())
        writer.writeheader()
        writer.writerows(records)

    print(f"Created: {file_path}")


save_csv("bank_statement.csv", bank_records)
save_csv("razorpay_transactions.csv", razorpay_records)
save_csv("internal_ledger.csv", ledger_records)
save_csv("ground_truth.csv", ground_truth)

print("\nDataset generation completed!")
print(f"Bank records: {len(bank_records)}")
print(f"Razorpay records: {len(razorpay_records)}")
print(f"Ledger records: {len(ledger_records)}")
print(f"Ground truth records: {len(ground_truth)}")
