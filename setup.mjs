import { randomBytes } from "node:crypto";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
const fresh = () => randomBytes(18).toString("hex");
const existing = existsSync("backend/.env")
  ? parseEnv(readFileSync("backend/.env", "utf8"))
  : {};
const password = existing.POSTGRES_PASSWORD || fresh(),
  demo = existing.DEMO_PASSWORD || fresh();
if (!existsSync(".env"))
  writeFileSync(
    ".env",
    "POSTGRES_PASSWORD=" + password + "\nDEMO_PASSWORD=" + demo + "\n",
    { flag: "wx", mode: 0o600 },
  );
if (!existsSync("backend/.env"))
  writeFileSync(
    "backend/.env",
    "DATABASE_URL=postgresql://kissan:" +
      password +
      "@127.0.0.1:55432/postgres\nDEMO_PASSWORD=" +
      demo +
      "\n",
    { flag: "wx", mode: 0o600 },
  );
console.log(
  "See .env for Compose and backend/.env for manual setup. Keep both private.",
);
