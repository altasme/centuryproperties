import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, PenLine, ImageIcon, Images, Phone, Rocket, UserCog, History, CreditCard, Menu, X, LogOut, KeyRound, ChevronUp } from "lucide-react";
import { api } from "../api";
import { useAuth, can } from "../auth";
import { Avatar, Modal, useToast } from "../ui";
import { PasswordForm } from "./Auth";

export function Layout() {
  const { me, signOut } = useAuth();
  const { pathname } = useLocation();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pw, setPw] = useState(false);
  const [fresh, setFresh] = useState(0);
  const [drafts, setDrafts] = useState(0);
  useEffect(() => { setOpen(false); setMenu(false); }, [pathname]);
  useEffect(() => {
    if (!me || (!can(me, "leads.view") && !can(me, "content.edit"))) return;
    let live = true;
    const load = () => api<{ fresh: number; drafts?: Record<string, number> }>("/summary").then((s) => { if (!live) return; setFresh(s.fresh); setDrafts(Object.values(s.drafts ?? {}).reduce((a, b) => a + b, 0)); }).catch(() => {});
    void load(); const t = window.setInterval(load, 60_000);
    window.addEventListener("cp-leads-changed", load);
    return () => { live = false; window.clearInterval(t); window.removeEventListener("cp-leads-changed", load); };
  }, [me, pathname]);
  if (!me) return null;
  const owner = me.admin.role === "owner";
  const site = me.sites[0];
  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14.5px] font-medium transition ${isActive ? "bg-white/12 text-white" : "text-white/72 hover:bg-white/8 hover:text-white"}`;

  const nav = (
    <nav aria-label="Main" className="flex-1 space-y-1 px-3 py-4">
      <NavLink to="/" end className={link}><LayoutDashboard className="h-[18px] w-[18px]" aria-hidden="true" />Overview</NavLink>
      {can(me, "leads.view") && (
        <NavLink to="/leads" className={link}>
          <Users className="h-[18px] w-[18px]" aria-hidden="true" />Leads
          {fresh > 0 && <span className="ml-auto rounded-full bg-leaf px-2 py-0.5 text-[12px] font-bold text-teal-dark">{fresh}</span>}
        </NavLink>
      )}
      {(can(me, "content.edit") || can(me, "media.manage") || can(me, "contacts.edit")) && <p className="px-3 pb-1 pt-5 text-[12px] font-semibold text-white/45">Website</p>}
      {can(me, "content.edit") && <NavLink to="/text" className={link}><PenLine className="h-[18px] w-[18px]" aria-hidden="true" />Website text</NavLink>}
      {can(me, "media.manage") && <NavLink to="/photos" className={link}><ImageIcon className="h-[18px] w-[18px]" aria-hidden="true" />Photos</NavLink>}
      {can(me, "media.manage") && <NavLink to="/gallery" className={link}><Images className="h-[18px] w-[18px]" aria-hidden="true" />Gallery</NavLink>}
      {can(me, "contacts.edit") && <NavLink to="/contact" className={link}><Phone className="h-[18px] w-[18px]" aria-hidden="true" />Contact details</NavLink>}
      {can(me, "content.edit") && (
        <NavLink to="/publish" className={link}>
          <Rocket className="h-[18px] w-[18px]" aria-hidden="true" />Publish
          {drafts > 0 && <span className="ml-auto rounded-full bg-leaf px-2 py-0.5 text-[12px] font-bold text-teal-dark">{drafts}</span>}
        </NavLink>
      )}
      {owner && <>
        <p className="px-3 pb-1 pt-5 text-[12px] font-semibold text-white/45">Manage</p>
        <NavLink to="/team" className={link}><UserCog className="h-[18px] w-[18px]" aria-hidden="true" />Team</NavLink>
        <NavLink to="/activity" className={link}><History className="h-[18px] w-[18px]" aria-hidden="true" />Activity</NavLink>
        <NavLink to="/account" className={link}><CreditCard className="h-[18px] w-[18px]" aria-hidden="true" />Account</NavLink>
      </>}
    </nav>
  );

  const account = (
    <div className="relative border-t border-white/10 p-3">
      {menu && (
        <div className="absolute inset-x-3 bottom-[calc(100%-4px)] z-10 rounded-xl bg-white p-1.5 text-ink shadow-xl ring-1 ring-black/5">
          <button onClick={() => { setPw(true); setMenu(false); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[14px] font-medium hover:bg-ground"><KeyRound className="h-4 w-4" aria-hidden="true" />Change password</button>
          <button onClick={() => void signOut()} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[14px] font-medium hover:bg-ground"><LogOut className="h-4 w-4" aria-hidden="true" />Sign out</button>
        </div>
      )}
      <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-white/8">
        <Avatar name={me.admin.displayName} size={38} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold text-white">{me.admin.displayName}</span>
          <span className="block truncate text-[12.5px] text-white/60">{owner ? "Main admin" : site?.host ?? "Site admin"}</span>
        </span>
        <ChevronUp className={`h-4 w-4 text-white/60 transition ${menu ? "" : "rotate-180"}`} aria-hidden="true" />
      </button>
    </div>
  );

  const sidebar = (
    <div className="flex h-full flex-col bg-teal-dark">
      <div className="flex items-center justify-between px-5 pb-2 pt-6">
        <span className="rounded-lg bg-white px-3 py-2"><img src="/brand/lockup.webp" width="900" height="251" alt="Century Properties" className="h-8 w-auto" /></span>
      </div>
      <p className="px-5 pt-2 text-[12.5px] text-white/55">Admin</p>
      {nav}
      {account}
    </div>
  );

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[264px_1fr]">
      <div className="sticky top-0 hidden h-svh lg:block">{sidebar}</div>
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-teal-dark px-4 lg:hidden">
        <span className="rounded-md bg-white px-2.5 py-1.5"><img src="/brand/lockup.webp" width="900" height="251" alt="Century Properties" className="h-6 w-auto" /></span>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-2 text-white hover:bg-white/10"><Menu className="h-6 w-6" /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="presentation">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 w-[280px] animate-[adm-slide_.2s_ease-out]">
            {sidebar}
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 rounded-lg p-2 text-white/80 hover:bg-white/10"><X className="h-5 w-5" /></button>
          </div>
        </div>
      )}
      <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-9"><div className="mx-auto max-w-[1180px]"><Outlet /></div></main>
      {pw && (
        <Modal title="Change your password" onClose={() => setPw(false)}>
          <PasswordForm onDone={() => { setPw(false); toast("Your password has been changed."); }} onCancel={() => setPw(false)} />
        </Modal>
      )}
    </div>
  );
}
