// src/SerialReader.jsx
import { useState, useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { LowPassFilter } from "./LowPassFilter";

const SerialReader = forwardRef(({ onDataReceived, onLogUpdate }, ref) => {
  const [port, setPort] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const [serialLog, setSerialLog] = useState([]);
  const readerRef = useRef(null);
  const writerRef = useRef(null);
  const keepReadingRef = useRef(true);
  const maxValueRef = useRef({ tl: 1, tr: 1, bl: 1, br: 1 }); // Track the maximum sensor value seen so far for each quadrant
  const logFileHandleRef = useRef(null); // File handle for logging
  const filtersRef = useRef({
    tl: new LowPassFilter(0.2),
    tr: new LowPassFilter(0.2),
    bl: new LowPassFilter(0.2),
    br: new LowPassFilter(0.2),
  }); // Low-pass filters for each quadrant

  const sendData = async (data) => {
    if (!port || !isConnected) return;
    
    try {
      const writer = port.writable.getWriter();
      writerRef.current = writer;
      await writer.write(new TextEncoder().encode(data + '\n'));
      writer.releaseLock();
      writerRef.current = null;
    } catch (err) {
      console.error("Error sending data:", err);
      setError(err.message);
    }
  };

  // Expose sendData to parent component
  useImperativeHandle(ref, () => ({
    sendData
  }));

  const connectToSerial = async () => {
    try {
      // Request a port and open a connection
      const selectedPort = await navigator.serial.requestPort();
      await selectedPort.open({ baudRate: 57600 });
      
      // Create log file
      await createLogFile();
      
      setPort(selectedPort);
      setIsConnected(true);
      setError(null);
      
      // Start reading data
      readSerialData(selectedPort);
    } catch (err) {
      setError(err.message);
      console.error("Serial connection error:", err);
    }
  };

  const readSerialData = async (serialPort) => {
    keepReadingRef.current = true;
    
    try {
      const textDecoder = new TextDecoderStream();
      const readableStreamClosed = serialPort.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;

      let buffer = "";

      while (keepReadingRef.current) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }
        
        // Append to buffer
        buffer += value;
        
        // Process complete lines (ending with \n)
        let lines = buffer.split('\n');
        buffer = lines.pop(); // Keep incomplete line in buffer
        
        for (let line of lines) {
          line = line.trim();
          if (line) {
            // Add to serial log display
            const newLog = [...serialLog.slice(-49), line]; // Keep last 50 lines
            setSerialLog(newLog);
            if (onLogUpdate) onLogUpdate(newLog);
            parseSerialData(line);
          }
        }
      }

      reader.releaseLock();
    } catch (err) {
      console.error("Read error:", err);
      setError(err.message);
    }
  };

  const createLogFile = async () => {
    try {
      const options = {
        suggestedName: `walker-data-${new Date().toISOString().replace(/[:.]/g, '-')}.csv`,
        types: [{
          description: 'CSV Files',
          accept: { 'text/csv': ['.csv'] },
        }],
      };
      
      const handle = await window.showSaveFilePicker(options);
      logFileHandleRef.current = handle;
      
      // Write header to file
      const writable = await handle.createWritable();
      await writable.write('timestamp,tl_raw,tr_raw,bl_raw,br_raw,tl_normalized,tr_normalized,bl_normalized,br_normalized\n');
      await writable.close();
    } catch (err) {
      console.error("Error creating log file:", err);
      // Continue without logging if user cancels or error occurs
    }
  };

  const logToFile = async (rawValues, normalizedValues) => {
    if (!logFileHandleRef.current) return;
    
    try {
      const writable = await logFileHandleRef.current.createWritable({ keepExistingData: true });
      const timestamp = new Date().toISOString();
      const line = `${timestamp},${rawValues.tl},${rawValues.tr},${rawValues.bl},${rawValues.br},${normalizedValues.tl.toFixed(2)},${normalizedValues.tr.toFixed(2)},${normalizedValues.bl.toFixed(2)},${normalizedValues.br.toFixed(2)}\n`;
      
      // Seek to end of file
      await writable.seek((await logFileHandleRef.current.getFile()).size);
      await writable.write(line);
      await writable.close();
    } catch (err) {
      console.error("Error writing to log file:", err);
    }
  };

  const parseSerialData = (data) => {
    try {
      // Expected format: "tl,tr,bl,br" or JSON like {"tl":20,"tr":40,"bl":10,"br":30}
      let rawValues = null;
      
      if (data.startsWith('{')) {
        // JSON format
        const parsed = JSON.parse(data);
        if (parsed.tl !== undefined && parsed.tr !== undefined && 
            parsed.bl !== undefined && parsed.br !== undefined) {
          rawValues = {
            tl: Math.max(0, Number(parsed.tl)),
            tr: Math.max(0, Number(parsed.tr)),
            bl: Math.max(0, Number(parsed.bl)),
            br: Math.max(0, Number(parsed.br)),
          };
        }
        // If format is invalid, silently ignore and keep old values
      } else {
        // CSV format: "tl,tr,bl,br"
        const values = data.split(',').map(v => parseFloat(v.trim()));
        if (values.length === 4 && values.every(v => !isNaN(v))) {
          rawValues = {
            tl: Math.max(0, values[0]),
            tr: Math.max(0, values[1]),
            bl: Math.max(0, values[2]),
            br: Math.max(0, values[3]),
          };
        }
        // If format is invalid, silently ignore and keep old values
      }
      
      if (rawValues) {
        // Update the max for each sensor independently (with buffer of 1)
        if (rawValues.tl > maxValueRef.current.tl) {
          maxValueRef.current.tl = rawValues.tl + 1;
        }
        if (rawValues.tr > maxValueRef.current.tr) {
          maxValueRef.current.tr = rawValues.tr + 1;
        }
        if (rawValues.bl > maxValueRef.current.bl) {
          maxValueRef.current.bl = rawValues.bl + 1;
        }
        if (rawValues.br > maxValueRef.current.br) {
          maxValueRef.current.br = rawValues.br + 1;
        }
        
        // Normalize to 0-100 range using each sensor's tracked maximum
        const normalizedValues = {
          tl: (rawValues.tl / maxValueRef.current.tl) * 100,
          tr: (rawValues.tr / maxValueRef.current.tr) * 100,
          bl: (rawValues.bl / maxValueRef.current.bl) * 100,
          br: (rawValues.br / maxValueRef.current.br) * 100,
        };
        
        // Log to file
        logToFile(rawValues, normalizedValues);
        
        onDataReceived(normalizedValues);
      }
    } catch (err) {
      // Silently ignore parse errors and keep old values
      // console.error("Parse error:", err);
    }
  };

  const disconnect = async () => {
    keepReadingRef.current = false;
    
    if (readerRef.current) {
      try {
        await readerRef.current.cancel();
      } catch (err) {
        console.error("Error canceling reader:", err);
      }
    }

    if (port) {
      try {
        await port.close();
      } catch (err) {
        console.error("Error closing port:", err);
      }
      setPort(null);
      setIsConnected(false);
    }
    
    // Clear log file reference and serial log
    logFileHandleRef.current = null;
    setSerialLog([]);
    if (onLogUpdate) onLogUpdate([]);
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
          onClick={connectToSerial}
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
          Connect to Arduino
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
          ✓ Connected to serial port
        </div>
      )}
    </div>
  );
});

export default SerialReader;
