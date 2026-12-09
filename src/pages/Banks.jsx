import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Landmark, Plus, Search } from "lucide-react";
import { AuthContext } from "../services/AuthContext";

export const banks = [
  { name: "Salaam Somali Bank", logo: "salaam.png", url: "https://www.salaambank.so/" },
  { name: "Dahabshiil Bank International", logo: "dahabshiil.png", url: "https://dahabshilbank.com/" },
  { name: "Premier Bank", logo: "premier.png", url: "https://premierbank.so/" },
  { name: "International Bank of Somalia", alias: "IBS Bank", logo: "ibs.png", url: "https://ibsbank.so/" },
  { name: "Amal Bank", logo: "amal.jpg", url: "https://amalbankso.com/" },
  { name: "MyBank", logo: "mybank.png", url: "https://mybank.so/" },
  { name: "SomBank", logo: "sombank.jpg", url: "https://sombank.so/" },
  { name: "Daryeel Bank", logo: "daryeel.jpg", url: "https://daryeelbank.com/" },
];

export default function Banks() {
  const { user } = useContext(AuthContext);
  const [query, setQuery] = useState("");
  const results = banks.filter(({ name, alias }) => `${name} ${alias || ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="ft-page ft-banks">
    <section className="ft-bank-hero">
      <div><div className="ft-bank-kicker"><Landmark size={17} /> Institution directory</div><h1>Somali banking</h1><p>Explore banks operating in Somalia and track balances and transactions in Finance Tracker.</p></div>
      <Landmark className="ft-bank-hero-mark" aria-hidden="true" />
    </section>
    <div className="ft-bank-toolbar"><div><h2>Browse institutions</h2><p><strong>Manual tracking.</strong> Automatic bank syncing is currently unavailable.</p></div>
      <label className="ft-bank-search"><Search size={19} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search institutions" aria-label="Search institutions" /></label>
    </div>
    {results.length ? <div className="ft-bank-grid">
      {results.map((bank) => {
        const trackUrl = `/accounts?new=1&institution=${encodeURIComponent(bank.name)}`;
        return <article key={bank.name} className="ft-panel ft-bank-card">
          <div className="ft-bank-card-top"><div className="ft-bank-logo"><img src={`/banks/${bank.logo}`} alt="" /></div><span className="ft-status"><i />Manual tracking</span></div>
          <div><h3>{bank.name}</h3>{bank.alias && <p>{bank.alias}</p>}</div>
          <div className="ft-bank-card-actions">
            <Link to={user ? trackUrl : "/login"} state={user ? undefined : { returnTo: trackUrl }} className="ft-text-link"><Plus size={16} /> Track account</Link>
            <a href={bank.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${bank.name} website (opens in a new tab)`}>Website <ArrowUpRight size={15} /></a>
          </div>
        </article>;
      })}
    </div> : <div className="ft-panel ft-empty" role="status"><Search size={24} /><p>No institutions match “{query.trim()}”.</p><button type="button" className="ft-text-link" onClick={() => setQuery("")}>Clear search <ArrowRight size={15} /></button></div>}
    <div className="ft-source">Institution names and logos from the <a href="https://sba.so/member-banks/" target="_blank" rel="noopener noreferrer">Somali Bankers Association <ArrowUpRight size={13} /></a>.</div>
  </div>;
}
