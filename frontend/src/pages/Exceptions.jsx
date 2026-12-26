
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  RefreshCw,
  AlertCircle,
  Copy,
  FileWarning,
} from "lucide-react";

import { getExceptions } from "../services/api";

export default function Exceptions() {
  const [exceptions, setExceptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadExceptions() {
    try {
      setLoading(true);
      setError("");

      const data = await getExceptions();

      console.log("API RESPONSE:", data);

      if (!data || !Array.isArray(data.exceptions)) {
        throw new Error("Invalid API response format.");
      }

      setExceptions(data.exceptions);
    } catch (err) {
      console.error("EXCEPTIONS ERROR:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load exceptions."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExceptions();
  }, []);

  const mismatchCount = exceptions.filter(
    item => item.status === "amount_mismatch"
  ).length;

  const duplicateCount = exceptions.filter(
    item => item.status === "duplicate"
  ).length;

  const missingCount = exceptions.filter(
    item => item.status === "missing_record"
  ).length;

  return (
    <main className="dashboard">

      <header className="page-header">
        <div>
          <p className="eyebrow">FINANCIAL INVESTIGATION</p>
          <h1>Exceptions</h1>
          <p className="muted">
            Identify and investigate reconciliation discrepancies.
          </p>
        </div>

        <button className="refresh-btn" onClick={loadExceptions}>
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      {error && (
        <div className="error-banner">{error}</div>
      )}

      {loading ? (
        <div className="loading">Loading exceptions...</div>
      ) : (
        <>
          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                <span>Total Exceptions</span>
                <AlertTriangle size={20} />
              </div>
              <h2>{exceptions.length}</h2>
              <p>Require investigation</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Amount Mismatches</span>
                <AlertCircle size={20} />
              </div>
              <h2>{mismatchCount}</h2>
              <p>Different transaction amounts</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Duplicates</span>
                <Copy size={20} />
              </div>
              <h2>{duplicateCount}</h2>
              <p>Repeated records</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Missing Records</span>
                <FileWarning size={20} />
              </div>
              <h2>{missingCount}</h2>
              <p>Missing bank entries</p>
            </div>

          </section>

          <section className="panel transactions-panel">

            <div className="panel-heading">
              <div>
                <h3>Exception Records</h3>
                <p className="muted">
                  Transactions requiring attention
                </p>
              </div>

              <span className="record-count">
                {exceptions.length} exceptions
              </span>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Reference ID</th>
                    <th>Bank Amount</th>
                    <th>Razorpay Amount</th>
                    <th>Ledger Amount</th>
                    <th>Issue</th>
                    <th>Explanation</th>
                  </tr>
                </thead>

                <tbody>
                  {exceptions.length > 0 ? (
                    exceptions.map((item, index) => (
                      <tr key={item.reference_id || index}>
                        <td className="reference">
                          {item.reference_id || "-"}
                        </td>

                        <td>{item.bank_amounts ?? "-"}</td>
                        <td>{item.razorpay_amounts ?? "-"}</td>
                        <td>{item.ledger_amounts ?? "-"}</td>

                        <td>
                          <span className={`status-badge ${item.status}`}>
                            {(item.status || "unknown").replaceAll("_", " ")}
                          </span>
                        </td>

                        <td>{item.explanation || "-"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6">
                        No exceptions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </section>
        </>
      )}
    </main>
  );
}
