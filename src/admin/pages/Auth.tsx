import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Check, Circle, ShieldCheck } from "lucide-react";
import { api, friendly, ApiError } from "../api";
import { useAuth } from "../auth";
import { Button, Field, inputCls } from "../ui";

function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex w-fit items-center gap-3 ${light ? "rounded-lg bg-white px-3.5 py-2.5" : ""}`}>
      <img src="/brand/lockup.webp" width="900" height="251" alt="Century Properties" className="h-10 w-auto" />
    </span>
  );
}

function PasswordInput({ value, onChange, autoComplete, id }: { value: string; onChange: (v: string) => void; autoComplete: string; id?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} className={`${inputCls} pr-12`} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-ink">
        {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
      </button>
    </div>
  );
}

function Shell({ children, heading, sub }: { children: React.ReactNode; heading: string; sub: string }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-teal lg:block">
        <img src="/images/azn-hero-1200.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-t from-teal-dark via-teal-dark/55 to-teal-dark/30" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Brand light />
          <div className="max-w-md">
            <p className="font-display text-[40px] leading-[1.1]">Your websites and every new inquiry, in one place.</p>
            <p className="mt-4 text-[17px] text-white/85">Update your pages, reply to new inquiries and keep track of how each one is going.</p>
          </div>
        </div>
      </aside>
      <main className="flex items-center justify-center bg-ground px-5 py-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 lg:hidden"><Brand /></div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">{heading}</h1>
          <p className="mt-2 text-[15.5px] text-muted">{sub}</p>
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}

export function Login() {
  const { refresh } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) { setError("Please enter your username and password."); return; }
    setBusy(true); setError(null);
    try { await api("/login", { method: "POST", body: { username: username.trim(), password } }); await refresh(); }
    catch (err) { setError(friendly(err)); setBusy(false); }
  }
  return (
    <Shell heading="Welcome back" sub="Sign in to manage your websites and inquiries.">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Username"><input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} className={inputCls} /></Field>
        <Field label="Password"><PasswordInput value={password} onChange={setPassword} autoComplete="current-password" /></Field>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-[14px] font-medium text-red-800 ring-1 ring-inset ring-red-200">{error}</p>}
        <Button type="submit" busy={busy} className="h-12 w-full text-[15px]">Sign in</Button>
      </form>
      <p className="mt-8 flex items-center gap-2 text-[13px] text-muted"><ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" />Your connection is private and secure.</p>
    </Shell>
  );
}

function Rule({ ok, text }: { ok: boolean; text: string }) {
  return <li className={`flex items-center gap-2 text-[13.5px] ${ok ? "text-emerald-700" : "text-muted"}`}>{ok ? <Check className="h-4 w-4" aria-hidden="true" /> : <Circle className="h-4 w-4 opacity-50" aria-hidden="true" />}{text}</li>;
}

export function PasswordForm({ forced, onDone, onCancel }: { forced?: boolean; onDone: () => void; onCancel?: () => void }) {
  const { me } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const username = me?.admin.username ?? "";
  const long = next.length >= 10, mix = /[A-Za-z]/.test(next) && /[0-9]/.test(next), same = next.length > 0 && next === again;
  const noName = !username || !next.toLowerCase().includes(username.toLowerCase());
  const fresh = next.length === 0 || next.trim() !== current.trim();
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!current) { setError(forced ? "Please enter the temporary password you were given." : "Please enter your current password."); return; }
    if (!noName) { setError(`Your new password can't contain your username (${username}). Please choose a different one.`); return; }
    if (!fresh) { setError("Please choose a password that is different from the current one."); return; }
    if (!(long && mix && same)) { setError("Please meet each of the points below."); return; }
    setBusy(true); setError(null);
    try { await api("/password", { method: "POST", body: { current, next } }); onDone(); }
    catch (err) {
      if (forced && err instanceof ApiError && err.code === "wrong_current_password") setError("That temporary password isn't right. Please type it exactly as it was given to you.");
      else setError(friendly(err));
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <input type="text" name="username" value={me?.admin.username ?? ""} autoComplete="username" readOnly hidden />
      <Field label={forced ? "Temporary password" : "Current password"}><PasswordInput value={current} onChange={setCurrent} autoComplete="current-password" /></Field>
      <Field label="New password"><PasswordInput value={next} onChange={setNext} autoComplete="new-password" /></Field>
      <Field label="Type the new password again"><PasswordInput value={again} onChange={setAgain} autoComplete="new-password" /></Field>
      <ul className="space-y-1.5 rounded-lg bg-white px-4 py-3 ring-1 ring-inset ring-line">
        <Rule ok={long} text="At least 10 characters" />
        <Rule ok={mix} text="Letters and at least one number" />
        <Rule ok={same} text="Both passwords match" />
        {username && <Rule ok={noName} text={`Doesn't contain your username (${username})`} />}
        <Rule ok={fresh} text="Different from the current password" />
      </ul>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-[14px] font-medium text-red-800 ring-1 ring-inset ring-red-200">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" busy={busy} className="h-12 flex-1 text-[15px]">{forced ? "Save and continue" : "Save password"}</Button>
        {onCancel && <Button type="button" variant="secondary" className="h-12" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

export function FirstPassword() {
  const { me, refresh, signOut } = useAuth();
  return (
    <Shell heading={`Welcome, ${me?.admin.displayName.split(" ")[0] ?? ""}`} sub="Before you start, please choose a password of your own. Only you will know it.">
      <PasswordForm forced onDone={() => void refresh()} />
      <button onClick={() => void signOut()} className="mt-6 text-[14px] font-medium text-muted underline underline-offset-4 hover:text-ink">Sign out</button>
    </Shell>
  );
}
