import { io } from "socket.io-client";
import { API_BASE_URL } from "../api/http";

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(API_BASE_URL, {
      transports: ["polling", "websocket"],
      autoConnect: false,

      //  pojačan reconnect
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 600,
      reconnectionDelayMax: 3000,
      timeout: 10000,
    });

    // listener-i SAMO jednom
    socket.on("connect", () => console.log("[WS] connected", socket.id));
    socket.on("connect_error", (err) =>
      console.log("[WS] connect_error", err?.message || err)
    );
    socket.on("disconnect", (reason) =>
      console.log("[WS] disconnected", reason)
    );
  }
  return socket;
}

export function connectSocket() {
  const s = getSocket();
  console.log("[WS] connectSocket called. connected?", s.connected);
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket() {
  if (socket && socket.connected) socket.disconnect();
}
