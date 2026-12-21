import { useEffect, useState } from "react";
import type { Employee, Product, ScreenName } from "@ice-cream-pos/shared-types";

const products: Product[] = [
  { id: "1", name: "Classic Cone", flavour: "Vanilla", priceMinor: 8000, icon: "🍦" },
  { id: "2", name: "Chocolate Cup", flavour: "Chocolate", priceMinor: 9500, icon: "🍫" },
  { id: "3", name: "Berry Sundae", flavour: "Strawberry", priceMinor: 12000, icon: "🍓" },
  { id: "4", name: "Mint Scoop", flavour: "Mint", priceMinor: 8500, icon: "🌿" },
];

const employees: Employee[] = [
  { id: "1", name: "Asha Kumar", role: "Cashier", branch: "Central", active: true },
  { id: "2", name: "Ravi Menon", role: "Manager", branch: "Central", active: true },
  { id: "3", name: "Leena Paul", role: "Cashier", branch: "Beach Road", active: false },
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

export default function App() {
  const [screen, setScreen] = useState<ScreenName>("login");
  const [signedIn, setSignedIn] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [notice, setNotice] = useState("");
  const [report, setReport] = useState<ReportData | null>(null);

  useEffect(() => {
    fetch("/reports.json")
      .then((response) => {
        if (!response.ok) throw new Error(`Report request failed: ${response.status}`);
        return response.json() as Promise<ReportData>;
      })
      .then(setReport)
      .catch(() => setReport(null));
  }, []);

  const signIn = () => {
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
          <label>Employee ID<input defaultValue="EMP-102" /></label>
          <label>Password<input type="password" defaultValue="password" /></label>
          <label>Branch<select defaultValue="Central"><option>Central</option><option>Beach Road</option></select></label>
          <button className="primary" onClick={signIn}>Sign in</button>
          <small>Secure employee access</small>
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
            <div className="page-heading"><div><h1>Employees & roles</h1><p>Manage access by branch and role</p></div><button className="primary" onClick={() => setNotice("Add employee form opened")}>Add employee</button></div>
            <div className="table"><div className="table-head"><b>Employee</b><b>Role</b><b>Branch</b><b>Status</b></div>{employees.map((employee) => <div className="table-row" key={employee.id}><span>{employee.name}</span><span>{employee.role}</span><span>{employee.branch}</span><span className={employee.active ? "status active" : "status"}>{employee.active ? "Active" : "Inactive"}</span></div>)}</div>
          </section>
        )}
      </main>
    </div>
  );
}
