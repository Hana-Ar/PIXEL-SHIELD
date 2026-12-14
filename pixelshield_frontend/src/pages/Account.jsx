import { useEffect, useState } from "react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

const EMPTY = { currentPassword: "", newPassword: "", confirm: "" };

function Account() {
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/account/me")
      .then((res) => setProfile(res.data))
      .catch((err) => {
        console.error(err);
        setLoadError("Unable to load your account.");
      });
  }, []);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (form.newPassword !== form.confirm) {
      setStatus({ ok: false, text: "The two new passwords do not match." });
      return;
    }

    setSaving(true);
    try {
      await api.put("/account/password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(EMPTY);
      setStatus({ ok: true, text: "Password updated." });
    } catch (err) {
      console.error(err);
      setStatus({ ok: false, text: err.response?.data?.message || "Unable to update the password." });
    } finally {
      setSaving(false);
    }
  };

  const field = (name, label, autoComplete, minLength) => (
    <label className="acc-field">
      <span>{label}</span>
      <input
        type="password"
        name={name}
        value={form[name]}
        onChange={update}
        autoComplete={autoComplete}
        minLength={minLength}
        required
      />
    </label>
  );

  return (
    <DashboardLayout>
      <div className="dashboard-content">
        <h1 className="page-title">My account</h1>

        <div className="acc-grid">
          <section className="acc-card">
            <h2>Profile</h2>
            {loadError && <p className="acc-msg acc-msg-error">{loadError}</p>}
            {profile && (
              <dl className="acc-info">
                <dt>Username</dt>
                <dd>{profile.username}</dd>
                <dt>Email</dt>
                <dd>{profile.email}</dd>
                <dt>Role</dt>
                <dd>{profile.role}</dd>
                <dt>Status</dt>
                <dd>{profile.enabled ? "Active" : "Disabled"}</dd>
              </dl>
            )}
          </section>

          <section className="acc-card">
            <h2>Change password</h2>
            <form onSubmit={submit}>
              {field("currentPassword", "Current password", "current-password")}
              {field("newPassword", "New password (8 characters minimum)", "new-password", 8)}
              {field("confirm", "Confirm new password", "new-password", 8)}

              {status && (
                <p className={`acc-msg ${status.ok ? "acc-msg-ok" : "acc-msg-error"}`} role="status">
                  {status.text}
                </p>
              )}

              <button type="submit" className="acc-submit" disabled={saving}>
                {saving ? "Saving..." : "Update password"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Account;