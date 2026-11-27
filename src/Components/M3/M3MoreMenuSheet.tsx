import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { M3BottomSheet } from "./M3BottomSheet";

interface MenuItem {
  name: string;
  icon: React.ElementType;
  path?: string;
  children?: {
    name: string;
    path?: string;
    icon?: React.ElementType;
  }[];
}

interface M3MoreMenuSheetProps {
  open: boolean;
  onClose: () => void;
  menu: MenuItem[];
}

export const M3MoreMenuSheet: React.FC<M3MoreMenuSheetProps> = ({ open, onClose, menu }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleGo = (path?: string) => {
    if (!path) return;
    navigate(path);
    onClose();
  };

  return (
    <M3BottomSheet open={open} onClose={onClose} title="All Modules & Navigation">
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {menu.map((item) => {
          const Icon = item.icon;
          if (item.children && item.children.length > 0) {
            return (
              <div
                key={item.name}
                style={{
                  background: "var(--md-sys-color-surface-container, #f1f5f9)",
                  borderRadius: 16,
                  padding: "10px 12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    color: "var(--md-sys-color-on-surface-variant, #475569)",
                    padding: "2px 4px",
                  }}
                >
                  <Icon size={15} />
                  <span>{item.name}</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  {item.children.map((sub) => {
                    const SubIcon = sub.icon || Icon;
                    const active = location.pathname === sub.path;
                    return (
                      <button
                        key={sub.name}
                        type="button"
                        onClick={() => handleGo(sub.path)}
                        style={{
                          minHeight: 46,
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "8px 10px",
                          borderRadius: 12,
                          border: "1px solid var(--md-sys-color-outline-variant, #e2e8f0)",
                          background: active
                            ? "var(--md-sys-color-primary-container, #e0e7ff)"
                            : "var(--md-sys-color-surface-container-low, #ffffff)",
                          color: active
                            ? "var(--md-sys-color-on-primary-container, #1e1b4b)"
                            : "var(--md-sys-color-on-surface, #0f172a)",
                          fontSize: 12,
                          fontWeight: active ? 700 : 600,
                          textAlign: "left",
                          cursor: "pointer",
                        }}
                      >
                        <SubIcon size={15} style={{ flexShrink: 0 }} />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {sub.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          const active = location.pathname === item.path;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => handleGo(item.path)}
              style={{
                minHeight: 50,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                borderRadius: 14,
                border: "1px solid var(--md-sys-color-outline-variant, #e2e8f0)",
                background: active
                  ? "var(--md-sys-color-primary-container, #e0e7ff)"
                  : "var(--md-sys-color-surface-container-low, #ffffff)",
                color: active
                  ? "var(--md-sys-color-on-primary-container, #1e1b4b)"
                  : "var(--md-sys-color-on-surface, #0f172a)",
                fontSize: 14,
                fontWeight: active ? 700 : 600,
                cursor: "pointer",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Icon size={18} />
                <span>{item.name}</span>
              </span>
              <ChevronRight size={16} opacity={0.5} />
            </button>
          );
        })}
      </div>
    </M3BottomSheet>
  );
};
