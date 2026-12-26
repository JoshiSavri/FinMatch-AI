
import pandas as pd
from pathlib import Path

# Project paths
PROJECT_ROOT = Path(__file__).resolve().parents[3]
PROCESSED_DIR = PROJECT_ROOT / "datasets" / "processed"
OUTPUT_DIR = PROJECT_ROOT / "datasets" / "reconciliation"

OUTPUT_DIR.mkdir(exist_ok=True)


def load_data():
    """Load preprocessed financial records."""

    bank = pd.read_csv(PROCESSED_DIR / "bank_processed.csv")
    razorpay = pd.read_csv(PROCESSED_DIR / "razorpay_processed.csv")
    ledger = pd.read_csv(PROCESSED_DIR / "ledger_processed.csv")

    # Keep only records that passed preprocessing
    bank = bank[bank["is_valid"]].copy()
    razorpay = razorpay[razorpay["is_valid"]].copy()
    ledger = ledger[ledger["is_valid"]].copy()

    return bank, razorpay, ledger


def reconcile_transactions(bank, razorpay, ledger):
    """Compare transactions using their common reference ID."""

    results = []

    # Collect all reference IDs from all three sources
    reference_ids = sorted(
        set(bank["reference_id"].dropna())
        | set(razorpay["reference_id"].dropna())
        | set(ledger["reference_id"].dropna())
    )

    for ref in reference_ids:

        bank_rows = bank[bank["reference_id"] == ref]
        razorpay_rows = razorpay[razorpay["reference_id"] == ref]
        ledger_rows = ledger[ledger["reference_id"] == ref]

        bank_count = len(bank_rows)
        razorpay_count = len(razorpay_rows)
        ledger_count = len(ledger_rows)

        # Extract amounts
        bank_amounts = bank_rows["amount"].tolist()
        razorpay_amounts = razorpay_rows["amount"].tolist()
        ledger_amounts = ledger_rows["amount"].tolist()

        # Default status
        status = "matched"
        explanation = "All three financial sources agree."

        # Check missing source records
        if bank_count == 0 or razorpay_count == 0 or ledger_count == 0:
            status = "missing_record"
            missing = []

            if bank_count == 0:
                missing.append("Bank")

            if razorpay_count == 0:
                missing.append("Razorpay")

            if ledger_count == 0:
                missing.append("Ledger")

            explanation = "Missing record in: " + ", ".join(missing)

        # Check duplicate records
        elif bank_count > 1 or razorpay_count > 1 or ledger_count > 1:
            status = "duplicate"
            explanation = "Multiple records found for the same reference ID."

        # Compare amounts
        else:
            bank_amount = bank_amounts[0]
            razorpay_amount = razorpay_amounts[0]
            ledger_amount = ledger_amounts[0]

            if not (
                abs(bank_amount - razorpay_amount) < 0.01
                and abs(ledger_amount - razorpay_amount) < 0.01
            ):
                status = "amount_mismatch"
                explanation = "Amounts differ across financial sources."

        results.append({
            "reference_id": ref,
            "bank_count": bank_count,
            "razorpay_count": razorpay_count,
            "ledger_count": ledger_count,
            "bank_amounts": str(bank_amounts),
            "razorpay_amounts": str(razorpay_amounts),
            "ledger_amounts": str(ledger_amounts),
            "status": status,
            "explanation": explanation
        })

    return pd.DataFrame(results)


def main():

    print("Loading financial datasets...")

    bank, razorpay, ledger = load_data()

    print("Starting reconciliation...")

    results = reconcile_transactions(bank, razorpay, ledger)

    # Save all reconciliation results
    results.to_csv(
        OUTPUT_DIR / "reconciliation_results.csv",
        index=False
    )

    # Save only exceptions
    exceptions = results[results["status"] != "matched"]

    exceptions.to_csv(
        OUTPUT_DIR / "exceptions.csv",
        index=False
    )

    # Display summary
    print("\n========== RECONCILIATION SUMMARY ==========")

    print(f"Total references: {len(results)}")
    print(f"Matched: {(results['status'] == 'matched').sum()}")
    print(f"Amount mismatches: {(results['status'] == 'amount_mismatch').sum()}")
    print(f"Duplicates: {(results['status'] == 'duplicate').sum()}")
    print(f"Missing records: {(results['status'] == 'missing_record').sum()}")

    print("\nReconciliation completed!")
    print(f"Results saved to: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
