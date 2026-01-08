"use client";

import { useEffect, useRef, useState } from "react";

type SignalPayload = {
  from: string;
  signal: {
    sdp?: RTCSessionDescriptionInit;
    candidate?: RTCIceCandidateInit;
  };
};

export const useWebRTC = (
  socket: any,
  partnerId: string | null,
  initiator: boolean
) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!socket || !partnerId) return;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });

    pcRef.current = pc;

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      });

    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
        setConnected(true); // ✅ correct place
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("signal", {
          to: partnerId,
          signal: { candidate: event.candidate },
        });
      }
    };

    socket.on(
      "signal",
      async ({ from, signal }: SignalPayload) => {
        if (!pcRef.current) return;

        if (signal.sdp) {
          await pcRef.current.setRemoteDescription(signal.sdp);

          if (signal.sdp.type === "offer") {
            const answer = await pcRef.current.createAnswer();
            await pcRef.current.setLocalDescription(answer);
            socket.emit("signal", {
              to: from,
              signal: { sdp: answer },
            });
          }
        }

        if (signal.candidate) {
          await pcRef.current.addIceCandidate(signal.candidate);
        }
      }
    );

    if (initiator) {
      pc.createOffer().then((offer) => {
        pc.setLocalDescription(offer);
        socket.emit("signal", {
          to: partnerId,
          signal: { sdp: offer },
        });
      });
    }

    return () => {
      pc.close();
      socket.off("signal");
    };
  }, [socket, partnerId, initiator]);

  return {
    localVideoRef,
    remoteVideoRef,
    connected,
  };
};
