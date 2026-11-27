import React from "react";
import { useNavigate } from "react-router-dom";
import "./M3BottomNav.css";

interface M3FabProps {
  icon: React.ReactNode;
  label?: string;
  onClick?: () => void;
  to?: string;
  ariaLabel?: string;
}

/**
 * Material Design 3 Floating Action Button (Mobile-only < 768px)
 */
export const M3Fab: React.FC<M3FabProps> = ({ icon, label, onClick, to, ariaLabel }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (to) {
      navigate(to);
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <button
      type="button"
      className={`m3-fab ${label ? "extended" : ""}`}
      onClick={handleClick}
      aria-label={ariaLabel || label || "Create"}
    >
      {icon}
      {label && <span>{label}</span>}
    </button>
  );
};
