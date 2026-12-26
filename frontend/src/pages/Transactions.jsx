
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  ArrowDownUp,
  Wallet,
} from "lucide-react";

import { getTransactions } from "../services/api";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  async function loadTransactions() {
    try {
      setLoading(true);
      setError("");

      const data = await getTransactions();

      console.log("Transactions API Response:", data);

      setTransactions(data.transactions || []);
    } catch (err) {
      console.error("Transactions API Error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load transactions."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch = (
      item.reference_id || ""
    ).toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const matchedCount = transactions.filter(
    item => item.status === "matched"
  ).length;

  const exceptionCount = transactions.filter(
    item => item.status !== "matched"
  ).length;

  return (
    <main className="dashboard">

      <header className="page-header">
        <div>
          <p className="eyebrow">TRANSACTION MANAGEMENT</p>
          <h1>Transactions</h1>
          <p className="muted">
            View and monitor all financial reconciliation records.
          </p>
        </div>

        <button
          className="refresh-btn"
          onClick={loadTransactions}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="error-banner">{error}</div>
      )}

      {loading ? (
        <div className="loading">
          Loading transactions...
        </div>
      ) : (
        <>
          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                <span>Total Transactions</span>
                <Wallet size={20} />
              </div>
              <h2>{transactions.length}</h2>
              <p>All transaction records</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Matched</span>
                <ArrowDownUp size={20} />
              </div>
              <h2>{matchedCount}</h2>
              <p>Successfully reconciled</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Exceptions</span>
                <Wallet size={20} />
              </div>
              <h2>{exceptionCount}</h2>
              <p>Require investigation</p>
            </div>

          </section>

          <section className="panel transactions-panel">

            <div className="panel-heading">
              <div>
                <h3>All Transactions</h3>
                <p className="muted">
                  Search and filter reconciliation records.
                </p>
              </div>

              <span className="record-count">
                {filteredTransactions.length} records
              </span>
            </div>

            <div className="transaction-filters">

              <div className="search-box">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search Reference ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="matched">Matched</option>
                <option value="amount_mismatch">Amount Mismatch</option>
                <option value="duplicate">Duplicate</option>
                <option value="missing_record">Missing Record</option>
              </select>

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
                  {filteredTransactions.length > 0 ? (
                    filteredTransactions.map((item, index) => (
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

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5">
                        No transactions found.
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
