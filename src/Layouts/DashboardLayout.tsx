import { useState, useContext, useMemo } from "react";
import { Sidebar } from "../Components/Sidebar";
import { Navbar } from "../Components/Navbar";
import { M3BottomNav } from "../Components/M3/M3BottomNav";
import { M3MoreMenuSheet } from "../Components/M3/M3MoreMenuSheet";
import { getSidebarNavigation } from "../config/navigation";
import { Outlet } from "react-router-dom";
import { AuthContext } from "../Context/AuthContextValue";
import "../Components/Style/Dashboard.css";

export const DashboardLayout = () => {
  const auth = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [dark, setDark] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const user = auth?.user;
  const isLoading = auth?.isLoading;
  const menu = useMemo(() => getSidebarNavigation(user?.role), [user?.role]);

  if (!auth || isLoading || !user?.role) return null;

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex h-screen relative app">

        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            className="sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar (Desktop & Optional Mobile Drawer) */}
        <Sidebar
          menu={menu}
          setSidebarOpen={setSidebarOpen}
          sidebarOpen={sidebarOpen}
          openMenu={openMenu}
          setOpenMenu={setOpenMenu}
        />

        {/* Right */}
        <div className="flex flex-col flex-1 min-w-0 overflow-x-hidden">
          <Navbar
            setSidebarOpen={setSidebarOpen}
            dark={dark}
            setDark={setDark}
            showNotif={showNotif}
            setShowNotif={setShowNotif}
            showProfile={showProfile}
            setShowProfile={setShowProfile}
          />

          {/* Main */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 main-div">
            <Outlet />
          </div>
        </div>

        {/* Material Design 3 Mobile-Only Bottom Navigation Bar & More Sheet */}
        <M3BottomNav role={user.role} onOpenMore={() => setMoreMenuOpen(true)} />
        <M3MoreMenuSheet
          open={moreMenuOpen}
          onClose={() => setMoreMenuOpen(false)}
          menu={menu}
        />

      </div>
    </div>
  );
};
