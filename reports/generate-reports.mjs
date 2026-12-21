import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const sqliteDirectory = process.env.SQLITE_TOOLS_DIR || "H:\\Balan\\Software\\sqlite-tools-win-x64-3550000";
const database = process.env.SQLITE_DB || resolve(sqliteDirectory, "mygreanbasket.db");
const sqlite = resolve(sqliteDirectory, "sqlite3.exe");
const output = resolve(root, "apps", "web", "public", "reports.json");

const query = (sql) => {
  const outputText = execFileSync(sqlite, ["-json", database, sql], {
    encoding: "utf8",
    windowsHide: true,
  }).trim();
  return outputText ? JSON.parse(outputText) : [];
};

const reportDateRows = query("SELECT MAX(sale_date) AS report_date FROM sales;");
const reportDate = reportDateRows[0]?.report_date;
if (!reportDate) throw new Error("The SQLite database has no sales to report.");

const daily = query(`
  SELECT COALESCE(SUM(total_minor), 0) AS total_minor,
         COUNT(*) AS bill_count
  FROM sales
  WHERE sale_date = '${reportDate}' AND status = 'posted';
`);
const monthly = query(`
  SELECT COALESCE(SUM(total_minor), 0) AS total_minor
  FROM sales
  WHERE substr(sale_date, 1, 7) = substr('${reportDate}', 1, 7) AND status = 'posted';
`);
const branches = query(`
  SELECT b.name,
         COALESCE(SUM(s.total_minor), 0) AS total_minor
  FROM branches b
  LEFT JOIN sales s ON s.branch_id = b.id
    AND s.sale_date = '${reportDate}' AND s.status = 'posted'
  GROUP BY b.id, b.name
  ORDER BY total_minor DESC;
`);
const recent = query(`
  SELECT s.bill_number AS bill_number,
         s.total_minor AS total_minor,
         s.payment_method AS payment_method
  FROM sales s
  WHERE s.status = 'posted'
  ORDER BY s.sale_date DESC, s.id DESC
  LIMIT 5;
`);
const topProducts = query(`
  SELECT product_name,
         SUM(quantity) AS quantity
  FROM sale_lines
  GROUP BY product_name
  ORDER BY quantity DESC
  LIMIT 5;
`);

const report = {
  reportDate,
  dailyMinor: daily[0]?.total_minor ?? 0,
  dailyBills: daily[0]?.bill_count ?? 0,
  monthlyMinor: monthly[0]?.total_minor ?? 0,
  branches,
  recent,
  topProducts,
};

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
console.log(`Generated ${output} from ${database}`);
