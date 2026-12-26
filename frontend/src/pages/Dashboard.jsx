
import { useEffect, useState } from "react";
import {
  Wallet,
  CheckCircle2,
  AlertTriangle,
  Copy,
  RefreshCw,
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

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [summaryData, transactionData] = await Promise.all([
        getSummary(),
        getTransactions(),
      ]);

      setSummary(summaryData);
      setTransactions(transactionData.transactions || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to connect to the reconciliation API."
      );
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

  if (loading) {
    return <div className="loading">Loading financial dashboard...</div>;
  }

  return (
    <main className="dashboard">
      <header className="page-header">
        <div>
          <p className="eyebrow">FINANCIAL OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="muted">Monitor your financial reconciliation activity.</p>
        </div>

        <button className="refresh-btn" onClick={loadDashboard}>
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      {error && <div className="error-banner">{error}</div>}

      {summary && (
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
                  <p className="muted">Transaction status distribution</p>
                </div>
              </div>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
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
                {summary.total_transactions
                  ? Math.round(
                      (summary.matched / summary.total_transactions) * 100
                    )
                  : 0}%
              </div>

              <p className="muted">Matched references</p>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${
                      summary.total_transactions
                        ? (summary.matched / summary.total_transactions) * 100
                        : 0
                    }%`,
                  }}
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
                <p className="muted">Latest reconciliation results</p>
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
                          {item.status.replaceAll("_", " ")}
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
