import { ChevronDown, X } from "lucide-react";
import "./Style/Sidebar.css";
import { useNavigate, useLocation } from "react-router-dom";

type MenuItem = {
  name: string;
  icon: React.ElementType;
  path?: string;
  children?: {
    name: string;
    path?: string;
    icon?: React.ElementType;
  }[];
};

type SidebarProps = {
  menu: MenuItem[];
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  openMenu: string | null;
  setOpenMenu: React.Dispatch<React.SetStateAction<string | null>>;
};

export const Sidebar = ({
  menu,
  sidebarOpen,
  setSidebarOpen,
  openMenu,
  setOpenMenu,
}: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const closeOnMobile = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
      {/* Logo / Drawer Header */}
      <div className="sidebar-brand">
        <div className="sidebar-brand-left">
          <div className="brand-logo" aria-hidden="true">
            <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.03em" }}>A</span>
          </div>

          {sidebarOpen && (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span className="brand-name">AirOpps</span>
              <span className="brand-sub md:hidden">Operations Suite</span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="m3-drawer-close-btn md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation menu"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="nav">
        {menu.map((item) => {
          const Icon = item.icon;
          const isOpen = openMenu === item.name;

          const isActive = item.path
            ? location.pathname === item.path
            : item.children?.some((sub) => location.pathname === sub.path);

          return (
            <div key={item.name}>
              {/* Menu Item */}
              <div
                onClick={() => {
                  if (item.children) {
                    setOpenMenu(isOpen ? null : item.name);
                  } else if (item.path) {
                    navigate(item.path);
                    closeOnMobile();
                  }
                }}
                className={`menu-item ${isActive ? "active" : ""}`}
              >
                <div className="menu-left">
                  <Icon size={20} />
                  {sidebarOpen && <span>{item.name}</span>}
                </div>

                {item.children && sidebarOpen && (
                  <ChevronDown
                    size={18}
                    className={`chevron ${isOpen ? "rotate" : ""}`}
                  />
                )}
              </div>

              {/* Submenu */}
              {item.children && isOpen && sidebarOpen && (
                <div className="submenu">
                  {item.children.map((sub) => {
                    const SubIcon = sub.icon;
                    const isSubActive = location.pathname === sub.path;

                    return (
                      <div
                        key={sub.name}
                        onClick={(e) => {
                          e.stopPropagation();

                          if (sub.path) {
                            navigate(sub.path);
                            closeOnMobile();
                          }
                        }}
                        className={`submenu-item ${isSubActive ? "active" : ""}`}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        {SubIcon && <SubIcon size={16} />}
                        <span>{sub.name}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
};
