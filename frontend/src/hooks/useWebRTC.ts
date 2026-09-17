// frontend/src/hooks/useWebRTC.ts
import { useState, useEffect, useRef, useCallback } from "react";
import { Socket, io } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL &&
  import.meta.env.VITE_SOCKET_URL !== "https://your-backend-domain"
    ? import.meta.env.VITE_SOCKET_URL
    : window.location.hostname === "localhost"
    ? "http://localhost:3000"
    : window.location.origin;

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" }
  ]
};

interface UseWebRTCProps {
  name: string;
  localAudioTrack: MediaStreamTrack | null;
  localVideoTrack: MediaStreamTrack | null;
  onMessageReceived?: (message: string, timestamp: number) => void;
  onTypingStatusChange?: (isTyping: boolean) => void;
}

export const useWebRTC = ({
  name,
  localAudioTrack,
  localVideoTrack,
  onMessageReceived,
  onTypingStatusChange
}: UseWebRTCProps) => {
  const [lobby, setLobby] = useState(true);
  const [partnerLeft, setPartnerLeft] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<number>(1);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [partnerName, setPartnerName] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dataChannelRef = useRef<RTCDataChannel | null>(null);
  const videoSenderRef = useRef<RTCRtpSender | null>(null);
  const audioSenderRef = useRef<RTCRtpSender | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const activeRoomIdRef = useRef<string | null>(null);

  // Keep latest tracks in ref to avoid re-binding socket effect unnecessarily
  const localVideoTrackRef = useRef(localVideoTrack);
  localVideoTrackRef.current = localVideoTrack;
  const localAudioTrackRef = useRef(localAudioTrack);
  localAudioTrackRef.current = localAudioTrack;

  // Fully cleanup WebRTC connection for this call
  const cleanupConnection = useCallback(() => {
    if (dataChannelRef.current) {
      try {
        dataChannelRef.current.close();
      } catch (err) {
        // ignore
      }
      dataChannelRef.current = null;
    }

    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch (err) {
        // ignore
      }
      pcRef.current = null;
    }

    videoSenderRef.current = null;
    audioSenderRef.current = null;
    pendingCandidatesRef.current = [];
    activeRoomIdRef.current = null;
    setCurrentRoomId(null);
    setPartnerTyping(false);
    setPartnerName(null);

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
  }, []);

  // Flush any buffered candidates once remote description is set
  const processPendingCandidates = async (pc: RTCPeerConnection) => {
    while (pendingCandidatesRef.current.length > 0) {
      const cand = pendingCandidatesRef.current.shift();
      if (cand) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(cand));
        } catch (e) {
          console.warn("Error adding queued ICE candidate:", e);
        }
      }
    }
  };

  // Bind DataChannel events for instant P2P messaging & typing
  const setupDataChannelEvents = (dc: RTCDataChannel) => {
    dataChannelRef.current = dc;
    dc.onopen = () => {
      try {
        if (name && name.trim()) {
          dc.send(JSON.stringify({ type: "identity", name: name.trim() }));
        }
      } catch (e) {
        // ignore
      }
    };
    dc.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "identity" && typeof data.name === "string" && data.name.trim()) {
          setPartnerName(data.name.trim());
        } else if (data.type === "chat") {
          onMessageReceived?.(data.message, data.timestamp || Date.now());
        } else if (data.type === "typing") {
          setPartnerTyping(Boolean(data.isTyping));
          onTypingStatusChange?.(Boolean(data.isTyping));
        }
      } catch (e) {
        // Fallback if plain text
        onMessageReceived?.(event.data, Date.now());
      }
    };
  };

  // Helper to initialize peer connection with tracks and listeners
  const createPeerConnection = (roomId: string, socket: Socket) => {
    if (pcRef.current) {
      cleanupConnection();
    }

    const pc = new RTCPeerConnection(RTC_CONFIG);
    pcRef.current = pc;
    activeRoomIdRef.current = roomId;
    setCurrentRoomId(roomId);

    // Attach local media tracks
    if (localVideoTrackRef.current) {
      videoSenderRef.current = pc.addTrack(localVideoTrackRef.current);
    }
    if (localAudioTrackRef.current) {
      audioSenderRef.current = pc.addTrack(localAudioTrackRef.current);
    }

    // Direct, zero-delay remote stream attachment
    pc.ontrack = (event) => {
      console.log("Remote track received:", event.track.kind);
      if (remoteVideoRef.current) {
        if (event.streams && event.streams[0]) {
          remoteVideoRef.current.srcObject = event.streams[0];
        } else {
          let stream = remoteVideoRef.current.srcObject as MediaStream | null;
          if (!stream) {
            stream = new MediaStream();
            remoteVideoRef.current.srcObject = stream;
          }
          stream.addTrack(event.track);
        }
        remoteVideoRef.current.play().catch(() => {});
      }
    };

    // ICE Candidate exchange
    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit("add-ice-candidate", {
          candidate: event.candidate,
          roomId
        });
      }
    };

    // Connection state monitoring
    pc.onconnectionstatechange = () => {
      console.log("WebRTC Connection State:", pc.connectionState);
      if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
        setPartnerLeft(true);
      }
    };

    return pc;
  };

  // Skipping / Next partner
  const handleNext = useCallback(() => {
    cleanupConnection();
    setPartnerLeft(false);
    setLobby(true);

    if (socketRef.current) {
      socketRef.current.emit("next");
    }
  }, [cleanupConnection]);

  // Nudity report & disconnect
  const handleNudityDetected = useCallback(() => {
    cleanupConnection();
    setPartnerLeft(true);
    setLobby(false);

    if (socketRef.current) {
      socketRef.current.emit("nudity-detected");
    }
  }, [cleanupConnection]);

  // Send message via DataChannel (P2P) with Socket fallback
  const sendMessage = useCallback(
    (message: string) => {
      if (!message.trim()) return;

      const payload = {
        type: "chat",
        message,
        timestamp: Date.now()
      };

      let sentViaDataChannel = false;
      if (
        dataChannelRef.current &&
        dataChannelRef.current.readyState === "open"
      ) {
        try {
          dataChannelRef.current.send(JSON.stringify(payload));
          sentViaDataChannel = true;
        } catch (err) {
          console.warn("Failed sending over DataChannel, falling back to socket:", err);
        }
      }

      if (!sentViaDataChannel && socketRef.current && activeRoomIdRef.current) {
        socketRef.current.emit("send-message", {
          message,
          roomId: activeRoomIdRef.current
        });
      }
    },
    []
  );

  // Send typing status
  const sendTyping = useCallback((isTyping: boolean) => {
    if (dataChannelRef.current && dataChannelRef.current.readyState === "open") {
      try {
        dataChannelRef.current.send(
          JSON.stringify({ type: "typing", isTyping })
        );
        return;
      } catch (err) {
        // fallback
      }
    }

    if (socketRef.current && activeRoomIdRef.current) {
      socketRef.current.emit("typing", {
        isTyping,
        roomId: activeRoomIdRef.current
      });
    }
  }, []);

  // Seamlessly replace outgoing video track (for face masks / blur) without reconnecting
  const replaceOutgoingVideoTrack = useCallback(async (track: MediaStreamTrack) => {
    localVideoTrackRef.current = track;
    if (videoSenderRef.current) {
      try {
        await videoSenderRef.current.replaceTrack(track);
        console.log("Outgoing video track replaced seamlessly");
      } catch (error) {
        console.error("Failed to replace outgoing video track:", error);
      }
    }
  }, []);

  // Seamlessly replace outgoing audio track
  const replaceOutgoingAudioTrack = useCallback(async (track: MediaStreamTrack) => {
    localAudioTrackRef.current = track;
    if (audioSenderRef.current) {
      try {
        await audioSenderRef.current.replaceTrack(track);
      } catch (error) {
        console.error("Failed to replace outgoing audio track:", error);
      }
    }
  }, []);

  // Main Socket & Signaling lifecycle
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      query: { name: name || "Stranger" },
      auth: { name: name || "Stranger" },
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Connected to signaling server with ID:", socket.id);
      if (name && name.trim()) {
        socket.emit("set-name", { name: name.trim() });
      }
    });

    socket.on("online-count", ({ count }: { count: number }) => {
      if (typeof count === "number") {
        setOnlineUsers(count);
      }
    });

    socket.on("lobby", () => {
      console.log("In lobby waiting for match...");
      setLobby(true);
      setPartnerLeft(false);
      setPartnerName(null);
    });

    // Match Found / Offer Initiation
    socket.on("send-offer", async ({ roomId, initiator, partnerName: remoteName }: { roomId: string; initiator?: boolean; partnerName?: string }) => {
      console.log("Room assigned:", roomId, "Initiator:", initiator, "Partner:", remoteName);
      setLobby(false);
      setPartnerLeft(false);
      if (remoteName && typeof remoteName === "string") {
        setPartnerName(remoteName);
      }

      const pc = createPeerConnection(roomId, socket);

      // User 1 is initiator (creates DataChannel and Offer)
      if (initiator !== false) {
        const dc = pc.createDataChannel("chat");
        setupDataChannelEvents(dc);

        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit("offer", {
            roomId,
            sdp: offer.sdp
          });
        } catch (err) {
          console.error("Error creating WebRTC offer:", err);
        }
      } else {
        // User 2 listens for DataChannel
        pc.ondatachannel = (e) => {
          setupDataChannelEvents(e.channel);
        };
      }
    });

    // Handle incoming Offer (Receiver side)
    socket.on("offer", async ({ roomId, sdp }: { roomId: string; sdp: string }) => {
      console.log("Received remote offer for room:", roomId);
      setLobby(false);
      setPartnerLeft(false);

      let pc = pcRef.current;
      if (!pc || activeRoomIdRef.current !== roomId) {
        pc = createPeerConnection(roomId, socket);
        pc.ondatachannel = (e) => {
          setupDataChannelEvents(e.channel);
        };
      }

      try {
        await pc.setRemoteDescription(new RTCSessionDescription({ type: "offer", sdp }));
        await processPendingCandidates(pc);

        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.emit("answer", {
          roomId,
          sdp: answer.sdp
        });
      } catch (err) {
        console.error("Error handling incoming offer:", err);
      }
    });

    // Handle incoming Answer (Initiator side)
    socket.on("answer", async ({ roomId, sdp }: { roomId: string; sdp: string }) => {
      console.log("Received remote answer for room:", roomId);
      const pc = pcRef.current;
      if (pc) {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription({ type: "answer", sdp }));
          await processPendingCandidates(pc);
        } catch (err) {
          console.error("Error applying remote answer:", err);
        }
      }
    });

    // Handle ICE Candidates
    socket.on("add-ice-candidate", async ({ candidate }: { candidate: RTCIceCandidateInit }) => {
      const pc = pcRef.current;
      if (pc && pc.remoteDescription && pc.remoteDescription.type) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.warn("Error adding remote ICE candidate:", err);
        }
      } else {
        // Queue until remote description is set
        pendingCandidatesRef.current.push(candidate);
      }
    });

    // Socket fallback for chat messages
    socket.on("receive-message", ({ message, timestamp }: { message: string; timestamp: number }) => {
      onMessageReceived?.(message, timestamp);
    });

    // Typing event
    socket.on("partner-typing", ({ isTyping }: { isTyping: boolean }) => {
      setPartnerTyping(Boolean(isTyping));
      onTypingStatusChange?.(Boolean(isTyping));
    });

    // Partner Left
    socket.on("user-left", () => {
      console.log("Partner clicked Next or left");
      cleanupConnection();
      setPartnerLeft(true);
      setLobby(false);
    });

    // Partner Disconnected
    socket.on("user-disconnected", () => {
      console.log("Partner disconnected");
      cleanupConnection();
      setPartnerLeft(true);
      setLobby(false);
    });

    // Partner Nudity Warning
    socket.on("partner-nudity-detected", () => {
      console.log("Partner removed due to inappropriate content");
      cleanupConnection();
      setPartnerLeft(true);
      setLobby(false);
    });

    return () => {
      cleanupConnection();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [name, cleanupConnection]);

  return {
    lobby,
    partnerLeft,
    currentRoomId,
    onlineUsers,
    partnerTyping,
    partnerName,
    remoteVideoRef,
    handleNext,
    handleNudityDetected,
    sendMessage,
    sendTyping,
    replaceOutgoingVideoTrack,
    replaceOutgoingAudioTrack,
    isConnected: !lobby && !partnerLeft
  };
};