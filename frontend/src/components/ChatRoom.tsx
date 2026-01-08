"use client";

import { useEffect, useState } from "react";
import { connectSocket } from "../services/socket";
import { useWebRTC } from "../hooks/useWebRTC";

type PartnerFoundPayload = {
  partnerId: string;
  initiator: boolean;
};

export const ChatRoom = () => {
  const [socket, setSocket] = useState<any>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [initiator, setInitiator] = useState(false);
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    const s = connectSocket();
    setSocket(s);

    s.on("connect", () => setStatus("Connected"));
    s.on("waitingForPartner", () => setStatus("Waiting for partner..."));

    s.on(
      "partnerFound",
      ({ partnerId, initiator }: PartnerFoundPayload) => {
        setPartnerId(partnerId);
        setInitiator(initiator);
        setStatus("Partner found");
      }
    );

    s.emit("findPartner");

    return () => {
      s.disconnect();
    };
  }, []);

  const { localVideoRef, remoteVideoRef } = useWebRTC(
    socket,
    partnerId,
    initiator
  );

  return (
    <div className="flex flex-col items-center gap-4">
      <h2 className="font-semibold">{status}</h2>

      <div className="flex gap-6">
        <div className="flex flex-col items-center">
          <span className="text-sm mb-1">My Video</span>
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-56 h-40 bg-black rounded"
          />
        </div>

        <div className="flex flex-col items-center">
          <span className="text-sm mb-1">Partner Video</span>
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-56 h-40 bg-black rounded"
          />
        </div>
      </div>
    </div>
  );
};
