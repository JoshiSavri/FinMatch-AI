
import { useState } from "react";
import {
  User,
  Server,
  BrainCircuit,
  Database,
  Bell,
  Palette,
  Save,
} from "lucide-react";

export default function Settings() {
  const [profile, setProfile] = useState({
    name: "Finance Admin",
    email: "",
  });

  const [currency, setCurrency] = useState("INR");
  const [theme, setTheme] = useState("Light");
  const [notifications, setNotifications] = useState(true);

  const [apiUrl, setApiUrl] = useState(
    "http://127.0.0.1:8081"
  );

  const [saved, setSaved] = useState(false);

  const updateProfile = (key, value) => {
    setProfile((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSaved(false);
  };

  const saveSettings = () => {
    localStorage.setItem(
      "finmatch_settings",
      JSON.stringify({
        profile,
        currency,
        theme,
        notifications,
        apiUrl,
      })
    );

    setSaved(true);
  };

  const sections = [
    { icon: User, title: "Profile", description: "Manage administrator information" },
    { icon: Server, title: "API Configuration", description: "Backend connection details" },
    { icon: BrainCircuit, title: "AI Configuration", description: "Gemini AI integration" },
    { icon: Database, title: "Database", description: "MongoDB Atlas connection" },
    { icon: Palette, title: "Preferences", description: "Currency and appearance" },
    { icon: Bell, title: "Notifications", description: "Manage notification preferences" },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your FinMatch AI workspace.</p>
        </div>

        <button onClick={saveSettings} className="primary-button">
          <Save size={17} /> Save Changes
        </button>
      </div>

      {saved && (
        <p className="settings-success">
          Settings saved successfully!
        </p>
      )}

      <div className="settings-layout">
        <aside className="settings-menu">
          {sections.map(({ icon: Icon, title, description }) => (
            <div className="settings-menu-item" key={title}>
              <Icon size={19} />
              <div>
                <strong>{title}</strong>
                <small>{description}</small>
              </div>
            </div>
          ))}
        </aside>

        <div className="settings-content">
          <section className="settings-card">
            <h2><User size={19} /> Profile Information</h2>

            <label>Administrator Name</label>
            <input
              value={profile.name}
              onChange={(e) => updateProfile("name", e.target.value)}
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="admin@example.com"
              value={profile.email}
              onChange={(e) => updateProfile("email", e.target.value)}
            />
          </section>

          <section className="settings-card">
            <h2><Server size={19} /> API Configuration</h2>

            <label>Backend API URL</label>
            <input
              value={apiUrl}
              onChange={(e) => {
                setApiUrl(e.target.value);
                setSaved(false);
              }}
            />

            <p className="settings-note">
              FastAPI backend endpoint.
            </p>
          </section>

          <section className="settings-card">
            <h2><BrainCircuit size={19} /> AI Configuration</h2>

            <label>AI Provider</label>
            <input value="Google Gemini" disabled />

            <p className="settings-note">
              AI provider is managed through backend environment configuration.
            </p>
          </section>

          <section className="settings-card">
            <h2><Database size={19} /> Database</h2>

            <label>Database Provider</label>
            <input value="MongoDB Atlas" disabled />

            <p className="settings-note">
              Database credentials are securely managed by the backend.
            </p>
          </section>

          <section className="settings-card">
            <h2><Palette size={19} /> Preferences</h2>

            <label>Currency</label>
            <select
              value={currency}
              onChange={(e) => {
                setCurrency(e.target.value);
                setSaved(false);
              }}
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>

            <label>Theme</label>
            <select
              value={theme}
              onChange={(e) => {
                setTheme(e.target.value);
                setSaved(false);
              }}
            >
              <option>Light</option>
              <option>Dark</option>
            </select>
          </section>

          <section className="settings-card">
            <h2><Bell size={19} /> Notifications</h2>

            <label className="notification-option">
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => {
                  setNotifications(e.target.checked);
                  setSaved(false);
                }}
              />
              Enable notifications
            </label>
          </section>
        </div>
      </div>
    </div>
  );
}
