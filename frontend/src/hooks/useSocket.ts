"use client";

import { useEffect, useRef } from "react";
import { getSocket, joinShopRoom, leaveShopRoom, joinUserRoom } from "@/lib/socket";
import type { Socket } from "socket.io-client";

/**
 * Hook to join a shop room and listen for real-time events.
 * Automatically cleans up on unmount.
 */
export function useShopSocket(
  shopId: string | undefined,
  handlers: {
    onNewOrder?: (data: any) => void;
    onNewMessage?: (data: any) => void;
  }
) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!shopId) return;

    const socket = getSocket();
    socketRef.current = socket;
    joinShopRoom(shopId);

    if (handlers.onNewOrder) {
      socket.on("new_order", handlers.onNewOrder);
    }
    if (handlers.onNewMessage) {
      socket.on("new_message", handlers.onNewMessage);
    }

    return () => {
      if (handlers.onNewOrder) socket.off("new_order", handlers.onNewOrder);
      if (handlers.onNewMessage) socket.off("new_message", handlers.onNewMessage);
      leaveShopRoom(shopId);
    };
  }, [shopId]);
}

/**
 * Hook to join a user room and listen for personal order updates.
 * Automatically cleans up on unmount.
 */
export function useUserSocket(
  userId: string | undefined,
  handlers: {
    onOrderStatusUpdated?: (data: any) => void;
  }
) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!userId) return;

    const socket = getSocket();
    socketRef.current = socket;
    joinUserRoom(userId);

    if (handlers.onOrderStatusUpdated) {
      socket.on("order_status_updated", handlers.onOrderStatusUpdated);
    }

    return () => {
      if (handlers.onOrderStatusUpdated) {
        socket.off("order_status_updated", handlers.onOrderStatusUpdated);
      }
    };
  }, [userId]);
}

