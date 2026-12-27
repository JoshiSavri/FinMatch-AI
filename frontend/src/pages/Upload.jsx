
import { useState } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";

const sources = [
  {
    id: "bank",
    title: "Bank Statement",
    description: "Upload your bank transaction statement.",
  },
  {
    id: "razorpay",
    title: "Razorpay Transactions",
    description: "Upload your Razorpay payment records.",
  },
  {
    id: "ledger",
    title: "Internal Ledger",
    description: "Upload your company's accounting ledger.",
  },
];

export default function Upload({ onNavigate }) {
  const [files, setFiles] = useState({
    bank: null,
    razorpay: null,
    ledger: null,
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  function handleFileChange(event, source) {
    const file = event.target.files[0];
    if (!file) return;

    const allowed = [".csv", ".xlsx", ".xls"];
    const valid = allowed.some((ext) =>
      file.name.toLowerCase().endsWith(ext)
    );

    if (!valid) {
      setError(true);
      setMessage("Please upload CSV or Excel files only.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError(true);
      setMessage("Each file must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setError(false);
    setMessage("");
    setResult(null);

    setFiles((previous) => ({
      ...previous,
      [source]: file,
    }));
  }

  function removeFile(source) {
    setFiles((previous) => ({
      ...previous,
      [source]: null,
    }));
    setResult(null);
    setMessage("");
  }

  async function handleUpload() {
    if (!files.bank || !files.razorpay || !files.ledger) {
      setError(true);
      setMessage("Please select all three financial files.");
      return;
    }

    const formData = new FormData();

    formData.append("bank_file", files.bank);
    formData.append("razorpay_file", files.razorpay);
    formData.append("ledger_file", files.ledger);

    try {
      setLoading(true);
      setError(false);
      setMessage("");
      setResult(null);

      const response = await api.post(
        "/upload/reconcile",
        formData
      );

      setResult(response.data);
      setMessage(
        "Reconciliation completed successfully! Results saved to MongoDB."
      );

    } catch (err) {
      console.error("Upload error:", err);

      setError(true);

      if (err.response?.status === 401) {
        setMessage("Your session has expired. Please log in again.");
      } else {
        setMessage(
          err.response?.data?.detail ||
          "Unable to upload files. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="dashboard">
      <header className="page-header">
        <div>
          <p className="eyebrow">DATA MANAGEMENT</p>
          <h1>Upload Data</h1>
          <p className="muted">
            Upload financial files to begin reconciliation.
          </p>
        </div>
      </header>

      <section className="upload-info panel">
        <UploadCloud size={28} />
        <div>
          <h3>Upload financial statements</h3>
          <p className="muted">
            Supported formats: CSV, XLS and XLSX. Maximum 10 MB per file.
          </p>
        </div>
      </section>

      {message && (
        <div className={error ? "error-banner" : "success-banner"}>
          {error ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}
          {message}
        </div>
      )}

      <section className="upload-grid">
        {sources.map((source) => (
          <div className="panel upload-card" key={source.id}>
            <div className="upload-card-heading">
              <FileSpreadsheet size={25} />
              <h3>{source.title}</h3>
            </div>

            <p className="muted">{source.description}</p>

            {files[source.id] ? (
              <div className="selected-file">
                <CheckCircle2 size={20} />

                <div className="file-details">
                  <strong>{files[source.id].name}</strong>
                  <span>
                    {(files[source.id].size / 1024).toFixed(1)} KB
                  </span>
                </div>

                <button
                  type="button"
                  className="remove-file"
                  onClick={() => removeFile(source.id)}
                  disabled={loading}
                  aria-label="Remove file"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <label className="upload-dropzone">
                <UploadCloud size={28} />
                <strong>Choose a file</strong>
                <span>CSV, XLS or XLSX</span>

                <input
                  type="file"
                  accept=".csv,.xls,.xlsx"
                  disabled={loading}
                  onChange={(event) =>
                    handleFileChange(event, source.id)
                  }
                />
              </label>
            )}
          </div>
        ))}
      </section>

      <section className="panel upload-actions">
        <div>
          <h3>Ready to reconcile?</h3>
          <p className="muted">
            Select your three financial files to continue.
          </p>
        </div>

        <button
          type="button"
          className="refresh-btn"
          disabled={
            loading ||
            !files.bank ||
            !files.razorpay ||
            !files.ledger
          }
          onClick={handleUpload}
        >
          <RefreshCw
            size={16}
            className={loading ? "upload-spinner" : ""}
          />
          {loading ? "Processing..." : "Start Reconciliation"}
        </button>
      </section>

      {result && (
        <section className="panel reconciliation-result">
          <p className="eyebrow">RECONCILIATION COMPLETE</p>
          <h2>Financial Analysis Results</h2>

          <p className="muted">
            Your results have been saved successfully.
          </p>

          <div className="stats-grid">
            <div className="result-stat">
              <span>Total Transactions</span>
              <strong>
                {result.reconciliation.total_transactions}
              </strong>
            </div>

            <div className="result-stat">
              <span>Matched</span>
              <strong>
                {result.reconciliation.matched}
              </strong>
            </div>

            <div className="result-stat">
              <span>Amount Mismatches</span>
              <strong>
                {result.reconciliation.amount_mismatches}
              </strong>
            </div>

            <div className="result-stat">
              <span>Duplicates</span>
              <strong>
                {result.reconciliation.duplicates}
              </strong>
            </div>

            <div className="result-stat">
              <span>Missing Records</span>
              <strong>
                {result.reconciliation.missing_records}
              </strong>
            </div>
          </div>

          <button
            type="button"
            className="refresh-btn"
            onClick={() => onNavigate?.("Dashboard")}
          >
            View Financial Dashboard
          </button>
        </section>
      )}
    </main>
  );
}
