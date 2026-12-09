import { useContext } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChartNoAxesCombined, Landmark, Wallet } from "lucide-react";
import { AuthContext } from "../services/AuthContext";
import { CashFlowChart, CashFlowLegend } from "./Dashboard";
import { banks } from "./Banks";

const example = [
  { month: "Jun", income: 2500, expense: 1710 },
  { month: "Jul", income: 3650, expense: 2050 },
  { month: "Aug", income: 3300, expense: 1850 },
  { month: "Sep", income: 4610, expense: 2500 },
  { month: "Oct", income: 4210, expense: 2280 },
  { month: "Nov", income: 5400, expense: 3100 },
];

export default function Home() {
  const { user } = useContext(AuthContext);
  return <div className="ft-home">
    <section className="ft-home-hero">
      <div className="ft-home-copy">
        <h1>See where your <em>money goes.</em></h1>
        <p>Track spending, plan budgets, and see all your account balances in one place.</p>
        <div className="ft-home-actions">
          <Link to={user ? "/dashboard" : "/register"} className="ft-button ft-button-primary">{user ? "Open overview" : "Get started"} <ArrowRight size={18} /></Link>
          <Link to="/banks" className="ft-button ft-button-secondary">Explore Somali banking <ArrowUpRight size={16} /></Link>
        </div>
      </div>
      <div className="ft-preview-wrap">
        <div className="ft-preview">
          <div className="ft-preview-head"><span><ChartNoAxesCombined size={17} /> Overview</span><small>Example data</small></div>
          <div className="ft-preview-metrics"><div><span>Total balance</span><strong>$8,420.50</strong></div><div><span>Monthly income</span><strong>$5,400.00</strong></div><div><span>Monthly spending</span><strong>$3,100.00</strong></div></div>
          <div className="ft-preview-chart"><div className="ft-panel-head"><h2>Cash flow</h2><CashFlowLegend /></div><CashFlowChart id="preview" data={example} /></div>
        </div>
      </div>
    </section>
    <section className="ft-home-banks">
      <div><h2>Somali banking</h2><p>Find an institution and track your account manually.</p></div>
      <div className="ft-logo-band">{banks.slice(0, 6).map((bank) => <Link key={bank.name} to="/banks" aria-label={bank.name}><img src={`/banks/${bank.logo}`} alt={bank.name} /></Link>)}</div>
      <Link to="/banks" className="ft-text-link">Browse the directory <ArrowRight size={16} /></Link>
    </section>
    <section className="ft-home-features">
      <div><Wallet size={25} /><h2>Accounts and transactions</h2><p>Record income, expenses, and transfers across your accounts.</p></div>
      <div><ChartNoAxesCombined size={25} /><h2>Budgets and reports</h2><p>Set spending limits and see how your finances change over time.</p></div>
      <div><Landmark size={25} /><h2>Bills and reminders</h2><p>Manage recurring bills and keep a record of what you’ve paid.</p></div>
    </section>
    <footer className="ft-home-footer"><strong>Finance Tracker</strong><span>By Heegan Technology</span><Link to="/banks">Bank directory</Link></footer>
  </div>;
}
