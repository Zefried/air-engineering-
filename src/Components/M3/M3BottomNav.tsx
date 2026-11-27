import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Briefcase,
  Boxes,
  Users,
  LayoutGrid,
  ListTodo,
  Wrench,
  CalendarDays,
  Building2,
} from "lucide-react";
import type { Role } from "../../Context/AuthContextValue";
import "./M3BottomNav.css";

interface M3BottomNavProps {
  role?: Role;
  onOpenMore: () => void;
}

export const M3BottomNav: React.FC<M3BottomNavProps> = ({ role, onOpenMore }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;

  const isFieldWorker = role === "technician" || role === "worker";

  if (isFieldWorker) {
    const scrollToSection = (sectionId: string) => {
      if (path !== "/dashboard") {
        navigate("/dashboard");
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
        }, 180);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }
    };

    const items = [
      {
        key: "tasks",
        label: "My Tasks",
        icon: ListTodo,
        active: path === "/dashboard" && !location.hash,
        onClick: () => {
          navigate("/dashboard");
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
      {
        key: "tools",
        label: "My Tools",
        icon: Wrench,
        active: location.hash === "#tools",
        onClick: () => scrollToSection("tech-tools-section"),
      },
      {
        key: "site",
        label: "Site",
        icon: Building2,
        active: location.hash === "#site",
        onClick: () => scrollToSection("tech-site-section"),
      },
      {
        key: "attendance",
        label: "Attendance",
        icon: CalendarDays,
        active: location.hash === "#attendance",
        onClick: () => scrollToSection("tech-attendance-section"),
      },
      {
        key: "more",
        label: "Menu",
        icon: LayoutGrid,
        active: false,
        onClick: onOpenMore,
      },
    ];

    return (
      <nav className="m3-bottom-nav" aria-label="Mobile Bottom Navigation">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              className={`m3-bottom-nav-item ${item.active ? "active" : ""}`}
              onClick={item.onClick}
            >
              <span className="m3-bottom-nav-pill">
                <Icon size={20} strokeWidth={item.active ? 2.4 : 2} />
              </span>
              <span className="m3-bottom-nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  // Admin / Manager / Subadmin primary 5 destinations
  const isReports =
    path === "/dashboard" ||
    path.includes("workforce-report") ||
    path.includes("activities-report") ||
    path.includes("low-stock-report") ||
    path.includes("payment-reminders");
  const isProjects = path.includes("/projects") || path.includes("/add-project");
  const isStock = path.includes("/stock-report") || path.includes("/products") || path.includes("/materials");
  const isTeam = path.includes("/team") || path.includes("/add-employee") || path.includes("/attendance");

  const adminItems = [
    {
      key: "reports",
      label: "Reports",
      icon: BarChart3,
      active: isReports,
      onClick: () => navigate("/dashboard"),
    },
    {
      key: "projects",
      label: "Projects",
      icon: Briefcase,
      active: isProjects,
      onClick: () => navigate("/dashboard/projects"),
    },
    {
      key: "stock",
      label: "Stock",
      icon: Boxes,
      active: isStock,
      onClick: () => navigate("/dashboard/stock-report"),
    },
    {
      key: "team",
      label: "Team",
      icon: Users,
      active: isTeam,
      onClick: () => navigate("/dashboard/team"),
    },
    {
      key: "more",
      label: "More",
      icon: LayoutGrid,
      active: !isReports && !isProjects && !isStock && !isTeam,
      onClick: onOpenMore,
    },
  ];

  return (
    <nav className="m3-bottom-nav" aria-label="Mobile Bottom Navigation">
      {adminItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            type="button"
            className={`m3-bottom-nav-item ${item.active ? "active" : ""}`}
            onClick={item.onClick}
          >
            <span className="m3-bottom-nav-pill">
              <Icon size={20} strokeWidth={item.active ? 2.4 : 2} />
            </span>
            <span className="m3-bottom-nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
