import { useEffect, useState } from "react";
import { api, getToken } from "./api";
import Auth from "./components/Auth";
import Chat from "./components/Chat";

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("connectx_user") || "null"); }
    catch { return null; }
  });
  const [checking, setChecking] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me")
      .then(({ user: currentUser }) => {
        setUser(currentUser);
        localStorage.setItem("connectx_user", JSON.stringify(currentUser));
      })
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  function handleAuth(data) {
    localStorage.setItem("connectx_token", data.token);
    localStorage.setItem("connectx_user", JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("connectx_token");
    localStorage.removeItem("connectx_user");
    setUser(null);
  }

  if (checking) return <div className="screen-center"><div className="loader" />Checking session…</div>;
  return user ? <Chat user={user} onLogout={logout} /> : <Auth onAuth={handleAuth} />;
}
