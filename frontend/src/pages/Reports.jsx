
import { useEffect, useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Download,
} from "lucide-react";
import api, { getSummary } from "../services/api";

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSummary() {
    try {
      setLoading(true);
      setError("");

      const response = await getSummary();
      setSummary(response);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load report summary."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSummary();
  }, []);

async function downloadReport(endpoint, filename) {
  try {
    const response = await api.get(`/reports/${endpoint}`, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Report download failed:", err);
    alert("Unable to download report. Please try again.");
  }
}

  if (loading) {
    return <div className="loading">Loading reports...</div>;
  }

  return (
    <main className="dashboard">
      <header className="page-header">
        <div>
          <p className="eyebrow">FINANCIAL REPORTING</p>
          <h1>Reports</h1>
          <p className="muted">
            View and download reconciliation reports.
          </p>
        </div>

        <button className="refresh-btn" onClick={loadSummary}>
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      {error && <div className="error-banner">{error}</div>}

      {summary && (
        <>
          <section className="stats-grid">
            <div className="panel">
              <p className="muted">Total Transactions</p>
              <h2>{summary.total_transactions}</h2>
            </div>

            <div className="panel">
              <p className="muted">Matched</p>
              <h2>{summary.matched}</h2>
            </div>

            <div className="panel">
              <p className="muted">Mismatches</p>
              <h2>{summary.amount_mismatches}</h2>
            </div>

            <div className="panel">
              <p className="muted">Duplicates</p>
              <h2>{summary.duplicates}</h2>
            </div>
          </section>

          <section className="panel">
            <h3>Download Reports</h3>
            <p className="muted">
              Export your reconciliation results.
            </p>

            <div className="report-actions">
              <button
                className="refresh-btn"
                onClick={() =>
                  downloadReport("download/csv", "reconciliation_report.csv")
                }
              >
                <FileText size={18} />
                Download CSV
                <Download size={16} />
              </button>

              <button
                className="refresh-btn"
                onClick={() =>
                  downloadReport("download/excel", "reconciliation_report.xlsx")
                }
              >
                <FileSpreadsheet size={18} />
                Download Excel
                <Download size={16} />
              </button>

              <button
                className="refresh-btn"
                onClick={() =>
                  downloadReport(
                    "download/exceptions",
                    "exceptions_report.csv"
                  )
                }
              >
                <AlertTriangle size={18} />
                Download Exceptions
                <Download size={16} />
              </button>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
