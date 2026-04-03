import { useState, useMemo } from "react";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_TRANSACTIONS = [
  { id: 1,  date: "2025-01-05", description: "Monthly Salary",    category: "Salary",        type: "income",  amount: 5200 },
  { id: 2,  date: "2025-01-08", description: "Apartment Rent",    category: "Housing",       type: "expense", amount: 1400 },
  { id: 3,  date: "2025-01-12", description: "Grocery Store",     category: "Food",          type: "expense", amount: 210  },
  { id: 4,  date: "2025-01-15", description: "Freelance Project", category: "Freelance",     type: "income",  amount: 900  },
  { id: 5,  date: "2025-01-18", description: "Electricity Bill",  category: "Utilities",     type: "expense", amount: 85   },
  { id: 6,  date: "2025-01-20", description: "Netflix",           category: "Entertainment", type: "expense", amount: 15   },
  { id: 7,  date: "2025-01-25", description: "Gym Membership",    category: "Health",        type: "expense", amount: 50   },
  { id: 8,  date: "2025-02-05", description: "Monthly Salary",    category: "Salary",        type: "income",  amount: 5200 },
  { id: 9,  date: "2025-02-07", description: "Apartment Rent",    category: "Housing",       type: "expense", amount: 1400 },
  { id: 10, date: "2025-02-10", description: "Grocery Store",     category: "Food",          type: "expense", amount: 195  },
  { id: 11, date: "2025-02-13", description: "Concert Tickets",   category: "Entertainment", type: "expense", amount: 120  },
  { id: 12, date: "2025-02-16", description: "Freelance Project", category: "Freelance",     type: "income",  amount: 650  },
  { id: 13, date: "2025-02-20", description: "Internet Bill",     category: "Utilities",     type: "expense", amount: 60   },
  { id: 14, date: "2025-02-24", description: "Clothing",          category: "Shopping",      type: "expense", amount: 230  },
  { id: 15, date: "2025-03-05", description: "Monthly Salary",    category: "Salary",        type: "income",  amount: 5200 },
  { id: 16, date: "2025-03-06", description: "Apartment Rent",    category: "Housing",       type: "expense", amount: 1400 },
  { id: 17, date: "2025-03-09", description: "Grocery Store",     category: "Food",          type: "expense", amount: 225  },
  { id: 18, date: "2025-03-11", description: "Doctor Visit",      category: "Health",        type: "expense", amount: 130  },
  { id: 19, date: "2025-03-14", description: "Uber Rides",        category: "Transport",     type: "expense", amount: 45   },
  { id: 20, date: "2025-03-18", description: "Freelance Project", category: "Freelance",     type: "income",  amount: 800  },
  { id: 21, date: "2025-03-22", description: "Gas Bill",          category: "Utilities",     type: "expense", amount: 70   },
  { id: 22, date: "2025-03-28", description: "Online Shopping",   category: "Shopping",      type: "expense", amount: 155  },
];

const CATEGORIES = ["Food", "Housing", "Utilities", "Entertainment", "Health", "Transport", "Shopping", "Salary", "Freelance", "Other"];
const MONTHS     = ["Jan", "Feb", "Mar"];
const MONTH_KEYS = ["2025-01", "2025-02", "2025-03"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 0 });

// ─── Styles (plain JS objects — no external deps needed) ──────────────────────
const S = {
  // Layout
  app:        { fontFamily: "'Segoe UI', Arial, sans-serif", background: "#f4f6fb", minHeight: "100vh", padding: "24px 16px", boxSizing: "border-box" },
  container:  { maxWidth: 1100, margin: "0 auto" },

  // Top bar
  topBar:     { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 },
  logo:       { fontSize: 22, fontWeight: 700, color: "#1a1a2e" },
  logoAccent: { color: "#4f46e5" },
  rolePill: (r) => ({
    padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: "pointer", border: "none",
    background: r === "admin" ? "#4f46e5" : "#e0e7ff", color: r === "admin" ? "#fff" : "#4f46e5",
  }),

  // Nav tabs
  nav:        { display: "flex", gap: 4, marginBottom: 24, borderBottom: "2px solid #e5e7eb", paddingBottom: 0 },
  tabBtn: (active) => ({
    padding: "9px 18px", border: "none", background: "none", cursor: "pointer", fontSize: 14,
    fontWeight: active ? 600 : 400, color: active ? "#4f46e5" : "#6b7280",
    borderBottom: active ? "2px solid #4f46e5" : "2px solid transparent", marginBottom: -2,
  }),

  // Cards
  cardGrid:   { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 },
  card:       { background: "#fff", borderRadius: 12, padding: "20px 22px", boxShadow: "0 1px 4px rgba(0,0,0,0.07)" },
  cardLabel:  { fontSize: 12, color: "#9ca3af", textTransform: "uppercase", letterSpacing: ".6px", marginBottom: 8 },
  cardValue:  { fontSize: 28, fontWeight: 700, lineHeight: 1.1 },

  // Charts
  chartGrid:  { display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 24 },
  chartCard:  { background: "#fff", borderRadius: 12, padding: "20px 22px", boxShadow: "0 1px 4px rgba(0,0,0,0.07)" },
  chartTitle: { fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 16 },

  // Bar chart helpers
  barRow:     { display: "flex", alignItems: "center", gap: 10, marginBottom: 10 },
  barLabel:   { fontSize: 12, color: "#6b7280", width: 90, textAlign: "right", flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  barTrack:   { flex: 1, background: "#f3f4f6", borderRadius: 4, height: 10, overflow: "hidden" },
  barFill: (w, color) => ({ width: w + "%", height: "100%", background: color, borderRadius: 4, transition: "width .4s" }),
  barVal:     { fontSize: 12, color: "#6b7280", width: 60, textAlign: "right", flexShrink: 0 },

  // Grouped bar (monthly)
  groupRow:   { display: "flex", alignItems: "flex-end", gap: 6, justifyContent: "center", height: 160, marginBottom: 8 },
  barGroup:   { display: "flex", flexDirection: "column", alignItems: "center", gap: 2, flex: 1 },
  barBlock: (h, color) => ({ width: "100%", height: h, background: color, borderRadius: "4px 4px 0 0", transition: "height .4s", minHeight: 4 }),
  barMonth:   { fontSize: 11, color: "#9ca3af", marginTop: 4 },

  // Transactions
  toolbar:    { display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "center" },
  searchInput:{ flex: 1, minWidth: 160, padding: "8px 12px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, outline: "none" },
  select:     { padding: "8px 10px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, background: "#fff", cursor: "pointer" },
  addBtn:     { padding: "8px 16px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" },

  tableWrap:  { background: "#fff", borderRadius: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", overflow: "auto" },
  table:      { width: "100%", borderCollapse: "collapse" },
  th:         { textAlign: "left", padding: "10px 14px", fontSize: 11, textTransform: "uppercase", letterSpacing: ".6px", color: "#9ca3af", borderBottom: "1px solid #f3f4f6", cursor: "pointer", whiteSpace: "nowrap", userSelect: "none" },
  td:         { padding: "11px 14px", fontSize: 13, borderBottom: "1px solid #f9fafb", verticalAlign: "middle" },
  hint:       { fontSize: 12, color: "#9ca3af", marginTop: 6 },
  emptyRow:   { textAlign: "center", padding: 40, color: "#9ca3af", fontSize: 14 },

  // Badges
  catTag:     { display: "inline-block", padding: "3px 9px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: "#ede9fe", color: "#5b21b6" },
  typeIncome: { color: "#059669", fontWeight: 600 },
  typeExpense:{ color: "#dc2626", fontWeight: 600 },
  amtIncome:  { color: "#059669", fontWeight: 600 },
  amtExpense: { color: "#dc2626", fontWeight: 600 },

  // Insights
  insightGrid:{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 },
  iCard:      { background: "#fff", borderRadius: 12, padding: "18px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.07)" },
  iLabel:     { fontSize: 11, color: "#9ca3af", textTransform: "uppercase", letterSpacing: ".6px", marginBottom: 6 },
  iValue:     { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  iNote:      { fontSize: 12, color: "#9ca3af" },

  // Modal
  overlay:    { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 16 },
  modal:      { background: "#fff", borderRadius: 16, padding: 28, width: "100%", maxWidth: 420, boxShadow: "0 8px 32px rgba(0,0,0,0.18)" },
  mTitle:     { fontSize: 18, fontWeight: 700, marginBottom: 20 },
  fRow:       { marginBottom: 14 },
  fLabel:     { display: "block", fontSize: 12, color: "#6b7280", marginBottom: 5, textTransform: "uppercase", letterSpacing: ".5px" },
  fInput:     { width: "100%", padding: "9px 12px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 14, boxSizing: "border-box", outline: "none" },
  mBtns:      { display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 },
  cancelBtn:  { padding: "8px 16px", border: "1px solid #e5e7eb", background: "none", color: "#6b7280", borderRadius: 8, cursor: "pointer", fontSize: 14 },
  saveBtn:    { padding: "8px 18px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 },

  sectionHd:  { fontSize: 18, fontWeight: 700, marginBottom: 16, color: "#1a1a2e" },
  legend:     { display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 10 },
  legendItem: { display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#6b7280" },
  legendDot: (c) => ({ width: 10, height: 10, borderRadius: 2, background: c, flexShrink: 0 }),
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function SummaryCards({ transactions }) {
  const income   = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance  = income - expenses;
  return (
    <div style={S.cardGrid}>
      <div style={S.card}>
        <div style={S.cardLabel}>Total Balance</div>
        <div style={{ ...S.cardValue, color: balance >= 0 ? "#059669" : "#dc2626" }}>{fmt(balance)}</div>
        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>{balance >= 0 ? "Positive" : "Deficit"}</div>
      </div>
      <div style={S.card}>
        <div style={S.cardLabel}>Total Income</div>
        <div style={{ ...S.cardValue, color: "#059669" }}>{fmt(income)}</div>
        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>{transactions.filter(t => t.type === "income").length} transactions</div>
      </div>
      <div style={S.card}>
        <div style={S.cardLabel}>Total Expenses</div>
        <div style={{ ...S.cardValue, color: "#dc2626" }}>{fmt(expenses)}</div>
        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>{transactions.filter(t => t.type === "expense").length} transactions</div>
      </div>
    </div>
  );
}

function CategoryChart({ transactions }) {
  const catMap = {};
  transactions.filter(t => t.type === "expense").forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
  const sorted = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const max    = sorted[0]?.[1] || 1;
  const colors = ["#4f46e5", "#0ea5e9", "#f59e0b", "#ef4444", "#10b981", "#8b5cf6"];
  return (
    <div style={S.chartCard}>
      <div style={S.chartTitle}>Spending by Category</div>
      {sorted.length === 0
        ? <div style={{ color: "#9ca3af", fontSize: 13 }}>No expense data.</div>
        : sorted.map(([cat, val], i) => (
          <div key={cat} style={S.barRow}>
            <div style={S.barLabel} title={cat}>{cat}</div>
            <div style={S.barTrack}><div style={S.barFill(Math.round(val / max * 100), colors[i % colors.length])} /></div>
            <div style={S.barVal}>{fmt(val)}</div>
          </div>
        ))
      }
    </div>
  );
}

function MonthlyChart({ transactions }) {
  const mInc = MONTH_KEYS.map(m => transactions.filter(t => t.date.startsWith(m) && t.type === "income").reduce((s, t) => s + t.amount, 0));
  const mExp = MONTH_KEYS.map(m => transactions.filter(t => t.date.startsWith(m) && t.type === "expense").reduce((s, t) => s + t.amount, 0));
  const maxVal = Math.max(...mInc, ...mExp, 1);
  const toH = (v) => Math.round((v / maxVal) * 130);

  return (
    <div style={S.chartCard}>
      <div style={S.chartTitle}>Monthly Income vs Expenses</div>
      <div style={S.legend}>
        <div style={S.legendItem}><div style={S.legendDot("#10b981")} /><span>Income</span></div>
        <div style={S.legendItem}><div style={S.legendDot("#ef4444")} /><span>Expenses</span></div>
      </div>
      <div style={S.groupRow}>
        {MONTHS.map((m, i) => (
          <div key={m} style={S.barGroup}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 140, justifyContent: "center" }}>
              <div style={{ ...S.barBlock(toH(mInc[i]), "#10b981"), width: 22 }} title={`Income: ${fmt(mInc[i])}`} />
              <div style={{ ...S.barBlock(toH(mExp[i]), "#ef4444"), width: 22 }} title={`Expenses: ${fmt(mExp[i])}`} />
            </div>
            <div style={S.barMonth}>{m}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AddTransactionModal({ onSave, onClose }) {
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), description: "", category: "Food", type: "expense", amount: "" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const handleSave = () => {
    if (!form.date || !form.description || !form.amount) { alert("Please fill all fields."); return; }
    onSave({ ...form, amount: parseFloat(form.amount) || 0, id: Date.now() });
    onClose();
  };
  return (
    <div style={S.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={S.mTitle}>Add Transaction</div>
        {[
          { label: "Date",        key: "date",        type: "date"   },
          { label: "Description", key: "description", type: "text",  placeholder: "e.g. Grocery run" },
          { label: "Amount ($)",  key: "amount",      type: "number", placeholder: "0.00" },
        ].map(({ label, key, type, placeholder }) => (
          <div key={key} style={S.fRow}>
            <label style={S.fLabel}>{label}</label>
            <input style={S.fInput} type={type} placeholder={placeholder} value={form[key]} onChange={e => set(key, e.target.value)} />
          </div>
        ))}
        <div style={S.fRow}>
          <label style={S.fLabel}>Category</label>
          <select style={S.fInput} value={form.category} onChange={e => set("category", e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div style={S.fRow}>
          <label style={S.fLabel}>Type</label>
          <select style={S.fInput} value={form.type} onChange={e => set("type", e.target.value)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div style={S.mBtns}>
          <button style={S.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={S.saveBtn} onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
}

function TransactionsTab({ transactions, role, onAdd }) {
  const [search,  setSearch]  = useState("");
  const [typeF,   setTypeF]   = useState("");
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState(-1);
  const [showModal, setShowModal] = useState(false);

  const filtered = useMemo(() => {
    let list = transactions.filter(t => {
      if (typeF && t.type !== typeF) return false;
      const q = search.toLowerCase();
      if (q && !(t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      return typeof av === "string" ? sortDir * av.localeCompare(bv) : sortDir * (av - bv);
    });
  }, [transactions, search, typeF, sortKey, sortDir]);

  const toggleSort = (key) => { if (sortKey === key) setSortDir(d => d * -1); else { setSortKey(key); setSortDir(1); } };
  const sortIcon   = (key) => sortKey === key ? (sortDir === 1 ? " ↑" : " ↓") : "";

  return (
    <>
      <h2 style={S.sectionHd}>Transactions</h2>
      <div style={S.toolbar}>
        <input style={S.searchInput} placeholder="Search by name or category…" value={search} onChange={e => setSearch(e.target.value)} />
        <select style={S.select} value={typeF} onChange={e => setTypeF(e.target.value)}>
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        {role === "admin" && <button style={S.addBtn} onClick={() => setShowModal(true)}>+ Add Transaction</button>}
      </div>

      <div style={S.tableWrap}>
        <table style={S.table}>
          <thead>
            <tr>
              {[["date","Date"],["description","Description"],["category","Category"],["type","Type"],["amount","Amount"]].map(([k, label]) => (
                <th key={k} style={{ ...S.th, textAlign: k === "amount" ? "right" : "left" }} onClick={() => toggleSort(k)}>
                  {label}{sortIcon(k)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={5} style={S.emptyRow}>No transactions found.</td></tr>
              : filtered.map(t => (
                <tr key={t.id}>
                  <td style={S.td}>{t.date}</td>
                  <td style={S.td}>{t.description}</td>
                  <td style={S.td}><span style={S.catTag}>{t.category}</span></td>
                  <td style={S.td}><span style={t.type === "income" ? S.typeIncome : S.typeExpense}>{t.type}</span></td>
                  <td style={{ ...S.td, textAlign: "right", ...(t.type === "income" ? S.amtIncome : S.amtExpense) }}>
                    {t.type === "income" ? "+" : "-"}{fmt(t.amount)}
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
      <div style={S.hint}>Showing {filtered.length} of {transactions.length} transactions</div>

      {showModal && <AddTransactionModal onSave={onAdd} onClose={() => setShowModal(false)} />}
    </>
  );
}

function InsightsTab({ transactions }) {
  const catMap = {};
  transactions.filter(t => t.type === "expense").forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
  const topCat  = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0] || ["N/A", 0];

  const mInc = MONTH_KEYS.map(m => transactions.filter(t => t.date.startsWith(m) && t.type === "income").reduce((s, t) => s + t.amount, 0));
  const mExp = MONTH_KEYS.map(m => transactions.filter(t => t.date.startsWith(m) && t.type === "expense").reduce((s, t) => s + t.amount, 0));

  const lastIdx = MONTH_KEYS.length - 1;
  const incChange = mInc[lastIdx - 1] ? Math.round((mInc[lastIdx] - mInc[lastIdx - 1]) / mInc[lastIdx - 1] * 100) : 0;
  const expChange = mExp[lastIdx - 1] ? Math.round((mExp[lastIdx] - mExp[lastIdx - 1]) / mExp[lastIdx - 1] * 100) : 0;

  const income   = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const savings  = income ? Math.round((income - expenses) / income * 100) : 0;

  const cards = [
    { label: "Top Spending Category", value: topCat[0], note: `${fmt(topCat[1])} total spent`, color: "#4f46e5" },
    { label: "Savings Rate",          value: savings + "%", note: savings >= 20 ? "On track ✓" : "Below 20% target", color: savings >= 20 ? "#059669" : "#f59e0b" },
    { label: "Income Change (MoM)",   value: (incChange >= 0 ? "+" : "") + incChange + "%", note: `${MONTHS[lastIdx - 1]} → ${MONTHS[lastIdx]}`, color: incChange >= 0 ? "#059669" : "#dc2626" },
    { label: "Expense Change (MoM)",  value: (expChange > 0 ? "+" : "") + expChange + "%", note: `${MONTHS[lastIdx - 1]} → ${MONTHS[lastIdx]}`, color: expChange <= 0 ? "#059669" : "#dc2626" },
  ];

  return (
    <>
      <h2 style={S.sectionHd}>Insights</h2>
      <div style={S.insightGrid}>
        {cards.map(c => (
          <div key={c.label} style={S.iCard}>
            <div style={S.iLabel}>{c.label}</div>
            <div style={{ ...S.iValue, color: c.color }}>{c.value}</div>
            <div style={S.iNote}>{c.note}</div>
          </div>
        ))}
      </div>

      {/* Monthly comparison table */}
      <div style={{ ...S.chartCard, marginBottom: 0 }}>
        <div style={S.chartTitle}>Monthly Comparison</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ ...S.table, minWidth: 360 }}>
            <thead>
              <tr>
                {["Month", "Income", "Expenses", "Net"].map(h => (
                  <th key={h} style={{ ...S.th, textAlign: h === "Month" ? "left" : "right" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MONTHS.map((m, i) => {
                const net = mInc[i] - mExp[i];
                return (
                  <tr key={m}>
                    <td style={S.td}>{m} 2025</td>
                    <td style={{ ...S.td, textAlign: "right", ...S.amtIncome }}>{fmt(mInc[i])}</td>
                    <td style={{ ...S.td, textAlign: "right", ...S.amtExpense }}>{fmt(mExp[i])}</td>
                    <td style={{ ...S.td, textAlign: "right", color: net >= 0 ? "#059669" : "#dc2626", fontWeight: 600 }}>
                      {net >= 0 ? "+" : "-"}{fmt(net)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function FinanceDashboard() {
  const [transactions, setTransactions] = useState(MOCK_TRANSACTIONS);
  const [role,         setRole]         = useState("admin");
  const [tab,          setTab]          = useState("overview");

  const handleAddTransaction = (tx) => setTransactions(prev => [tx, ...prev]);
  const toggleRole = () => setRole(r => r === "admin" ? "viewer" : "admin");

  const TABS = [
    { key: "overview",      label: "Overview"      },
    { key: "transactions",  label: "Transactions"  },
    { key: "insights",      label: "Insights"      },
  ];

  return (
    <div style={S.app}>
      <div style={S.container}>

        {/* Top bar */}
        <div style={S.topBar}>
          <div style={S.logo}>fin<span style={S.logoAccent}>.</span>sight</div>
          <button style={S.rolePill(role)} onClick={toggleRole}>
            {role === "admin" ? "👤 Admin" : "👁 Viewer"} — click to switch
          </button>
        </div>

        {/* Nav */}
        <div style={S.nav}>
          {TABS.map(t => (
            <button key={t.key} style={S.tabBtn(tab === t.key)} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tabs */}
        {tab === "overview" && (
          <>
            <SummaryCards transactions={transactions} />
            <div style={{ ...S.chartGrid, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
              <MonthlyChart   transactions={transactions} />
              <CategoryChart  transactions={transactions} />
            </div>
          </>
        )}

        {tab === "transactions" && (
          <TransactionsTab transactions={transactions} role={role} onAdd={handleAddTransaction} />
        )}

        {tab === "insights" && (
          <InsightsTab transactions={transactions} />
        )}

      </div>
    </div>
  );
}
