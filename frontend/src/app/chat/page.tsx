"use client";

import { useEffect, useRef, useState } from "react";
import { pusher } from "@/lib/pusherClient";
import { usePusherSignaling } from "@/lib/usePusherSignaling";
import { sendSignal } from "@/lib/sendSignal";
import VideoBox from "@/components/VideoBox";
import BottomControls from "@/components/BottomControls";

type User = {
  id: string;
  paired: boolean;
  roomId?: string;
};

export default function ChatPage() {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  // 1️⃣ Get local media
  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then(setLocalStream)
      .catch(console.error);
  }, []);

  const me = pusher.connection.socket_id!;

  // 2️⃣ Automatic pairing logic
  const pairWithStranger = () => {
    if (partnerId) return; // already paired
    const unpaired = users.filter(u => !u.paired && u.id !== me);
    if (unpaired.length === 0) return; // no one to pair

    const partner = unpaired[Math.floor(Math.random() * unpaired.length)];
    const newRoomId = `room_${Date.now()}_${partner.id}`;

    // update global users state
    setUsers(prev =>
      prev.map(u =>
        u.id === me || u.id === partner.id
          ? { ...u, paired: true, roomId: newRoomId }
          : u
      )
    );

    setPartnerId(partner.id);
    setRoomId(newRoomId);
  };

  const leaveRoomAndNext = () => {
    // reset current user
    setUsers(prev =>
      prev.map(u =>
        u.id === me ? { ...u, paired: false, roomId: undefined } : u
      )
    );
    setPartnerId(null);
    setRoomId(null);
    setRemoteStream(null);

    // try pairing again
    setTimeout(() => pairWithStranger(), 100); // slight delay
  };

  // 3️⃣ Presence channel
  useEffect(() => {
    const channel = pusher.subscribe("presence-online-users");

    channel.bind("pusher:subscription_succeeded", (members: any) => {
      setUsers([{ id: me, paired: false }]);
      pairWithStranger();
    });

    channel.bind("pusher:member_added", (member: any) => {
      setUsers(prev => [...prev, { id: member.id, paired: false }]);
      pairWithStranger();
    });

    channel.bind("pusher:member_removed", (member: any) => {
      setUsers(prev => prev.filter(u => u.id !== member.id));
      if (member.id === partnerId) leaveRoomAndNext();
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe("presence-online-users");
    };
  }, [partnerId, users]);

  // 4️⃣ Setup WebRTC
  useEffect(() => {
    if (!localStream || !roomId) return;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    pcRef.current = pc;

    localStream.getTracks().forEach(track => pc.addTrack(track, localStream));

    const remote = new MediaStream();
    pc.ontrack = (event) => {
      event.streams[0].getTracks().forEach(t => remote.addTrack(t));
      setRemoteStream(remote);
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) sendSignal(roomId, { type: "ice", candidate: event.candidate });
    };
  }, [localStream, roomId]);

  // 5️⃣ Listen to Pusher signals
  usePusherSignaling(roomId ?? "", async (signal: any) => {
    const pc = pcRef.current;
    if (!pc) return;

    if (signal.type === "offer") {
      await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      sendSignal(roomId!, { type: "answer", sdp: answer });
    } else if (signal.type === "answer") {
      await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
    } else if (signal.type === "ice") {
      try { await pc.addIceCandidate(signal.candidate); } catch (err) { console.error(err); }
    }
  });

  // 6️⃣ First peer creates offer
  useEffect(() => {
    const pc = pcRef.current;
    if (!pc || !roomId) return;

    const createOffer = async () => {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      sendSignal(roomId, { type: "offer", sdp: offer });
    };

    setTimeout(() => createOffer(), 1000);
  }, [roomId]);

  return (
    <main className="h-dvh w-screen overflow-hidden bg-black">
      <div className="flex h-full flex-col">
        <div className="flex flex-1 flex-col md:flex-row gap-0.5 md:gap-1">
          <VideoBox label="Stranger" stream={remoteStream} />
          <VideoBox label="You" stream={localStream} />
        </div>

        <BottomControls localStream={localStream} onNext={leaveRoomAndNext} />
      </div>
    </main>
  );
}
