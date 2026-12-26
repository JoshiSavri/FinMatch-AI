
import {
  LayoutDashboard,
  ArrowLeftRight,
  Upload,
  AlertTriangle,
  Bot,
  FileBarChart,
  Settings,
  Wallet,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Transactions", icon: ArrowLeftRight },
  { name: "Upload Data", icon: Upload },
  { name: "Exceptions", icon: AlertTriangle },
  { name: "AI Assistant", icon: Bot },
  { name: "Reports", icon: FileBarChart },
];

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon"><Wallet size={23} /></div>
        <div>
          <h2>FinMatch<span> AI</span></h2>
          <small>FINANCIAL INTELLIGENCE</small>
        </div>
      </div>

      <p className="menu-label">WORKSPACE</p>

      <nav>
        {menuItems.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={`nav-item ${activePage === name ? "active" : ""}`}
            onClick={() => setActivePage(name)}
          >
            <Icon size={19} />
            <span>{name}</span>
          </button>
        ))}
      </nav>

        <div className="sidebar-bottom">
        <button
          className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
          onClick={() => setActivePage("Settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>
        <div className="profile">
          <div className="avatar">FM</div>
          <div>
            <strong>Finance Admin</strong>
            <small>Administrator</small>
          </div>
        </div>
      </div>
    </aside>
  );
}
