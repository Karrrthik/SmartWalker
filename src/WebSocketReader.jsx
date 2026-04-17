// src/WebSocketReader.jsx
import { useState, useEffect, useRef } from "react";

export default function WebSocketReader({ onDataReceived }) {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);

  const connectToWebSocket = () => {
    try {
      const ws = new WebSocket("ws://localhost:8765");
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setError(null);
        console.log("WebSocket connected");
      };

      ws.onmessage = (event) => {
        const line = event.data.trim();
        if (line) {
          parseData(line);
        }
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
        setError("WebSocket connection error");
      };

      ws.onclose = () => {
        setIsConnected(false);
        console.log("WebSocket disconnected");
      };
    } catch (err) {
      setError(err.message);
      console.error("WebSocket connection error:", err);
    }
  };

  const parseData = (data) => {
    try {
      // Expected format: {"timestamp":123,"topLeft":0-100,"topRight":0-100,"bottomLeft":0-100,"bottomRight":0-100}
      // Values are already normalized by the Python bridge
      const parsed = JSON.parse(data);
      
      if (parsed.topLeft !== undefined && parsed.topRight !== undefined &&
          parsed.bottomLeft !== undefined && parsed.bottomRight !== undefined) {
        
        onDataReceived({
          tl: parsed.topLeft,
          tr: parsed.topRight,
          bl: parsed.bottomLeft,
          br: parsed.bottomRight,
        });
      }
    } catch (err) {
      // Silently ignore parse errors
    }
  };

  const disconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  };

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  return (
    <div style={{ marginBottom: 16 }}>
      {!isConnected ? (
        <button
          onClick={connectToWebSocket}
          style={{
            padding: "8px 16px",
            background: "#4f46e5",
            color: "white",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          Connect to WebSocket
        </button>
      ) : (
        <button
          onClick={disconnect}
          style={{
            padding: "8px 16px",
            background: "#dc2626",
            color: "white",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          Disconnect
        </button>
      )}

      {error && (
        <div style={{ marginTop: 8, color: "#ef4444", fontSize: 12 }}>
          Error: {error}
        </div>
      )}

      {isConnected && (
        <div style={{ marginTop: 8, color: "#10b981", fontSize: 12 }}>
          ✓ Connected to ws://localhost:8765
        </div>
      )}
    </div>
  );
}
