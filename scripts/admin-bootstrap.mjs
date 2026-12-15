// Creates the main admin account once. The password is read from the ADMIN_PASSWORD environment variable and is
// never written to a file. The account must choose its own password at first sign-in.
//   ADMIN_PASSWORD='...' node scripts/admin-bootstrap.mjs [--remote|--local] [--username admin] [--name "Main Admin"]
import { pbkdf2Sync, randomBytes, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const persist = flag("persist-to", null);
const target = args.includes("--local") ? ["--local", ...(persist ? ["--persist-to", persist] : [])] : ["--remote"];
const username = flag("username", "admin").toLowerCase();
const name = flag("name", "Admin");
const password = process.env.ADMIN_PASSWORD;
if (!password || password.length < 8) { console.error("Set ADMIN_PASSWORD (8 or more characters)."); process.exit(1); }
if (!/^[a-z0-9._-]{3,32}$/.test(username)) { console.error("Bad username."); process.exit(1); }

const wrangler = (sql) => execFileSync("npx", ["wrangler", "d1", "execute", "century-sales", ...target, "--json", "--command", sql], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
const existing = JSON.parse(wrangler("SELECT COUNT(*) AS n FROM admins WHERE role = 'owner'"))[0].results[0].n;
if (existing > 0) { console.log("A main admin already exists. Nothing changed."); process.exit(0); }

const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, 100_000, 32, "sha256");
const stored = `pbkdf2$100000$${salt.toString("base64")}$${hash.toString("base64")}`;
wrangler(`INSERT INTO admins (id, username, display_name, password_hash, must_change_password, role, site_id, permissions) VALUES ('${randomUUID()}', '${username}', '${name.replace(/'/g, "''")}', '${stored}', 1, 'owner', NULL, '[]')`);
console.log(`Main admin "${username}" created. They must choose a new password at first sign-in.`);
