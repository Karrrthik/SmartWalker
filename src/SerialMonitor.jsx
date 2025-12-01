// src/SerialMonitor.jsx
import { useEffect, useRef } from "react";

export default function SerialMonitor({ serialLog }) {
  const logEndRef = useRef(null);

  useEffect(() => {
    // Auto-scroll to bottom when new logs arrive
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [serialLog]);

  return (
    <div
      style={{
        background: "#1f2933",
        border: "1px solid #9ca3af",
        borderRadius: 8,
        padding: 12,
        height: 400,
        overflowY: "auto",
        fontFamily: "monospace",
        fontSize: 11,
        color: "#f9fafb",
        width: "100%",
      }}
    >
      <div style={{ marginBottom: 8, fontWeight: 600, color: "#9ca3af" }}>
        Serial Monitor
      </div>
      {serialLog.length === 0 ? (
        <div style={{ color: "#6b7280", fontStyle: "italic" }}>
          Waiting for data...
        </div>
      ) : (
        serialLog.map((line, index) => (
          <div key={index} style={{ marginBottom: 2 }}>
            {line}
          </div>
        ))
      )}
      <div ref={logEndRef} />
    </div>
  );
}
