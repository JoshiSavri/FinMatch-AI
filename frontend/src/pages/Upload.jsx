
import { useState } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  X,
  RefreshCw,
} from "lucide-react";

const sources = [
  { id: "bank", title: "Bank Statement", description: "Upload your bank transaction statement." },
  { id: "razorpay", title: "Razorpay Transactions", description: "Upload your Razorpay payment records." },
  { id: "ledger", title: "Internal Ledger", description: "Upload your company's accounting ledger." },
];

export default function Upload() {
  const [files, setFiles] = useState({
    bank: null,
    razorpay: null,
    ledger: null,
  });

  const [message, setMessage] = useState("");

  function handleFileChange(event, source) {
    const file = event.target.files[0];

    if (!file) return;

    const allowed = [".csv", ".xlsx", ".xls"];
    const valid = allowed.some(ext =>
      file.name.toLowerCase().endsWith(ext)
    );

    if (!valid) {
      setMessage("Please upload CSV or Excel files only.");
      event.target.value = "";
      return;
    }

    setMessage("");

    setFiles(previous => ({
      ...previous,
      [source]: file,
    }));
  }

  function removeFile(source) {
    setFiles(previous => ({
      ...previous,
      [source]: null,
    }));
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
            Supported formats: CSV, XLS and XLSX.
          </p>
        </div>
      </section>

      {message && (
        <div className="error-banner">{message}</div>
      )}

      <section className="upload-grid">
        {sources.map(source => (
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
                  onChange={event =>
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
          className="refresh-btn"
          disabled={!files.bank || !files.razorpay || !files.ledger}
          onClick={() => setMessage(
            "Files selected. Backend upload integration is the next step."
          )}
        >
          <RefreshCw size={16} />
          Continue
        </button>
      </section>
    </main>
  );
}
