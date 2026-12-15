import { useEffect, useState } from "react";
import { UserPlus, Copy, Check, KeyRound, UserCog, ShieldCheck, Trash2 } from "lucide-react";
import { api, friendly, type Admin, type PermissionInfo } from "../api";
import { useAuth } from "../auth";
import { Avatar, Button, Card, EmptyState, Field, Modal, PageHeader, Pill, Spinner, inputCls, useToast } from "../ui";
import { ago, siteLabel } from "../format";

interface Member extends Admin { lastLoginAt: string | null; createdAt: string; locked: boolean }
const LEADS_ONLY = ["leads.view", "leads.edit", "leads.export"];

function Perms({ all, value, onChange, standard }: { all: PermissionInfo[]; value: string[]; onChange: (v: string[]) => void; standard: string[] }) {
  const groups = [...new Set(all.map((p) => p.group))];
  const toggle = (k: string) => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k]);
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px]">
        <span className="font-semibold text-muted">Quick set:</span>
        <button type="button" onClick={() => onChange(standard)} className="rounded-full bg-ground px-3 py-1 font-semibold text-ink hover:bg-line">Full access to their website</button>
        <button type="button" onClick={() => onChange(LEADS_ONLY)} className="rounded-full bg-ground px-3 py-1 font-semibold text-ink hover:bg-line">Leads only</button>
      </div>
      <div className="space-y-4">
        {groups.map((g) => (
          <fieldset key={g} className="rounded-xl border border-line p-4">
            <legend className="px-1.5 text-[13px] font-semibold text-muted">{g}</legend>
            <div className="space-y-2.5">
              {all.filter((p) => p.group === g).map((p) => (
                <label key={p.key} className="flex cursor-pointer items-start gap-3 text-[14.5px]">
                  <input type="checkbox" checked={value.includes(p.key)} onChange={() => toggle(p.key)} className="mt-1 h-4 w-4 rounded border-line accent-[var(--green)]" />
                  <span className="text-ink">{p.label}{!p.built && <span className="ml-2 rounded-full bg-ground px-2 py-0.5 text-[11.5px] font-semibold text-muted">Coming soon</span>}</span>
                </label>))}
            </div>
          </fieldset>))}
      </div>
    </div>
  );
}

function Secret({ title, name, password, onClose }: { title: string; name: string; password: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Modal title={title} onClose={onClose} footer={<Button onClick={onClose}>Done</Button>}>
      <p className="text-[15px] text-ink">Share this temporary password with <strong>{name}</strong>. They'll be asked to choose their own the first time they sign in.</p>
      <div className="mt-5 flex items-center gap-2 rounded-xl bg-ground p-2 pl-4">
        <code className="flex-1 select-all text-[20px] font-semibold tracking-wide text-teal">{password}</code>
        <Button variant="secondary" onClick={() => { void navigator.clipboard?.writeText(password); setCopied(true); window.setTimeout(() => setCopied(false), 2000); }}>
          {copied ? <Check className="h-4 w-4 text-brand" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}{copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <p className="mt-4 flex items-start gap-2 text-[13.5px] text-muted"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />For security, this is shown only once. If it's lost, you can reset the password at any time.</p>
    </Modal>
  );
}

export function Team() {
  const { me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState<Member[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [secret, setSecret] = useState<{ title: string; name: string; password: string } | null>(null);
  const load = () => api<{ users: Member[] }>("/users").then((r) => setUsers(r.users)).catch((e) => toast(friendly(e), "error"));
  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!me) return null;

  return (
    <>
      <PageHeader title="Team" subtitle="Add site admins and choose exactly what each of them can see and change."
        actions={<Button onClick={() => setAdding(true)}><UserPlus className="h-4 w-4" aria-hidden="true" />Add a site admin</Button>} />
      <Card>
        {!users && <Spinner />}
        {users && (
          <ul className="divide-y divide-line">
            {users.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <Avatar name={u.displayName} size={44} />
                <div className="min-w-0 flex-1 basis-56">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">{u.displayName}
                    {u.role === "owner" ? <Pill className="bg-teal text-white ring-teal">Main admin</Pill> : <Pill className="bg-ground text-ink ring-line">Site admin</Pill>}
                    {!u.isActive && <Pill className="bg-red-50 text-red-700 ring-red-200">Turned off</Pill>}
                    {u.locked && <Pill className="bg-amber-50 text-amber-800 ring-amber-200">Locked for a few minutes</Pill>}
                  </p>
                  <p className="text-[13.5px] text-muted">@{u.username}{u.email ? ` · ${u.email}` : ""}</p>
                </div>
                <div className="basis-48 text-[13.5px]">
                  <p className="text-muted">Website</p>
                  <p className="font-medium text-ink">{u.role === "owner" ? "Both websites" : u.siteId ? siteLabel(u.siteId, me.sites) : "None"}</p>
                </div>
                <div className="basis-36 text-[13.5px]">
                  <p className="text-muted">Last sign-in</p>
                  <p className="font-medium text-ink">{u.lastLoginAt ? ago(u.lastLoginAt) : u.mustChangePassword ? "Not yet" : "Never"}</p>
                </div>
                <Button variant="secondary" onClick={() => setEditing(u)}><UserCog className="h-4 w-4" aria-hidden="true" />Manage</Button>
              </li>))}
          </ul>
        )}
        {users && users.length === 1 && (
          <div className="border-t border-line"><EmptyState icon={<UserPlus className="h-6 w-6" />} title="Add your first site admin" body="Give someone their own sign-in for one website. They'll only see and change what you allow." action={<Button onClick={() => setAdding(true)}>Add a site admin</Button>} /></div>
        )}
      </Card>
      {adding && <AddDialog onClose={() => setAdding(false)} onCreated={(name, pw) => { setAdding(false); setSecret({ title: "Account created", name, password: pw }); void load(); }} />}
      {editing && <EditDialog member={editing} onClose={() => setEditing(null)} onSaved={(list) => { setUsers(list); setEditing(null); toast("Changes saved."); }}
        onReset={(name, pw) => { setEditing(null); setSecret({ title: "Password reset", name, password: pw }); void load(); }}
        onDeleted={(list, name) => { setUsers(list); setEditing(null); toast(`${name}'s account was deleted.`); }} />}
      {secret && <Secret {...secret} onClose={() => setSecret(null)} />}
    </>
  );
}

function AddDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (name: string, password: string) => void }) {
  const { me } = useAuth();
  const [name, setName] = useState(""); const [username, setUsername] = useState(""); const [email, setEmail] = useState("");
  const [siteId, setSiteId] = useState(""); const [perms, setPerms] = useState<string[]>(me?.defaultPermissions ?? []);
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  if (!me) return null;
  async function submit() {
    if (!name.trim() || !username.trim() || !siteId) { setError("Please fill in the name, username and website."); return; }
    setBusy(true); setError(null);
    try { const r = await api<{ tempPassword: string }>("/users", { method: "POST", body: { displayName: name, username, email, siteId, permissions: perms } }); onCreated(name.trim(), r.tempPassword); }
    catch (e) { setError(friendly(e)); setBusy(false); }
  }
  return (
    <Modal title="Add a site admin" onClose={onClose} width="max-w-xl"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button busy={busy} onClick={() => void submit()}>Create account</Button></>}>
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus /></Field>
          <Field label="Username" hint="They'll use this to sign in."><input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} autoCapitalize="none" spellCheck={false} className={inputCls} /></Field>
        </div>
        <Field label="Email (optional)"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></Field>
        <Field label="Which website will they manage?" hint="They will only see leads and content for this website.">
          <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className={inputCls}>
            <option value="">Choose a website</option>{me.sites.map((s) => <option key={s.id} value={s.id}>{s.host}</option>)}
          </select>
        </Field>
        <div><p className="mb-2 text-[13px] font-semibold text-ink">What can they do?</p><Perms all={me.permissions} value={perms} onChange={setPerms} standard={me.defaultPermissions} /></div>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-[14px] font-medium text-red-800 ring-1 ring-inset ring-red-200">{error}</p>}
      </div>
    </Modal>
  );
}

function EditDialog({ member, onClose, onSaved, onReset, onDeleted }: { member: Member; onClose: () => void; onSaved: (users: Member[]) => void; onReset: (name: string, pw: string) => void; onDeleted: (users: Member[], name: string) => void }) {
  const { me } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(member.displayName); const [email, setEmail] = useState(member.email ?? "");
  const [siteId, setSiteId] = useState(member.siteId ?? ""); const [perms, setPerms] = useState<string[]>(member.permissions);
  const [active, setActive] = useState(member.isActive);
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  if (!me) return null;
  const owner = member.role === "owner";
  async function save() {
    setBusy(true); setError(null);
    try {
      const body: Record<string, unknown> = { displayName: name, email };
      if (!owner) { body.siteId = siteId; body.permissions = perms; }
      if (active !== member.isActive) body.isActive = active;
      const r = await api<{ users: Member[] }>(`/users/${member.id}`, { method: "PATCH", body }); onSaved(r.users);
    } catch (e) { setError(friendly(e)); setBusy(false); }
  }
  async function reset() {
    setBusy(true);
    try { const r = await api<{ tempPassword: string }>(`/users/${member.id}/reset-password`, { method: "POST", body: {} }); onReset(member.displayName, r.tempPassword); }
    catch (e) { toast(friendly(e), "error"); setBusy(false); setConfirmReset(false); }
  }
  async function remove() {
    setBusy(true);
    try { const r = await api<{ users: Member[] }>(`/users/${member.id}`, { method: "DELETE" }); onDeleted(r.users, member.displayName); }
    catch (e) { toast(friendly(e), "error"); setBusy(false); setConfirmDelete(false); }
  }
  if (confirmDelete) return (
    <Modal title={`Delete ${member.displayName}'s account?`} onClose={() => setConfirmDelete(false)}
      footer={<><Button variant="secondary" onClick={() => setConfirmDelete(false)} disabled={busy}>Keep the account</Button><Button variant="danger" busy={busy} onClick={() => void remove()}><Trash2 className="h-4 w-4" aria-hidden="true" />Delete account</Button></>}>
      <div className="space-y-3 text-[15px] text-ink">
        <p>{member.displayName} will be signed out straight away and won't be able to sign in again. This can't be undone.</p>
        <p>Anything they changed or published on the website stays exactly as it is.</p>
        <p className="rounded-lg bg-ground px-4 py-3 text-[14px] text-muted">Not sure? You can turn the account off instead, and turn it back on whenever you like.</p>
      </div>
    </Modal>
  );
  if (confirmReset) return (
    <Modal title="Reset password?" onClose={() => setConfirmReset(false)} footer={<><Button variant="secondary" onClick={() => setConfirmReset(false)}>Cancel</Button><Button busy={busy} onClick={() => void reset()}>Reset password</Button></>}>
      <p className="text-[15px] text-ink">{member.displayName} will be signed out everywhere and given a new temporary password. They'll choose their own the next time they sign in.</p>
    </Modal>
  );
  return (
    <Modal title={member.displayName} onClose={onClose} width="max-w-xl"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button busy={busy} onClick={() => void save()}>Save changes</Button></>}>
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} /></Field>
          <Field label="Email"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></Field>
        </div>
        {owner ? (
          <p className="flex items-start gap-2.5 rounded-xl bg-ground p-4 text-[14px] text-ink"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />The main admin can see and change everything on both websites. This can't be limited.</p>
        ) : (
          <>
            <Field label="Website they manage"><select value={siteId} onChange={(e) => setSiteId(e.target.value)} className={inputCls}>{me.sites.map((s) => <option key={s.id} value={s.id}>{s.host}</option>)}</select></Field>
            <div><p className="mb-2 text-[13px] font-semibold text-ink">What can they do?</p><Perms all={me.permissions} value={perms} onChange={setPerms} standard={me.defaultPermissions} /></div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
              <div><p className="text-[14.5px] font-semibold text-ink">Account is {active ? "on" : "turned off"}</p><p className="text-[13px] text-muted">{active ? "They can sign in." : "They can't sign in until you turn it back on."}</p></div>
              <Button variant={active ? "danger" : "secondary"} onClick={() => setActive((a) => !a)}>{active ? "Turn off" : "Turn on"}</Button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
              <div><p className="text-[14.5px] font-semibold text-ink">Forgot their password?</p><p className="text-[13px] text-muted">Give them a new temporary one.</p></div>
              <Button variant="secondary" onClick={() => setConfirmReset(true)}><KeyRound className="h-4 w-4" aria-hidden="true" />Reset password</Button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/40 p-4">
              <div><p className="text-[14.5px] font-semibold text-ink">Delete this account</p><p className="text-[13px] text-muted">Removes their sign-in for good. Their past changes to the website stay.</p></div>
              <Button variant="danger" onClick={() => setConfirmDelete(true)}><Trash2 className="h-4 w-4" aria-hidden="true" />Delete account</Button>
            </div>
          </>
        )}
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-[14px] font-medium text-red-800 ring-1 ring-inset ring-red-200">{error}</p>}
      </div>
    </Modal>
  );
}
