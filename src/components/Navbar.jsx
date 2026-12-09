import { useContext, useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowLeftRight, ArrowUpRight, Bell, ChartNoAxesCombined, CircleHelp, LayoutGrid, Landmark, LogOut, Menu, Receipt, Settings, Tags, TrendingUp, User, Wallet, X } from "lucide-react";
import { AuthContext } from "../services/AuthContext";
import api from "../services/api";

const workspaceLinks = [
  ["/dashboard", "Overview", LayoutGrid],
  ["/transactions", "Transactions", ArrowLeftRight],
  ["/accounts", "Accounts", Wallet],
  ["/budgets", "Budgets", ChartNoAxesCombined],
  ["/recurring", "Bills", Receipt],
  ["/categories", "Categories", Tags],
  ["/reports", "Reports", TrendingUp],
];
const settingsLinks = [
  ["/banks", "Somali banking", Landmark],
  ["/settings", "Settings", Settings],
];

export function Brand({ to = "/" }) {
  return <Link to={to} className="ft-brand"><span><ChartNoAxesCombined size={20} /></span>Finance<span className="ft-brand-tail">Tracker</span></Link>;
}

function WorkspaceLinks({ links, onNavigate }) {
  return links.map(([to, name, Icon]) => (
    <NavLink key={to} to={to} onClick={onNavigate} className={({ isActive }) => `ft-nav-item${isActive ? " is-active" : ""}`}>
      <Icon size={18} />{name}
    </NavLink>
  ));
}

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { pathname } = useLocation();
  const [drawer, setDrawer] = useState(false);
  const [popover, setPopover] = useState("");
  const [notifications, setNotifications] = useState([]);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    async function refresh() {
      try {
        const { data } = await api.get("/notifications/");
        if (active) setNotifications(data.results || data || []);
      } catch {
        // Notification failures do not interrupt navigation.
      }
    }
    refresh();
    const timer = setInterval(refresh, 30000);
    return () => { active = false; clearInterval(timer); };
  }, [userId]);

  useEffect(() => {
    const close = (event) => {
      if (event.key === "Escape") { setDrawer(false); setPopover(""); }
    };
    const outside = (event) => {
      if (!event.target.closest(".ft-top-actions")) setPopover("");
    };
    window.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);

  function closeNavigation() {
    setDrawer(false);
    setPopover("");
  }

  if (!user) return (
    <header className="ft-public-bar">
      <div className="ft-public-inner">
        <Brand />
        <nav aria-label="Main navigation">
          <NavLink to="/banks">Banks</NavLink>
          <NavLink to="/login">Log in</NavLink>
          <Link className="ft-button ft-button-primary ft-public-signup" to="/register">Get started <ArrowUpRight size={15} /></Link>
        </nav>
      </div>
    </header>
  );

  const routeLabel = [...workspaceLinks, ...settingsLinks].find(([to]) => to === pathname)?.[1] ||
    ({ "/profile": "Profile", "/notifications": "Notifications", "/paid-bills": "Paid bills" })[pathname] || "Finance Tracker";
  const unread = notifications.filter((item) => !item.is_read).length;
  async function openAlerts() {
    setPopover(popover === "alerts" ? "" : "alerts");
    if (popover === "alerts" || !unread) return;
    try {
      await api.post("/notifications/mark_all_read/", {});
      setNotifications((items) => items.map((item) => ({ ...item, is_read: true })));
    } catch {
      // Keep the unread indicator if marking items read fails.
    }
  }

  return (
    <>
      {drawer && <button type="button" className="ft-drawer-overlay" aria-label="Close navigation" onClick={closeNavigation} />}
      <aside className={`ft-sidebar${drawer ? " is-open" : ""}`} id="workspace-navigation">
        <div className="ft-sidebar-brand"><Brand to="/dashboard" /><button type="button" className="ft-icon-button ft-drawer-close" aria-label="Close navigation" onClick={closeNavigation}><X size={20} /></button></div>
        <nav aria-label="Workspace">
          <p className="ft-nav-label">Workspace</p><WorkspaceLinks links={workspaceLinks} onNavigate={closeNavigation} />
          <p className="ft-nav-label">Manage</p><WorkspaceLinks links={settingsLinks} onNavigate={closeNavigation} />
        </nav>
        <Link to="/banks" onClick={closeNavigation} className="ft-sidebar-note"><CircleHelp size={17} /><span>Bank directory</span><ArrowUpRight size={14} /></Link>
      </aside>
      <header className="ft-workspace-bar">
        <div className="ft-top-title">
          <button type="button" className="ft-icon-button ft-menu-button" aria-label="Open navigation" aria-expanded={drawer} aria-controls="workspace-navigation" onClick={() => setDrawer(!drawer)}><Menu size={21} /></button>
          <span>Workspace</span><span className="ft-breadcrumb-slash">/</span><strong>{routeLabel}</strong>
        </div>
        <div className="ft-top-actions">
          <button type="button" className="ft-icon-button ft-alert-button" aria-label="Notifications" aria-expanded={popover === "alerts"} onClick={openAlerts}><Bell size={19} />{unread > 0 && <i />}</button>
          <button type="button" className="ft-profile-button" aria-label="Account menu" aria-expanded={popover === "profile"} onClick={() => setPopover(popover === "profile" ? "" : "profile")}><span>{(user.first_name || user.username || "U").slice(0, 1).toUpperCase()}</span><strong>{user.first_name || user.username}</strong></button>
          {popover === "alerts" && <div className="ft-popover"><header><strong>Notifications</strong><Link to="/notifications" onClick={closeNavigation}>View all</Link></header>{notifications.length ? notifications.slice(0, 4).map((item) => <p key={item.id}>{item.title || item.message}</p>) : <p>You’re all caught up.</p>}</div>}
          {popover === "profile" && <div className="ft-popover ft-account-popover">
            <Link to="/profile" onClick={closeNavigation}><User size={16} /> Profile</Link>
            <Link to="/settings" onClick={closeNavigation}><Settings size={16} /> Settings</Link>
            <button type="button" onClick={() => { closeNavigation(); logout(); }}><LogOut size={16} /> Sign out</button>
          </div>}
        </div>
      </header>
      <nav aria-label="Quick navigation" className="ft-mobile-tabs">
        {workspaceLinks.slice(0, 4).map(([to, name, Icon]) => <NavLink key={to} to={to} onClick={closeNavigation}><Icon size={19} />{name}</NavLink>)}
        <button type="button" aria-expanded={drawer} onClick={() => setDrawer(!drawer)}><Menu size={19} />More</button>
      </nav>
    </>
  );
}
