import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io, type Socket } from "socket.io-client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { API_URL } from "@/lib/api";
import type { AppNotification } from "@/types/api";

/** Socket.IO lives at the API's origin (http://localhost:5000), not under /api/v1. */
const SOCKET_URL = new URL(API_URL).origin;

/**
 * Keeps one socket open while a user is signed in. Each live notification refreshes the
 * bell and any data it affects (bookings, stats), and shows a toast.
 */
export function RealtimeBridge() {
  const { user } = useAuth();
  const qc = useQueryClient();

  useEffect(() => {
    if (!user) return;
    // the httpOnly session cookie is sent with the handshake
    const socket: Socket = io(SOCKET_URL, { withCredentials: true, transports: ["websocket", "polling"] });

    socket.on("notification", (n: AppNotification) => {
      qc.invalidateQueries({ queryKey: ["notifications"] });
      if (n.type.startsWith("booking_")) {
        qc.invalidateQueries({ queryKey: ["bookings"] });
        qc.invalidateQueries({ queryKey: ["stats"] });
      }
      if (n.type === "user_registered") qc.invalidateQueries({ queryKey: ["users"] });
      toast(n.title, {
        description: n.message,
        action: n.link ? { label: "View", onClick: () => window.location.assign(n.link!) } : undefined,
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user, qc]);

  return null;
}
