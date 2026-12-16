import { team } from "../lib/inquiry/team";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError, type MeResponse } from "./api";

interface AuthState { me: MeResponse | null; loading: boolean; refresh: () => Promise<void>; signOut: () => Promise<void> }
const Ctx = createContext<AuthState>({ me: null, loading: true, refresh: async () => {}, signOut: async () => {} });
export const useAuth = () => useContext(Ctx);
export const can = (me: MeResponse, key: string) => me.admin.role === "owner" || me.admin.permissions.includes(key);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try { setMe(await api<MeResponse>("/me")); }
    catch (e) { if (e instanceof ApiError && e.status === 401) setMe(null); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const signOut = useCallback(async () => { try { await api("/logout", { method: "POST", body: {} }); } finally { team.clear(); setMe(null); } }, []);
  return <Ctx.Provider value={{ me, loading, refresh, signOut }}>{children}</Ctx.Provider>;
}
