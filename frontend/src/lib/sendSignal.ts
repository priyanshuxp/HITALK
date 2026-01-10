// src/lib/sendSignal.ts
export const sendSignal = async (roomId: string, signal: any) => {
    await fetch("/api/pusher/send-signal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId, signal }),
    });
  };
  