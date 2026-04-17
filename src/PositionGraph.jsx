// src/PositionGraph.jsx
const WIDTH = 500;
const HEIGHT = 250;
const MAX_POINTS = 100;
const PADDING = { top: 8, right: 8, bottom: 20, left: 56 };

const innerW = WIDTH - PADDING.left - PADDING.right;
const innerH = HEIGHT - PADDING.top - PADDING.bottom;

export default function PositionGraph({ data, label, yTopLabel, yBottomLabel }) {
  // data: array of numbers in -1 to 0 range
  const points = data.slice(-MAX_POINTS);

  const yMin = -1;
  const yMax = 1;

  let polyline = null;
  if (points.length > 1) {
    const coords = points.map((val, i) => {
      const x = PADDING.left + (i / (MAX_POINTS - 1)) * innerW;
      const y = PADDING.top + innerH - ((val - yMin) / (yMax - yMin)) * innerH;
      return `${x},${y}`;
    });
    polyline = coords.join(" ");
  }

  // Y-axis tick values
  const yTicks = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, color: "#374151" }}>
        {label}
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{ width: "100%", height: "auto", display: "block", background: "#fff", borderRadius: 8, border: "1px solid #e5e7eb" }}
      >
        {/* Grid lines + Y labels */}
        {yTicks.map((tick) => {
          const y = PADDING.top + innerH - ((tick - yMin) / (yMax - yMin)) * innerH;
          return (
            <g key={tick}>
              <line
                x1={PADDING.left}
                y1={y}
                x2={PADDING.left + innerW}
                y2={y}
                stroke="#e5e7eb"
                strokeWidth="0.5"
              />
              <text
                x={PADDING.left - 4}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize="6"
                fill="#9ca3af"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Y axis direction labels — in the left margin, left of tick numbers */}
        {yTopLabel && (
          <text
            x={10}
            y={PADDING.top + 2}
            textAnchor="start"
            dominantBaseline="hanging"
            fontSize="10"
            fill="#6b7280"
          >
            ↑ {yTopLabel}
          </text>
        )}
        {yBottomLabel && (
          <text
            x={10}
            y={PADDING.top + innerH - 2}
            textAnchor="start"
            dominantBaseline="auto"
            fontSize="10"
            fill="#6b7280"
          >
            ↓ {yBottomLabel}
          </text>
        )}

        {/* X axis label */}
        <text
          x={PADDING.left + innerW / 2}
          y={HEIGHT - 4}
          textAnchor="middle"
          fontSize="10"
          fill="#9ca3af"
        >
          time →
        </text>

        {/* Data line */}
        {polyline && (
          <polyline
            points={polyline}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="1.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Current value dot */}
        {points.length > 0 && (() => {
          const val = points[points.length - 1];
          const x = PADDING.left + ((points.length - 1) / (MAX_POINTS - 1)) * innerW;
          const y = PADDING.top + innerH - ((val - yMin) / (yMax - yMin)) * innerH;
          return <circle cx={x} cy={y} r="2.5" fill="#4f46e5" />;
        })()}
      </svg>
    </div>
  );
}
