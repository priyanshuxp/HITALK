// src/lib/usePusherSignaling.ts
import { useEffect } from "react";
import { pusher } from "./pusherClient";

export const usePusherSignaling = (roomId: string, onSignal: (data: any) => void) => {
  useEffect(() => {
    if (!roomId) return;

    const channel = pusher.subscribe(roomId);

    channel.bind("signal", (data: any) => {
      onSignal(data);
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(roomId);
    };
  }, [roomId, onSignal]);
};
