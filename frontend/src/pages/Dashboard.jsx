import { useEffect, useState } from "react";
import {
  Wallet,
  CheckCircle2,
  AlertTriangle,
  Copy,
  RefreshCw,
  FileSpreadsheet,
  UploadCloud,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import StatCard from "../components/StatCard";
import { getSummary, getTransactions } from "../services/api";

export default function Dashboard({ onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [empty, setEmpty] = useState(false);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");
      setEmpty(false);

      const [summaryResult, transactionsResult] =
        await Promise.allSettled([
          getSummary(),
          getTransactions(),
        ]);

      const results = [summaryResult, transactionsResult];

      for (const result of results) {
        if (result.status !== "rejected") continue;

        const err = result.reason;
        const detail = err.response?.data?.detail;

        const noRecords =
          typeof detail === "string" &&
          detail.toLowerCase().includes(
            "no reconciliation records found"
          );

        if (noRecords) {
          setSummary(null);
          setTransactions([]);
          setEmpty(true);
          return;
        }

        throw err;
      }

      const summaryData = summaryResult.value;
      const transactionData = transactionsResult.value;
      const records = transactionData.transactions || [];

      setSummary(summaryData);
      setTransactions(records);

      if (
        Number(summaryData?.total_transactions || 0) === 0 &&
        records.length === 0
      ) {
        setEmpty(true);
      }
    } catch (err) {
      setSummary(null);
      setTransactions([]);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.detail ||
          "Unable to connect to the reconciliation API."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const chartData = summary
    ? [
        { name: "Matched", count: summary.matched },
        { name: "Mismatch", count: summary.amount_mismatches },
        { name: "Duplicate", count: summary.duplicates },
        { name: "Missing", count: summary.missing_records },
      ]
    : [];

  const matchPercentage = summary?.total_transactions
    ? Math.round(
        (summary.matched / summary.total_transactions) * 100
      )
    : 0;

  if (loading) {
    return (
      <div className="loading">
        Loading financial dashboard...
      </div>
    );
  }

  return (
    <main className="dashboard">
      <header className="page-header">
        <div>
          <p className="eyebrow">FINANCIAL OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="muted">
            Monitor your financial reconciliation activity.
          </p>
        </div>

        <button className="refresh-btn" onClick={loadDashboard}>
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      {error && <div className="error-banner">{error}</div>}

      {empty && !error && (
        <section className="panel dashboard-empty">
          <div className="dashboard-empty-icon">
            <FileSpreadsheet size={34} />
          </div>

          <h2>Welcome to FinMatch AI</h2>

          <p className="muted">
            You haven't uploaded any reconciliation data yet.
            Upload your first file to unlock your financial
            dashboard, transaction insights and reports.
          </p>

          <button
            type="button"
            className="dashboard-upload-btn"
            onClick={() => onNavigate?.("Upload Data")}
          >
            <UploadCloud size={18} />
            Upload Data
          </button>
        </section>
      )}

      {summary && !empty && !error && (
        <>
          <section className="stats-grid">
            <StatCard
              title="Total Transactions"
              value={summary.total_transactions}
              subtitle="Unique transaction references"
              icon={Wallet}
              color="blue"
            />

            <StatCard
              title="Successfully Matched"
              value={summary.matched}
              subtitle="Matching records"
              icon={CheckCircle2}
              color="green"
            />

            <StatCard
              title="Amount Mismatches"
              value={summary.amount_mismatches}
              subtitle="Require investigation"
              icon={AlertTriangle}
              color="orange"
            />

            <StatCard
              title="Duplicate Records"
              value={summary.duplicates}
              subtitle={`${summary.missing_records} missing records`}
              icon={Copy}
              color="purple"
            />
          </section>

          <section className="content-grid">
            <div className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Reconciliation Overview</h3>
                  <p className="muted">
                    Transaction status distribution
                  </p>
                </div>
              </div>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      fill="#5268e8"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel status-panel">
              <h3>Reconciliation Status</h3>
              <p className="muted">Current processing results</p>

              <div className="status-number">
                {matchPercentage}%
              </div>

              <p className="muted">Matched references</p>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${matchPercentage}%` }}
                />
              </div>

              <div className="status-detail">
                <span>Matched records</span>
                <strong>{summary.matched}</strong>
              </div>

              <div className="status-detail">
                <span>Exceptions</span>
                <strong>
                  {summary.total_transactions - summary.matched}
                </strong>
              </div>
            </div>
          </section>

          <section className="panel transactions-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p className="muted">
                  Latest reconciliation results
                </p>
              </div>

              <span className="record-count">
                {transactions.length} records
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
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.slice(0, 10).map((item) => (
                    <tr key={item.reference_id}>
                      <td className="reference">
                        {item.reference_id}
                      </td>
                      <td>{item.bank_amounts}</td>
                      <td>{item.razorpay_amounts}</td>
                      <td>{item.ledger_amounts}</td>
                      <td>
                        <span className={`status-badge ${item.status}`}>
                          {item.status?.replaceAll("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}