// import { useState } from 'react'
import './App.css'

// src/App.jsx
import React, { useState, useEffect } from "react";
import ForceQuadrantView from "./ForceQuadrantView";
import WebSocketReader from "./WebSocketReader";
import PositionGraph from "./PositionGraph";

export default function App() {
  const [forces, setForces] = useState({
    tl: 1,
    tr: 1,
    bl: 1,
    br: 1,
  });
  
  // "manual" | "websocket"
  const [inputMode, setInputMode] = useState("manual");

  function handleChange(quadrant, value) {
    setForces((prev) => ({
      ...prev,
      [quadrant]: Number(value),
    }));
  }
  
  function handleData(data) {
    setForces(data);
  }

  // Compute center-of-load position, same formula as ForceQuadrantView
  // Raw values range 25–75 (quadrant centers), remap to 0–100 for graphs
  const { tl, tr, bl, br } = forces;
  const sum = tl + tr + bl + br || 1;
  const rawCx = (tl * 25 + tr * 75 + bl * 25 + br * 75) / sum;
  const rawCy = (tl * 25 + tr * 25 + bl * 75 + br * 75) / sum;
  const cx = Math.max(0, Math.min(100, (rawCx - 25) * 2));
  const cy = Math.max(0, Math.min(100, (rawCy - 25) * 2));

  // Map 0–100 to -1–1 for the position graphs
  const xNorm = (cx / 50) - 1;
  const yNorm = ((100 - cy) / 50) - 1;

  const [xHistory, setXHistory] = useState([xNorm]);
  const [yHistory, setYHistory] = useState([yNorm]);

  useEffect(() => {
    setXHistory((prev) => [...prev.slice(-99), xNorm]);
    setYHistory((prev) => [...prev.slice(-99), yNorm]);
  }, [forces]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, alignItems: "start" }}>
      <div>
      <h1 style={{ fontSize: 24 }}>Walker Load Balance</h1>
        <p
          style={{
            fontSize: 14,
            color: "#6b7280",
            marginBottom: 16,
          }}
        >
          Visualizes relative force across 4 quadrants. Darker = more
          load. Dot shows overall center-of-load.
        </p>

        {/* Toggle between input modes */}
        <div style={{ marginBottom: 16, display: "flex", gap: 16, fontSize: 13 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="radio"
              name="inputMode"
              value="manual"
              checked={inputMode === "manual"}
              onChange={(e) => setInputMode(e.target.value)}
              style={{ cursor: "pointer" }}
            />
            Manual
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="radio"
              name="inputMode"
              value="websocket"
              checked={inputMode === "websocket"}
              onChange={(e) => setInputMode(e.target.value)}
              style={{ cursor: "pointer" }}
            />
            WebSocket (BLE Bridge)
          </label>
        </div>

        {inputMode === "websocket" && (
          <WebSocketReader onDataReceived={handleData} />
        )}

        <ForceQuadrantView forces={forces} />

        {/* Quick sliders just for playing with it */}
        {inputMode === "manual" && (
          <div
            style={{
              marginTop: 16,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 8,
              fontSize: 12,
            }}
          >
          <label>
            TL: {forces.tl}
            <input
              type="range"
              min="0"
              max="100"
              value={forces.tl}
              onChange={(e) => handleChange("tl", e.target.value)}
              style={{ width: "100%" }}
            />
          </label>
          <label>
            TR: {forces.tr}
            <input
              type="range"
              min="0"
              max="100"
              value={forces.tr}
              onChange={(e) => handleChange("tr", e.target.value)}
              style={{ width: "100%" }}
            />
          </label>
          <label>
            BL: {forces.bl}
            <input
              type="range"
              min="0"
              max="100"
              value={forces.bl}
              onChange={(e) => handleChange("bl", e.target.value)}
              style={{ width: "100%" }}
            />
          </label>
          <label>
            BR: {forces.br}
            <input
              type="range"
              min="0"
              max="100"
              value={forces.br}
              onChange={(e) => handleChange("br", e.target.value)}
              style={{ width: "100%" }}
            />
          </label>
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingTop: 8 }}>
        <PositionGraph data={xHistory} label="X Position (left ↔ right)" yTopLabel="right" yBottomLabel="left" />
        <PositionGraph data={yHistory} label="Y Position (front ↔ back)" yTopLabel="front" yBottomLabel="back" />
      </div>
    </div>
  );
}
