import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth";
import { ToastProvider, Spinner } from "./ui";
import { Login, FirstPassword } from "./pages/Auth";
import { Layout } from "./pages/Layout";
import { Overview } from "./pages/Overview";
import { Content } from "./pages/Content";
import { Photos } from "./pages/Photos";
import { Gallery } from "./pages/Gallery";
import { Contacts } from "./pages/Contacts";
import { Publish } from "./pages/Publish";
import { Leads } from "./pages/Leads";
import { Team } from "./pages/Team";
import { Activity } from "./pages/Activity";
import { Account } from "./pages/Account";

function Gate() {
  const { me, loading } = useAuth();
  if (loading) return <div className="min-h-svh bg-ground"><Spinner /></div>;
  if (!me) return <Login />;
  if (me.admin.mustChangePassword) return <FirstPassword />;
  const owner = me.admin.role === "owner";
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="leads" element={<Leads />} />
        <Route path="text" element={<Content />} />
        <Route path="photos" element={<Photos />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="contact" element={<Contacts />} />
        <Route path="publish" element={<Publish />} />
        {owner && <Route path="team" element={<Team />} />}
        {owner && <Route path="activity" element={<Activity />} />}
        {owner && <Route path="account" element={<Account />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return <ToastProvider><AuthProvider><Gate /></AuthProvider></ToastProvider>;
}
