// import { useState } from 'react'
import './App.css'

// src/App.jsx
import React, { useState, useRef } from "react";
import ForceQuadrantView from "./ForceQuadrantView";
import SerialReader from "./SerialReader";
import SerialMonitor from "./SerialMonitor";

export default function App() {
  const [forces, setForces] = useState({
    tl: 1,
    tr: 1,
    bl: 1,
    br: 1,
  });
  
  const [useSerial, setUseSerial] = useState(false);
  const [serialLog, setSerialLog] = useState([]);
  const serialReaderRef = useRef(null);

  function handleChange(quadrant, value) {
    setForces((prev) => ({
      ...prev,
      [quadrant]: Number(value),
    }));
  }
  
  function handleSerialData(data) {
    setForces(data);
  }

  function handleSendData(data) {
    if (serialReaderRef.current?.sendData) {
      serialReaderRef.current.sendData(data);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#111827",
        color: "#f9fafb",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        padding: "20px",
      }}
    >
      <div
        style={{
          background: "#1f2933",
          padding: 32,
          borderRadius: 16,
          boxShadow: "0 20px 40px rgba(0,0,0,0.35)",
          width: "100%",
        }}
      >
        <h1 style={{ fontSize: 20, marginBottom: 8 }}>
          Walker Load Balance
        </h1>
        <p
          style={{
            fontSize: 13,
            color: "#9ca3af",
            marginBottom: 16,
          }}
        >
          Visualizes relative force across 4 quadrants. Darker = more
          load. Dot shows overall center-of-load.
        </p>

        {/* Toggle between Serial and Manual mode */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={useSerial}
              onChange={(e) => setUseSerial(e.target.checked)}
              style={{ cursor: "pointer" }}
            />
            Use Serial Input from Arduino
          </label>
        </div>

        {useSerial && <SerialReader ref={serialReaderRef} onDataReceived={handleSerialData} onLogUpdate={setSerialLog} />}

        <ForceQuadrantView forces={forces} />

        <SerialMonitor serialLog={serialLog} onSendData={handleSendData} />

        {/* Quick sliders just for playing with it */}
        {!useSerial && (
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
    </div>
  );
}
