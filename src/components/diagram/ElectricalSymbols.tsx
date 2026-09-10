import React from "react";
import { SymbolType } from "../../types";

interface SymbolProps {
  type: SymbolType;
  state?: "closed" | "open" | "energized" | "tripped";
  width?: number;
  height?: number;
  color?: string;
}

export const ElectricalSymbolRenderer: React.FC<SymbolProps> = ({
  type,
  state = "closed",
  width = 60,
  height = 60,
  color = "currentColor",
}) => {
  const isEnergized = state === "energized" || state === "closed";
  const strokeColor = isEnergized ? "#3b82f6" : "#64748b";

  switch (type) {
    case "power_source":
      return (
        <svg width={width} height={height} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="30" cy="30" r="22" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M18 30 C22 20, 26 20, 30 30 C34 40, 38 40, 42 30" stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      );

    case "motor_breaker":
    case "circuit_breaker":
      return (
        <svg width={width} height={height} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="30" y1="5" x2="30" y2="18" stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="30" cy="20" r="3" fill={strokeColor} />
          {state === "open" ? (
            <line x1="30" y1="20" x2="44" y2="36" stroke="#ef4444" strokeWidth="2.5" />
          ) : (
            <line x1="30" y1="20" x2="30" y2="40" stroke={strokeColor} strokeWidth="2.5" />
          )}
          <circle cx="30" cy="40" r="3" fill={strokeColor} />
          <line x1="30" y1="42" x2="30" y2="55" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M22 28 L28 32" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      );

    case "contactor_no":
      return (
        <svg width={width} height={height} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="30" y1="5" x2="30" y2="20" stroke={strokeColor} strokeWidth="2.5" />
          <line x1="20" y1="20" x2="40" y2="20" stroke={strokeColor} strokeWidth="2.5" />
          {state === "open" ? (
            <line x1="20" y1="24" x2="40" y2="34" stroke="#eab308" strokeWidth="2.5" />
          ) : (
            <line x1="20" y1="36" x2="40" y2="36" stroke={strokeColor} strokeWidth="2.5" />
          )}
          <line x1="20" y1="40" x2="40" y2="40" stroke={strokeColor} strokeWidth="2.5" />
          <line x1="30" y1="40" x2="30" y2="55" stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      );

    case "thermal_relay":
      return (
        <svg width={width} height={height} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="30" y1="5" x2="30" y2="20" stroke={strokeColor} strokeWidth="2.5" />
          <rect x="20" y="20" width="20" height="20" rx="3" stroke={strokeColor} strokeWidth="2.5" />
          <path d="M25 25 L35 35 M35 25 L25 35" stroke={strokeColor} strokeWidth="1.5" />
          <line x1="30" y1="40" x2="30" y2="55" stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      );

    case "motor_ac":
      return (
        <svg width={width} height={height} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="30" cy="30" r="22" stroke={strokeColor} strokeWidth="2.5" />
          <text x="30" y="36" textAnchor="middle" fill={strokeColor} fontSize="16" fontWeight="bold">
            M
          </text>
          <text x="30" y="46" textAnchor="middle" fill={strokeColor} fontSize="9" fontWeight="bold">
            3~
          </text>
        </svg>
      );

    default:
      return (
        <svg width={width} height={height} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="15" y="15" width="30" height="30" rx="4" stroke={strokeColor} strokeWidth="2" />
          <line x1="30" y1="5" x2="30" y2="15" stroke={strokeColor} strokeWidth="2" />
          <line x1="30" y1="45" x2="30" y2="55" stroke={strokeColor} strokeWidth="2" />
        </svg>
      );
  }
};
