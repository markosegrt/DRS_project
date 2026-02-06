import { io } from "socket.io-client";
import { API_BASE_URL } from "../api/http";

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(`${API_BASE_URL}/ws`, {
      transports: ["polling", "websocket"],
      autoConnect: false,
    });
  }
  return socket;
}

export function connectSocket() {
  const s = getSocket();

  console.log("[WS] connectSocket called. connected?", s.connected);

  s.on("connect", () => console.log("[WS] connected", s.id));
  s.on("connect_error", (err) => console.log("[WS] connect_error", err?.message || err));
  s.on("disconnect", (reason) => console.log("[WS] disconnected", reason));

  if (!s.connected) s.connect();
  return s;
}


export function disconnectSocket() {
  if (socket && socket.connected) socket.disconnect();
}
