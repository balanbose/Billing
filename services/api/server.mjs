import http from "node:http";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import { resolve } from "node:path";

const port = Number(process.env.API_PORT || 3001);
const sqliteDirectory = process.env.SQLITE_TOOLS_DIR || "H:\\Balan\\Software\\sqlite-tools-win-x64-3550000";
const database = process.env.SQLITE_DB || resolve(sqliteDirectory, "mygreanbasket.db");
const sqlite = resolve(sqliteDirectory, "sqlite3.exe");

const sqlText = (value) => `'${String(value).replaceAll("'", "''")}'`;
const exec = (sql) => execFileSync(sqlite, [database, sql], { encoding: "utf8", windowsHide: true });
const query = (sql) => {
  const text = execFileSync(sqlite, ["-json", database, sql], { encoding: "utf8", windowsHide: true }).trim();
  return text ? JSON.parse(text) : [];
};
const hashPassword = (password, salt = crypto.randomBytes(16).toString("hex")) => {
  const passwordHash = crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");
  return { salt, passwordHash };
};
const verifyPassword = (password, salt, expected) =>
  crypto.timingSafeEqual(
    Buffer.from(crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex")),
    Buffer.from(expected),
  );

exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY,
    employee_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Admin', 'Manager', 'Cashier')),
    branch TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL
  );
`);

const employeeCount = query("SELECT COUNT(*) AS count FROM employees;")[0]?.count ?? 0;
if (Number(employeeCount) === 0) {
  const seeds = [
    ["EMP-102", "Asha Kumar", "Cashier", "Central", "password"],
    ["EMP-101", "Ravi Menon", "Manager", "Central", "password"],
    ["EMP-103", "Leena Paul", "Cashier", "Beach Road", "password"],
  ];
  for (const [employeeId, name, role, branch, password] of seeds) {
    const { salt, passwordHash } = hashPassword(password);
    exec(`INSERT INTO employees (employee_id,name,role,branch,active,password_salt,password_hash)
      VALUES (${sqlText(employeeId)},${sqlText(name)},${sqlText(role)},${sqlText(branch)},1,
      ${sqlText(salt)},${sqlText(passwordHash)});`);
  }
}

const readJson = async (request) => {
  let body = "";
  for await (const chunk of request) body += chunk;
  return body ? JSON.parse(body) : {};
};
const send = (response, status, value) => {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(value));
};

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url || "/", "http://localhost");
  try {
    if (request.method === "GET" && url.pathname === "/api/employees") {
      send(response, 200, query(`
        SELECT id, employee_id AS employeeId, name, role, branch, active
        FROM employees ORDER BY name;
      `).map((employee) => ({ ...employee, active: Boolean(employee.active) })));
      return;
    }
    if (request.method === "POST" && url.pathname === "/api/employees") {
      const body = await readJson(request);
      const { employeeId, name, role, branch, password } = body;
      if (!employeeId || !name || !role || !branch || !password) {
        send(response, 400, { error: "Employee ID, name, role, branch, and password are required." });
        return;
      }
      if (!["Admin", "Manager", "Cashier"].includes(role)) {
        send(response, 400, { error: "Invalid role." });
        return;
      }
      if (query(`SELECT id FROM employees WHERE employee_id=${sqlText(employeeId)};`).length) {
        send(response, 409, { error: "Employee ID already exists." });
        return;
      }
      const { salt, passwordHash } = hashPassword(password);
      exec(`INSERT INTO employees (employee_id,name,role,branch,active,password_salt,password_hash)
        VALUES (${sqlText(employeeId)},${sqlText(name)},${sqlText(role)},${sqlText(branch)},1,
        ${sqlText(salt)},${sqlText(passwordHash)});`);
      send(response, 201, { ok: true });
      return;
    }
    const passwordMatch = url.pathname.match(/^\/api\/employees\/(\d+)\/password$/);
    if (request.method === "PUT" && passwordMatch) {
      const body = await readJson(request);
      if (!body.password || String(body.password).length < 6) {
        send(response, 400, { error: "Password must be at least 6 characters." });
        return;
      }
      const { salt, passwordHash } = hashPassword(String(body.password));
      exec(`UPDATE employees SET password_salt=${sqlText(salt)},password_hash=${sqlText(passwordHash)}
        WHERE id=${Number(passwordMatch[1])};`);
      send(response, 200, { ok: true });
      return;
    }
    if (request.method === "POST" && url.pathname === "/api/auth/login") {
      const body = await readJson(request);
      const employees = query(`
        SELECT id, employee_id AS employeeId, name, role, branch, active, password_salt, password_hash
        FROM employees WHERE employee_id=${sqlText(body.employeeId || "")};
      `);
      const employee = employees[0];
      if (!employee || !Boolean(employee.active) ||
          !verifyPassword(String(body.password || ""), employee.password_salt, employee.password_hash)) {
        send(response, 401, { error: "Invalid employee ID or password." });
        return;
      }
      send(response, 200, {
        employee: {
          id: employee.id,
          employeeId: employee.employeeId,
          name: employee.name,
          role: employee.role,
          branch: employee.branch,
        },
      });
      return;
    }
    if (request.method === "POST" && url.pathname === "/api/auth/reset-password") {
      const body = await readJson(request);
      const employees = query(`
        SELECT id, employee_id AS employeeId, password_salt, password_hash
        FROM employees WHERE employee_id=${sqlText(body.employeeId || "")};
      `);
      const employee = employees[0];
      if (!employee ||
          !verifyPassword(String(body.currentPassword || ""), employee.password_salt, employee.password_hash)) {
        send(response, 401, { error: "Invalid employee ID or current password." });
        return;
      }
      if (!body.newPassword || String(body.newPassword).length < 6) {
        send(response, 400, { error: "New password must be at least 6 characters." });
        return;
      }
      const { salt, passwordHash } = hashPassword(String(body.newPassword));
      exec(`UPDATE employees SET password_salt=${sqlText(salt)},password_hash=${sqlText(passwordHash)}
        WHERE id=${Number(employee.id)};`);
      send(response, 200, { ok: true });
      return;
    }
    send(response, 404, { error: "Not found." });
  } catch (error) {
    send(response, 500, { error: error instanceof Error ? error.message : "Server error." });
  }
});

server.listen(port, "0.0.0.0", () => console.log(`POS API listening on http://localhost:${port}`));
