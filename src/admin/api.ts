// Talks to the admin service. Every call carries a marker header so the server can tell it comes from this screen.
export interface Admin {
  id: string; username: string; displayName: string; email: string | null;
  role: "owner" | "site_admin"; siteId: string | null; permissions: string[];
  mustChangePassword: boolean; isActive: boolean;
}
export interface Site { id: string; name: string; host: string }
export interface PermissionInfo { key: string; label: string; group: string; built: boolean }
export interface MeResponse { admin: Admin; sites: Site[]; permissions: PermissionInfo[]; defaultPermissions: string[]; statuses: string[] }

export class ApiError extends Error { constructor(public status: number, public code: string, public data: Record<string, unknown> = {}) { super(code); } }

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api/admin${path}`, {
    method: init.method ?? "GET",
    credentials: "same-origin",
    headers: { "x-requested-with": "cp-admin", ...(init.body !== undefined ? { "content-type": "application/json" } : {}) },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  let data: { error?: string } & Record<string, unknown> = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  if (!res.ok) throw new ApiError(res.status, data.error ?? "server", data);
  return data as T;
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: "That username or password isn't right. Please try again.",
  too_many_attempts: "Too many tries. Please wait a few minutes and try again.",
  wrong_current_password: "Your current password isn't right.",
  same_password: "Please choose a password you haven't used before.",
  weak_password: "Use at least 10 characters, with letters and at least one number.",
  password_has_username: "Your new password can't contain your username. Please choose a different one.",
  password_too_long: "That password is too long. Please keep it under 128 characters.",
  bad_username: "Usernames use 3 to 32 letters, numbers, dots, dashes or underscores.",
  name_required: "Please enter a name.",
  bad_email: "That email address doesn't look right.",
  bad_site: "Please choose a website.",
  username_taken: "That username is already taken.",
  cannot_delete_self: "You can't delete the account you are signed in with.",
  cannot_delete_owner: "The main admin account can't be deleted.",
  cannot_deactivate_self: "You can't turn off your own account.",
  cannot_deactivate_owner: "The main admin account can't be turned off.",
  nothing_to_change: "There's nothing to save yet.",
  forbidden: "You don't have access to that.",
  not_found: "We couldn't find that.",
  unauthenticated: "Please sign in to continue.",
  invalid_contacts: "Some of the contact details need a change before they can be saved. Look for the notes in red.",
  alt_required: "Please describe the photo in a few words. It helps people who can't see it.",
  bad_image: "We couldn't use that photo. Please try a JPG, PNG or WebP file.",
  image_too_big: "That photo is too large. Please try a smaller one.",
  nothing_to_publish: "There's nothing waiting to be published.",
  unpublished_changes: "Please publish or discard your waiting changes first.",
  bad_request: "That didn't work. Please try again.",
  invalid_text: "Some of the text needs a change before it can be saved. Look for the notes in red.",
  too_large: "That is too much to save at once. Please save a few pages at a time.",
};
export const friendly = (e: unknown): string =>
  e instanceof ApiError ? (MESSAGES[e.code] ?? "Something went wrong. Please try again.") : "We couldn't reach the server. Please check your connection and try again.";
