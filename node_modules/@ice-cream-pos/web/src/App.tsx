import { useEffect, useState } from "react";
import type { Product, ScreenName } from "@ice-cream-pos/shared-types";

const products: Product[] = [
  { id: "1", name: "Classic Cone", flavour: "Vanilla", priceMinor: 8000, icon: "🍦" },
  { id: "2", name: "Chocolate Cup", flavour: "Chocolate", priceMinor: 9500, icon: "🍫" },
  { id: "3", name: "Berry Sundae", flavour: "Strawberry", priceMinor: 12000, icon: "🍓" },
  { id: "4", name: "Mint Scoop", flavour: "Mint", priceMinor: 8500, icon: "🌿" },
];

const money = (minor: number) => `₹${(minor / 100).toFixed(2)}`;

interface CartLine {
  product: Product;
  quantity: number;
}

interface ReportData {
  reportDate: string;
  dailyMinor: number;
  dailyBills: number;
  monthlyMinor: number;
  branches: { name: string; total_minor: number }[];
  recent: { bill_number: string; total_minor: number; payment_method: string }[];
  topProducts: { product_name: string; quantity: number }[];
}

interface WebEmployee {
  id: number;
  employeeId: string;
  name: string;
  role: "Admin" | "Manager" | "Cashier";
  branch: string;
  active: boolean;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenName>("login");
  const [signedIn, setSignedIn] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [notice, setNotice] = useState("");
  const [report, setReport] = useState<ReportData | null>(null);
  const [employees, setEmployees] = useState<WebEmployee[]>([]);
  const [loginEmployeeId, setLoginEmployeeId] = useState("EMP-102");
  const [loginPassword, setLoginPassword] = useState("password");
  const [loginError, setLoginError] = useState("");
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [resetEmployee, setResetEmployee] = useState<WebEmployee | null>(null);
  const [showSelfPasswordReset, setShowSelfPasswordReset] = useState(false);
  const [employeeNotice, setEmployeeNotice] = useState("");

  const loadEmployees = () => {
    fetch("/api/employees")
      .then((response) => response.json())
      .then((data: WebEmployee[]) => setEmployees(data))
      .catch(() => setEmployees([]));
  };

  useEffect(() => {
    fetch("/reports.json")
      .then((response) => {
        if (!response.ok) throw new Error(`Report request failed: ${response.status}`);
        return response.json() as Promise<ReportData>;
      })
      .then(setReport)
      .catch(() => setReport(null));
    loadEmployees();
  }, []);

  const signIn = async () => {
    setLoginError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeId: loginEmployeeId, password: loginPassword }),
    });
    const data = await response.json();
    if (!response.ok) {
      setLoginError(data.error || "Login failed.");
      return;
    }
    setSignedIn(true);
    setScreen("billing");
  };

  if (!signedIn) {
    return (
      <main className="login-page">
        <section className="login-card">
          <div className="brand-mark">MG</div>
          <h1>My Green Basket</h1>
          <p>Ice Cream POS</p>
          <label>Employee ID<input value={loginEmployeeId} onChange={(event) => setLoginEmployeeId(event.target.value)} /></label>
          <label>Password<input type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} /></label>
          <label>Branch<select defaultValue="Central"><option>Central</option><option>Beach Road</option></select></label>
          {loginError && <p className="form-error">{loginError}</p>}
          <button className="primary" onClick={signIn}>Sign in</button>
          <button type="button" className="forgot-button" onClick={() => setShowSelfPasswordReset(true)}>Reset password</button>
          <small>Secure employee access</small>
          {showSelfPasswordReset && <SelfPasswordResetModal
            defaultEmployeeId={loginEmployeeId}
            onClose={() => setShowSelfPasswordReset(false)}
            onSaved={() => { setShowSelfPasswordReset(false); setLoginError("Password reset. Sign in with your new password."); }}
          />}
        </section>
      </main>
    );
  }

  const total = cart.reduce((sum, line) => sum + line.product.priceMinor * line.quantity, 0);
  const addToCart = (product: Product) => {
    setCart((lines) => {
      const existing = lines.find((line) => line.product.id === product.id);
      if (existing) {
        return lines.map((line) =>
          line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      return [...lines, { product, quantity: 1 }];
    });
  };
  const changeQuantity = (productId: string, delta: number) => {
    setCart((lines) =>
      lines
        .map((line) =>
          line.product.id === productId ? { ...line, quantity: line.quantity + delta } : line,
        )
        .filter((line) => line.quantity > 0),
    );
  };
  const nav: { id: ScreenName; label: string }[] = [
    { id: "billing", label: "Billing" },
    { id: "dashboard", label: "Dashboard" },
    { id: "employees", label: "Team" },
  ];

  return (
    <div className="app-shell">
      <aside>
        <div className="side-brand">MG</div>
        <nav>{nav.map((item) => <button key={item.id} className={screen === item.id ? "active" : ""} onClick={() => setScreen(item.id)}>{item.label}</button>)}</nav>
        <button className="signout" onClick={() => { setSignedIn(false); setScreen("login"); }}>Sign out</button>
      </aside>
      <main>
        {notice && <div className="notice">{notice}<button onClick={() => setNotice("")}>×</button></div>}
        {screen === "billing" && (
          <div className="billing-layout">
            <section className="catalog">
              <header><div><h1>New sale</h1><p>Central branch · Asha Kumar</p></div><input aria-label="Search products" placeholder="Search products" /></header>
              <div className="product-grid">{products.map((product) => (
                <button className="product" key={product.id} onClick={() => addToCart(product)}>
                  <span>{product.icon}</span><strong>{product.name}</strong><small>{product.flavour}</small><b>{money(product.priceMinor)}</b>
                </button>
              ))}</div>
            </section>
            <section className="cart">
              <h2>Bill</h2>
              {cart.length === 0 ? <p className="empty">Select products to begin</p> : cart.map((line) => (
                <div className="cart-row" key={line.product.id}>
                  <span>{line.product.icon}</span>
                  <div><strong>{line.product.name}</strong><small>{line.product.flavour}</small></div>
                  <div className="cart-quantity" aria-label={`Quantity for ${line.product.name}`}>
                    <button onClick={() => changeQuantity(line.product.id, -1)} aria-label="Decrease quantity">−</button>
                    <b>{line.quantity}</b>
                    <button onClick={() => changeQuantity(line.product.id, 1)} aria-label="Increase quantity">+</button>
                  </div>
                  <b>{money(line.product.priceMinor * line.quantity)}</b>
                </div>
              ))}
              <div className="totals"><p><span>Subtotal</span><b>{money(total)}</b></p><p><span>Tax</span><b>{money(Math.round(total * 0.05))}</b></p><p className="grand"><span>Total</span><b>{money(total + Math.round(total * 0.05))}</b></p></div>
              <button className="primary" disabled={!cart.length} onClick={() => { setNotice("Sale completed and queued for sync"); setCart([]); }}>Take payment</button>
            </section>
          </div>
        )}
        {screen === "dashboard" && (
          <section className="page">
            <h1>Central dashboard</h1>
            <p>{report ? `SQLite report · ${report.reportDate}` : "Report unavailable"}</p>
            <div className="stats">
              <article><small>Today's sales</small><strong>{report ? money(report.dailyMinor) : "—"}</strong><em>Posted sales</em></article>
              <article><small>Bills</small><strong>{report?.dailyBills ?? "—"}</strong><em>Today</em></article>
              <article><small>Monthly sales</small><strong>{report ? money(report.monthlyMinor) : "—"}</strong><em>Current month</em></article>
            </div>
            <div className="panels">
              <article>
                <h2>Branch performance</h2>
                {report?.branches.map((branch) => <p className="bar" key={branch.name}><span>{branch.name} {money(branch.total_minor)}</span><i /></p>)}
              </article>
              <article>
                <h2>Recent bills</h2>
                {report?.recent.map((sale) => <p key={sale.bill_number}>{sale.bill_number} · {money(sale.total_minor)} · {sale.payment_method}</p>)}
              </article>
            </div>
            <div className="panels">
              <article>
                <h2>Top products</h2>
                {report?.topProducts.map((product) => <p key={product.product_name}><span>{product.product_name}</span><b> Qty {product.quantity}</b></p>)}
              </article>
            </div>
          </section>
        )}
        {screen === "employees" && (
          <section className="page">
            <div className="page-heading"><div><h1>Employees & roles</h1><p>Manage access by branch and role</p></div><button className="primary" onClick={() => setShowAddEmployee(true)}>Add employee</button></div>
            {employeeNotice && <div className="employee-notice">{employeeNotice}</div>}
            <div className="table employee-table">
              <div className="table-head"><b>Employee</b><b>Role</b><b>Branch</b><b>Status</b><b>Action</b></div>
              {employees.map((employee) => (
                <div className="table-row employee-row" key={employee.id}>
                  <span>{employee.name}<small>{employee.employeeId}</small></span>
                  <span>{employee.role}</span>
                  <span>{employee.branch}</span>
                  <span className={employee.active ? "status active" : "status"}>{employee.active ? "Active" : "Inactive"}</span>
                  <button className="text-button" onClick={() => setResetEmployee(employee)}>Reset password</button>
                </div>
              ))}
            </div>
            {showAddEmployee && <AddEmployeeModal
              onClose={() => setShowAddEmployee(false)}
              onSaved={(message) => { setShowAddEmployee(false); setEmployeeNotice(message); loadEmployees(); }}
            />}
            {resetEmployee && <ResetPasswordModal
              employee={resetEmployee}
              onClose={() => setResetEmployee(null)}
              onSaved={(message) => { setResetEmployee(null); setEmployeeNotice(message); }}
            />}
          </section>
        )}
      </main>
    </div>
  );
}

function AddEmployeeModal({ onClose, onSaved }: { onClose: () => void; onSaved: (message: string) => void }) {
  const [employeeId, setEmployeeId] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"Admin" | "Manager" | "Cashier">("Cashier");
  const [branch, setBranch] = useState("Central");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    const response = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeId, name, role, branch, password }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Unable to add employee."); return; }
    onSaved(`${name} was added and can log in.`);
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="modal" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}>
        <h2>Add employee</h2>
        <label>Employee ID<input value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} required /></label>
        <label>Name<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
        <div className="form-grid">
          <label>Role<select value={role} onChange={(event) => setRole(event.target.value as typeof role)}><option>Cashier</option><option>Manager</option><option>Admin</option></select></label>
          <label>Branch<select value={branch} onChange={(event) => setBranch(event.target.value)}><option>Central</option><option>Beach Road</option><option>Mall</option></select></label>
        </div>
        <label>Initial password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions"><button type="button" onClick={onClose}>Cancel</button><button className="primary" type="submit">Add employee</button></div>
      </form>
    </div>
  );
}

function ResetPasswordModal({ employee, onClose, onSaved }: { employee: WebEmployee; onClose: () => void; onSaved: (message: string) => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const response = await fetch(`/api/employees/${employee.id}/password`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Unable to reset password."); return; }
    onSaved(`Password reset for ${employee.name}.`);
  };
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="modal" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}>
        <h2>Reset password</h2><p>{employee.name} ({employee.employeeId})</p>
        <label>New password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions"><button type="button" onClick={onClose}>Cancel</button><button className="primary" type="submit">Reset password</button></div>
      </form>
    </div>
  );
}

function SelfPasswordResetModal({ defaultEmployeeId, onClose, onSaved }: { defaultEmployeeId: string; onClose: () => void; onSaved: () => void }) {
  const [employeeId, setEmployeeId] = useState(defaultEmployeeId);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeId, currentPassword, newPassword }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Unable to reset password."); return; }
    onSaved();
  };
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="modal" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}>
        <h2>Reset your password</h2>
        <label>Employee ID<input value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} required /></label>
        <label>Current password<input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
        <label>New password<input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions"><button type="button" onClick={onClose}>Cancel</button><button className="primary" type="submit">Reset password</button></div>
      </form>
    </div>
  );
}
