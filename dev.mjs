// Foreground development runner for this workstation, after database setup.
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
const pg =
  "backend/node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe";
if (
  process.platform === "win32" &&
  existsSync(pg) &&
  existsSync("storage/pgdata/PG_VERSION")
) {
  const args = ["-D", "storage/pgdata"];
  if (spawnSync(pg, [...args, "status"]).status !== 0) {
    const r = spawnSync(
      pg,
      [
        ...args,
        "-o",
        "-p 55432 -h 127.0.0.1",
        "-l",
        "storage/postgres.log",
        "start",
      ],
      { stdio: "inherit" },
    );
    if (r.status !== 0) process.exit(1);
  }
}
const children = [];
function run(cwd, cmd, args) {
  const child = spawn(cmd, args, { cwd, stdio: "inherit" });
  children.push(child);
  child.on("exit", (code) => {
    if (code) console.error(cwd, "exited with code", code);
  });
}
const python =
  process.platform === "win32"
    ? ".venv/Scripts/python.exe"
    : ".venv/bin/python";
if (existsSync("ml-service/" + python))
  run("ml-service", python, ["-m", "uvicorn", "main:app", "--port", "8000"]);
run("backend", process.execPath, ["server.js"]);
run("frontend", process.execPath, [
  "node_modules/vite/bin/vite.js",
  "--host",
  "127.0.0.1",
  "--strictPort",
]);
process.on("SIGINT", () => children.forEach((c) => c.kill()));
