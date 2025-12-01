// src/ForceQuadrantView.jsx
import React from "react";

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

export default function ForceQuadrantView({ forces }) {
  // forces = { tl, tr, bl, br } in any units
  const { tl, tr, bl, br } = forces;

  // Normalize forces to [0, 1] relative to the max
  const max = Math.max(tl, tr, bl, br, 1e-6);
  const fTL = clamp01(tl / max);
  const fTR = clamp01(tr / max);
  const fBL = clamp01(bl / max);
  const fBR = clamp01(br / max);

  // Compute center-of-load (just for the dot)
  const sum = tl + tr + bl + br || 1;
  const cx =
    (tl * 25 + tr * 75 + bl * 25 + br * 75) / sum; // 0–100 space
  const cy =
    (tl * 25 + tr * 25 + bl * 75 + br * 75) / sum;

  // Base opacity mapping (kept simple)
  const baseOpacity = 0.05;
  const scaleOpacity = 0.95;
  const opTL = baseOpacity + scaleOpacity * fTL;
  const opTR = baseOpacity + scaleOpacity * fTR;
  const opBL = baseOpacity + scaleOpacity * fBL;
  const opBR = baseOpacity + scaleOpacity * fBR;

  return (
    <div style={{ width: "100%", maxWidth: 600 }}>
      <svg
        viewBox="0 0 100 100"
        style={{
          width: "100%",
          height: "auto",
          borderRadius: 12,
          border: "1px solid #ddd",
          background: "#f9fafb",
        }}
      >
        {/* Quadrants */}
        {/* Top-left */}
        <rect
          x="0"
          y="0"
          width="50"
          height="50"
          fill="#4f46e5"
          fillOpacity={opTL}
        />
        {/* Top-right */}
        <rect
          x="50"
          y="0"
          width="50"
          height="50"
          fill="#4f46e5"
          fillOpacity={opTR}
        />
        {/* Bottom-left */}
        <rect
          x="0"
          y="50"
          width="50"
          height="50"
          fill="#4f46e5"
          fillOpacity={opBL}
        />
        {/* Bottom-right */}
        <rect
          x="50"
          y="50"
          width="50"
          height="50"
          fill="#4f46e5"
          fillOpacity={opBR}
        />

        {/* Crosshair */}
        <line
          x1="50"
          y1="0"
          x2="50"
          y2="100"
          stroke="#111827"
          strokeWidth="0.5"
          strokeOpacity="0.4"
        />
        <line
          x1="0"
          y1="50"
          x2="100"
          y2="50"
          stroke="#111827"
          strokeWidth="0.5"
          strokeOpacity="0.4"
        />

        {/* Border */}
        <rect
          x="0.5"
          y="0.5"
          width="99"
          height="99"
          fill="none"
          stroke="#9ca3af"
          strokeWidth="0.8"
          strokeOpacity="0.8"
        />

        {/* Center-of-load dot */}
        <circle
          cx={cx}
          cy={cy}
          r="3"
          fill="#111827"
          fillOpacity="0.9"
        />

        {/* Labels for each quadrant */}
        <text
          x="25"
          y="25"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="8"
          fill="#111827"
          fontWeight="600"
        >
          FL
        </text>
        <text
          x="75"
          y="25"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="8"
          fill="#111827"
          fontWeight="600"
        >
          FR
        </text>
        <text
          x="25"
          y="75"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="8"
          fill="#111827"
          fontWeight="600"
        >
          BL
        </text>
        <text
          x="75"
          y="75"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="8"
          fill="#111827"
          fontWeight="600"
        >
          BR
        </text>
      </svg>
    </div>
  );
}
