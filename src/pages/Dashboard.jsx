import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowLeftRight, ArrowRight, ArrowUpRight, CalendarDays, ChartNoAxesCombined, ChevronDown, CircleDollarSign, Landmark, Plus, Wallet } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AuthContext } from "../services/AuthContext";
import api from "../services/api";

const chartColors = ["#187b5e", "#55b693", "#a1d9c3", "#a7aadd", "#e6bd6a"];
const monthFormatter = new Intl.DateTimeFormat(undefined, { month: "short" });
const activityDate = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const number = (value) => Number(value) || 0;
export const money = (amount, currency = "USD") => new Intl.NumberFormat(undefined, {
  style: "currency", currency, currencyDisplay: currency === "USD" ? "narrowSymbol" : "code",
}).format(amount);

async function list(path, signal) {
  const items = [];
  let params;
  do {
    const { data } = await api.get(path, { params, signal });
    if (Array.isArray(data)) return data;
    items.push(...(data.results || []));
    params = data.next ? new URL(data.next, window.location.origin).searchParams : null;
  } while (params);
  return items;
}

function monthsFor(count) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - count + index + 1, 1);
    return { key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`, month: monthFormatter.format(date), income: 0, expense: 0 };
  });
}

export function CashFlowChart({ data, currency = "USD", id = "overview" }) {
  return <div className="ft-chart" aria-label="Income and spending chart">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`flow-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#65c9a4" stopOpacity={0.46} /><stop offset="100%" stopColor="#65c9a4" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#e6eeea" strokeDasharray="4 4" />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#62766d", fontSize: 11 }} minTickGap={15} />
        <YAxis width={47} tickLine={false} axisLine={false} tick={{ fill: "#62766d", fontSize: 11 }} tickFormatter={(value) => Intl.NumberFormat(undefined, { notation: "compact" }).format(value)} />
        <Tooltip formatter={(value) => money(value, currency)} contentStyle={{ borderRadius: 12, borderColor: "#dfe9e4" }} />
        <Area type="monotone" dataKey="income" name="Income" stroke="#087b58" strokeWidth={2.5} fill={`url(#flow-${id})`} />
        <Area type="monotone" dataKey="expense" name="Spending" stroke="#8b8cc6" strokeWidth={2} fill="transparent" />
      </AreaChart>
    </ResponsiveContainer>
  </div>;
}

export function CashFlowLegend() {
  return <div className="ft-legend"><span><i />Income</span><span><i />Spending</span></div>;
}

function PanelHead({ title, detail, action, to }) {
  return <div className="ft-panel-head"><div><h2>{title}</h2>{detail && <p>{detail}</p>}</div>
    {to && <Link className="ft-text-link" to={to}>{action}<ArrowRight size={15} /></Link>}</div>;
}

function Empty({ children }) {
  return <div className="ft-empty">{children}</div>;
}

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [period, setPeriod] = useState(6);
  const [selectedCurrency, setSelectedCurrency] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(["transactions", "accounts", "categories", "budgets"].map((path) => list(`/${path}/`, controller.signal)))
      .then(([transactions, accounts, categories, budgets]) => setData({ transactions, accounts, categories, budgets }))
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt]);

  const preferred = user.preferred_currency || "USD";
  const currency = selectedCurrency || preferred;
  const currencies = [...new Set([preferred, ...(data?.accounts || []).map((account) => account.currency).filter(Boolean)])];
  const accounts = (data?.accounts || []).filter((account) => account.currency === currency);
  const transactions = data?.transactions || [];
  const categories = Object.fromEntries((data?.categories || []).map((row) => [row.id, row.name]));
  const accountNames = Object.fromEntries((data?.accounts || []).map((row) => [row.id, row.name]));
  const cashFlow = monthsFor(period);
  const monthMap = new Map(cashFlow.map((month) => [month.key, month]));
  const breakdown = {};
  for (const tx of transactions) {
    const month = monthMap.get(tx.transaction_date.slice(0, 7));
    if (!month || tx.currency !== currency) continue;
    if (tx.type === "Income") month.income += number(tx.amount);
    if (tx.type === "Expense") {
      month.expense += number(tx.amount);
      const name = categories[tx.category] || "Uncategorized";
      breakdown[name] = (breakdown[name] || 0) + number(tx.amount);
    }
  }
  const spending = Object.entries(breakdown).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  const income = cashFlow.reduce((sum, row) => sum + row.income, 0);
  const expense = cashFlow.reduce((sum, row) => sum + row.expense, 0);
  const balance = accounts.reduce((sum, row) => sum + number(row.balance), 0);
  const displayName = user.first_name || user.username;

  return <div className="ft-page ft-dashboard">
    <div className="ft-page-heading">
      <div><h1>Overview</h1><p>Welcome back, {displayName}. Here’s where your money stands.</p></div>
      <div className="ft-heading-actions">
        <label className="ft-select"><Wallet size={16} /><select aria-label="Dashboard currency" value={currency} onChange={(e) => setSelectedCurrency(e.target.value)}>{currencies.map((code) => <option key={code}>{code}</option>)}</select><ChevronDown size={14} /></label>
        <Link to="/transactions?new=1" className="ft-button ft-button-primary"><Plus size={17} /> New transaction</Link>
      </div>
    </div>
    {error && <div className="ft-error" role="alert">Your overview couldn’t be loaded. <button onClick={() => { setError(false); setAttempt(attempt + 1); }}>Try again</button></div>}
    <div className="ft-metrics" aria-busy={!data && !error}>
      <div className="ft-metric ft-metric-featured"><div><span>Total balance</span><Wallet size={20} /></div><strong>{data ? money(balance, currency) : "—"}</strong><small>{data ? `${accounts.length} ${accounts.length === 1 ? "account" : "accounts"} · ${currency}` : currency}</small></div>
      <div className="ft-metric"><div><span>Income</span><i className="ft-icon-mint"><ArrowDownLeft size={20} /></i></div><strong>{data ? money(income, currency) : "—"}</strong><small>Past {period} months</small></div>
      <div className="ft-metric"><div><span>Spending</span><i className="ft-icon-lilac"><ArrowUpRight size={20} /></i></div><strong>{data ? money(expense, currency) : "—"}</strong><small>Past {period} months</small></div>
    </div>
    <div className="ft-dashboard-grid">
      <section className="ft-panel ft-flow-panel">
        <div className="ft-panel-head"><div><h2>Cash flow</h2><p>Income and spending over time</p></div>
          <label className="ft-select"><CalendarDays size={15} /><select aria-label="Cash flow period" value={period} onChange={(e) => setPeriod(Number(e.target.value))}><option value={3}>3 months</option><option value={6}>6 months</option><option value={12}>12 months</option></select><ChevronDown size={14} /></label>
        </div>
        <CashFlowLegend /><CashFlowChart data={cashFlow} currency={currency} />
        {data && !income && !expense && <p className="ft-chart-caption">No income or spending recorded for this period.</p>}
      </section>
      <section className="ft-panel ft-spending-panel">
        <PanelHead title="Spending breakdown" detail="Expenses by category" />
        {spending.length ? <>
          <div className="ft-donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={spending} dataKey="value" nameKey="name" innerRadius="61%" outerRadius="91%" paddingAngle={spending.length > 1 ? 3 : 0}>{spending.map((item, index) => <Cell key={item.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip formatter={(value) => money(value, currency)} /></PieChart></ResponsiveContainer><div><small>Total spending</small><strong>{money(expense, currency)}</strong></div></div>
          <ul className="ft-category-list">{spending.map((item, index) => <li key={item.name}><i style={{ background: chartColors[index % chartColors.length] }} /><span>{item.name}</span><strong>{money(item.value, currency)}</strong></li>)}</ul>
        </> : <Empty><ChartNoAxesCombined size={23} /><p>{data ? "Your expense categories will appear here." : "Loading spending breakdown…"}</p></Empty>}
      </section>
      <section className="ft-panel ft-activity-panel">
        <PanelHead title="Recent transactions" detail="Your latest activity across accounts" action="View all" to="/transactions" />
        {transactions.length ? <ul className="ft-activity">{transactions.slice(0, 10).map((item) => {
          const Icon = item.type === "Income" ? ArrowDownLeft : item.type === "Expense" ? ArrowUpRight : ArrowLeftRight;
          const sign = item.type === "Income" ? "+" : item.type === "Expense" ? "−" : "";
          return <li key={item.id}><i className={item.type === "Income" ? "ft-icon-mint" : "ft-icon-lilac"}><Icon size={18} /></i><div><strong>{item.description || item.type}</strong><small>{categories[item.category] || "Uncategorized"} · {accountNames[item.account] || "Account"}</small></div><div><strong>{sign}{money(number(item.amount), item.currency || preferred)}</strong><small>{activityDate.format(new Date(`${item.transaction_date.slice(0, 10)}T12:00:00`))}</small></div></li>;
        })}</ul> : <Empty><ArrowLeftRight size={23} /><p>{data ? "No transactions yet." : "Loading transactions…"}</p>{data && <Link className="ft-text-link" to="/transactions?new=1">Add a transaction <ArrowRight size={15} /></Link>}</Empty>}
      </section>
      <section className="ft-panel">
        <PanelHead title="Accounts" detail={`Balances in ${currency}`} action="Manage" to="/accounts" />
        {accounts.length ? <>
          <div className="ft-account-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={accounts.map((row) => ({ ...row, balance: number(row.balance) }))}><XAxis dataKey="name" hide /><YAxis hide /><Tooltip formatter={(value) => [money(value, currency), "Balance"]} /><Bar dataKey="balance" fill="#59b995" radius={[5, 5, 0, 0]} maxBarSize={34} /></BarChart></ResponsiveContainer></div>
          <ul className="ft-category-list">{accounts.map((item) => <li key={item.id}><Wallet size={16} /><span>{item.name}</span><strong>{money(number(item.balance), currency)}</strong></li>)}</ul>
        </> : <Empty><Wallet size={23} /><p>{data ? "No accounts in this currency." : "Loading accounts…"}</p>{data && <Link className="ft-text-link" to="/accounts">Manage accounts <ArrowRight size={15} /></Link>}</Empty>}
      </section>
      <section className="ft-panel">
        <PanelHead title="Budget overview" detail="Progress toward your spending limits" action="Manage" to="/budgets" />
        {data?.budgets.length ? <div className="ft-budget-list">{data.budgets.map((item) => {
          const amount = number(item.amount);
          const spent = number(item.total_spent ?? item.spent_amount);
          const percent = amount > 0 ? Math.round(spent / amount * 100) : 0;
          return <div key={item.id}><div><strong>{item.category_name || categories[item.category] || "Budget"}</strong><span>{money(spent, item.currency || preferred)} / {money(amount, item.currency || preferred)}</span></div><progress value={Math.max(0, Math.min(100, percent))} max={100} aria-label="Budget used" /><small>{percent}% spent</small></div>;
        })}</div> : <Empty><CircleDollarSign size={23} /><p>{data ? "No budgets yet." : "Loading budgets…"}</p>{data && <Link className="ft-text-link" to="/budgets">Set a budget <ArrowRight size={15} /></Link>}</Empty>}
      </section>
      <section className="ft-panel ft-bank-promo"><span className="ft-icon-mint"><Landmark size={23} /></span><h2>Somali banking</h2><p>Browse financial institutions and find out how to track a bank account manually.</p><Link className="ft-text-link" to="/banks">Explore the directory <ArrowRight size={15} /></Link></section>
    </div>
  </div>;
}
