import { useAuth } from "../auth/AuthContext";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  return <main className="dashboard-shell"><nav><strong>FinSight AI</strong><button className="secondary-button" onClick={logout}>Sign out</button></nav><section className="dashboard-welcome"><p className="eyebrow">DAY 1 COMPLETE</p><h1>Welcome, {user.name}.</h1><p>Your account is secured. Next we will build accounts, categories, and transactions.</p></section></main>;
}
