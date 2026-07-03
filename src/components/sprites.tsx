/** Small inline pixel sprites (crisp-edged SVG). Reused across scenes. */
import type { CSSProperties } from "react";

const crisp = { shapeRendering: "crispEdges" as const };

export function Cloud({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 12" width="120" height="60" className={className} style={style} {...crisp}>
      <rect x="6" y="4" width="12" height="6" fill="#fff8e8" />
      <rect x="3" y="6" width="18" height="4" fill="#fff8e8" />
      <rect x="9" y="2" width="7" height="3" fill="#fff8e8" />
      <rect x="3" y="9" width="18" height="1" fill="#e6cfa3" />
    </svg>
  );
}

export function Bird({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 12 6" width="36" height="18" className={className} style={style} {...crisp}>
      <rect x="0" y="2" width="3" height="1" fill="#3a2e2a" />
      <rect x="2" y="3" width="2" height="1" fill="#3a2e2a" />
      <rect x="4" y="4" width="4" height="1" fill="#3a2e2a" />
      <rect x="8" y="3" width="2" height="1" fill="#3a2e2a" />
      <rect x="9" y="2" width="3" height="1" fill="#3a2e2a" />
    </svg>
  );
}

export function Butterfly({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 9 8" width="22" height="20" className={className} style={style} {...crisp}>
      <rect x="4" y="1" width="1" height="6" fill="#3a2e2a" />
      <rect x="1" y="1" width="3" height="2" fill="#f5a97f" />
      <rect x="5" y="1" width="3" height="2" fill="#f5a97f" />
      <rect x="0" y="3" width="4" height="3" fill="#d96c8b" />
      <rect x="5" y="3" width="4" height="3" fill="#d96c8b" />
      <rect x="1" y="4" width="1" height="1" fill="#fff8e8" />
      <rect x="7" y="4" width="1" height="1" fill="#fff8e8" />
    </svg>
  );
}

export function Tree({ className = "", style, size = 96 }: { className?: string; style?: CSSProperties; size?: number }) {
  return (
    <svg viewBox="0 0 16 20" width={size} height={(size * 20) / 16} className={className} style={style} {...crisp}>
      <rect x="7" y="13" width="2" height="7" fill="#8a6244" />
      <rect x="7" y="13" width="1" height="7" fill="#5c4433" />
      <rect x="4" y="3" width="8" height="3" fill="#7bb661" />
      <rect x="2" y="5" width="12" height="5" fill="#4f8a44" />
      <rect x="3" y="9" width="10" height="4" fill="#356b34" />
      <rect x="5" y="2" width="4" height="2" fill="#a8d68a" />
      <rect x="4" y="6" width="2" height="2" fill="#a8d68a" />
      <rect x="10" y="8" width="2" height="2" fill="#7bb661" />
    </svg>
  );
}

export function Bush({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 16 8" width="80" height="40" className={className} style={style} {...crisp}>
      <rect x="2" y="3" width="12" height="5" fill="#4f8a44" />
      <rect x="0" y="5" width="16" height="3" fill="#356b34" />
      <rect x="4" y="2" width="3" height="2" fill="#7bb661" />
      <rect x="9" y="2" width="3" height="2" fill="#7bb661" />
      <rect x="6" y="4" width="1" height="1" fill="#a8d68a" />
      <rect x="10" y="5" width="1" height="1" fill="#a8d68a" />
    </svg>
  );
}

export function Flower({ color = "#d96c8b", className = "", style }: { color?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 6 8" width="16" height="22" className={className} style={style} {...crisp}>
      <rect x="2" y="4" width="1" height="4" fill="#4f8a44" />
      <rect x="1" y="1" width="3" height="3" fill={color} />
      <rect x="2" y="2" width="1" height="1" fill="#f7d36b" />
      <rect x="0" y="2" width="1" height="1" fill={color} />
      <rect x="4" y="2" width="1" height="1" fill={color} />
    </svg>
  );
}

export function Sun({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 16 16" width="84" height="84" className={className} style={style} {...crisp}>
      <rect x="5" y="3" width="6" height="10" fill="#f7d36b" />
      <rect x="3" y="5" width="10" height="6" fill="#f7d36b" />
      <rect x="6" y="2" width="4" height="1" fill="#f5a97f" />
      <rect x="6" y="13" width="4" height="1" fill="#f5a97f" />
      <rect x="2" y="6" width="1" height="4" fill="#f5a97f" />
      <rect x="13" y="6" width="1" height="4" fill="#f5a97f" />
    </svg>
  );
}

export function Moon({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 16 16" width="72" height="72" className={className} style={style} {...crisp}>
      <rect x="5" y="2" width="7" height="12" fill="#fff8e8" />
      <rect x="3" y="4" width="9" height="8" fill="#fff8e8" />
      <rect x="3" y="4" width="5" height="8" fill="#cfd8ff" />
      <rect x="8" y="6" width="2" height="2" fill="#e6cfa3" />
      <rect x="6" y="9" width="2" height="2" fill="#e6cfa3" />
    </svg>
  );
}
