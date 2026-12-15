// Small helpers shared by the admin API files.
import { can, type Admin, type PermissionKey } from "./adminAuth";

export class HttpError extends Error { constructor(public status: number, public code: string) { super(code); } }
export const fail = (status: number, code: string) => new HttpError(status, code);

export function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex", ...extra },
  });
}

export async function body<T>(req: Request): Promise<T> {
  const text = await req.text();
  if (text.length > 64_000) throw fail(413, "too_large");
  try { return JSON.parse(text || "{}") as T; } catch { throw fail(400, "bad_json"); }
}

export function need(a: Admin, p: PermissionKey) { if (!can(a, p)) throw fail(403, "forbidden"); }
