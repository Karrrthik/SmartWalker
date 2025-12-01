// src/SerialMonitor.jsx
import { useEffect, useRef, useState } from "react";

export default function SerialMonitor({ serialLog, onSendData }) {
  const logEndRef = useRef(null);
  const containerRef = useRef(null);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    // Auto-scroll to bottom within the container only
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [serialLog]);

  const handleSend = () => {
    if (inputValue.trim() && onSendData) {
      onSendData(inputValue.trim());
      setInputValue("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  return (
    <div>
      <div
        ref={containerRef}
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
      
      {/* Input box for sending data */}
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type message to send..."
          style={{
            flex: 1,
            padding: "8px 12px",
            background: "#1f2933",
            border: "1px solid #9ca3af",
            borderRadius: 6,
            color: "#f9fafb",
            fontSize: 12,
            fontFamily: "monospace",
          }}
        />
        <button
          onClick={handleSend}
          disabled={!inputValue.trim()}
          style={{
            padding: "8px 16px",
            background: inputValue.trim() ? "#4f46e5" : "#6b7280",
            color: "white",
            border: "none",
            borderRadius: 6,
            cursor: inputValue.trim() ? "pointer" : "not-allowed",
            fontSize: 12,
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
