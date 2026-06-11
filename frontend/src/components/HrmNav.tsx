import { Link, useLocation } from "react-router-dom";

type HrmLink = { to: string; label: string };

const LINKS: HrmLink[] = [
  { to: "/hrm/employees", label: "Employees" },
  { to: "/hrm/departments", label: "Departments" },
  { to: "/hrm/recruitment", label: "Recruitment" },
  { to: "/hrm/performance", label: "Performance" },
  { to: "/hrm/training", label: "Training" },
  { to: "/hrm/attendance", label: "Attendance" },
  { to: "/hrm/leave-requests", label: "Leave" },
];

export function HrmNav() {
  const location = useLocation();
  return (
    <nav className="hrm-nav" aria-label="HRM navigation">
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

