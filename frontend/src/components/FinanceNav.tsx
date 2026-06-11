import { Link, useLocation } from "react-router-dom";

type FinanceLink = { to: string; label: string };

const LINKS: FinanceLink[] = [
  { to: "/finance/chart-of-accounts", label: "Chart of Accounts" },
  { to: "/finance/journal-entries", label: "Journal Entries" },
  { to: "/finance/reports/trial-balance", label: "Trial Balance" },
  { to: "/finance/reports/pnl", label: "P&L" },
  { to: "/finance/payroll", label: "Payroll" },
];

export function FinanceNav() {
  const location = useLocation();
  return (
    <nav className="finance-nav" aria-label="Finance navigation">
      {LINKS.map((l) => {
        const active = location.pathname === l.to;
        return (
          <Link key={l.to} to={l.to} className={active ? "active" : ""}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

