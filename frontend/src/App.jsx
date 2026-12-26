import { useEffect, useState } from "react";
import { LogOut, UserCircle } from "lucide-react";

import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Exceptions from "./pages/Exceptions";
import Transactions from "./pages/Transactions";
import Upload from "./pages/Upload";
import Reports from "./pages/Reports";
import AIAssistant from "./pages/AIAssistant";
import Settings from "./pages/Settings";
import Auth from "./pages/Auth";
import Landing from "./pages/Landing";

import { getCurrentUser, logoutUser } from "./services/api";

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [publicPage, setPublicPage] = useState("landing");

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const result = await getCurrentUser();
        setUser(result.user);
      } catch (error) {
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    };

    restoreSession();
  }, []);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setActivePage("Dashboard");
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setActivePage("Dashboard");
      setPublicPage("landing");
    }
  };

  function renderPage() {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;
      case "Exceptions":
        return <Exceptions />;
      case "Transactions":
        return <Transactions />;
      case "Upload Data":
        return <Upload />;
      case "Reports":
        return <Reports />;
      case "Settings":
        return <Settings user={user} />;
      case "AI Assistant":
        return <AIAssistant />;
      default:
        return <Dashboard />;
    }
  }

  if (checkingSession) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          color: "#2563eb",
          fontSize: 16,
        }}
      >
        Checking your session...
      </div>
    );
  }

  if (!user) {
    if (publicPage === "landing") {
      return (
        <Landing
          onLogin={() => setPublicPage("login")}
          onSignup={() => setPublicPage("signup")}
        />
      );
    }

    return (
      <Auth
        onLogin={handleLogin}
        initialSignup={publicPage === "signup"}
        onBack={() => setPublicPage("landing")}
      />
    );
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div className="main-content">
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 16,
            padding: "12px 24px",
            borderBottom: "1px solid #e5e7eb",
            background: "var(--fm-surface, #ffffff)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "var(--fm-text, #172033)",
            }}
          >
            <UserCircle size={21} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>
              {user.name}
            </span>
          </div>

          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "9px 13px",
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              background: "transparent",
              cursor: "pointer",
              color: "var(--fm-text, #172033)",
            }}
          >
            <LogOut size={17} />
            Logout
          </button>
        </header>

        {renderPage()}
      </div>
    </div>
  );
}