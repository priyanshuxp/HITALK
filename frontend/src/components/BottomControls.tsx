"use client";

import {
  PhoneOff,
  Mic,
  MicOff,
  Video,
  VideoOff,
  SkipForward,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import ChatDrawer from "./ChatDrawer";

const NAVBAR_HEIGHT = "64px";

type Props = {
  localStream?: MediaStream | null;
  onNext?: () => void; // <-- added onNext prop
};

export default function BottomControls({ localStream, onNext }: Props) {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  const toggleMic = () => {
    const tracks = localStream?.getAudioTracks();
    if (!tracks || tracks.length === 0) return;

    const enabled = tracks[0].enabled;
    tracks.forEach((t) => (t.enabled = !enabled));
    setMuted(enabled);
  };

  const toggleCamera = () => {
    const tracks = localStream?.getVideoTracks();
    if (!tracks || tracks.length === 0) return;

    const enabled = tracks[0].enabled;
    tracks.forEach((t) => (t.enabled = !enabled));
    setCameraOff(enabled);
  };

  return (
    <div
      className="w-full bg-[#e5e5e5] border-t border-zinc-300"
      style={{ height: NAVBAR_HEIGHT }}
    >
      <div
        className="
          flex h-full items-center justify-around
          px-4
          pb-[env(safe-area-inset-bottom)]
        "
      >
        {/* Leave */}
        <Button size="icon" variant="destructive" className="rounded-full">
          <PhoneOff className="h-5 w-5" />
        </Button>

        {/* Mic Toggle */}
        <Button
          size="icon"
          variant="secondary"
          className="rounded-full bg-white"
          onClick={toggleMic}
        >
          {muted ? (
            <MicOff className="h-5 w-5 text-zinc-800" />
          ) : (
            <Mic className="h-5 w-5 text-zinc-800" />
          )}
        </Button>

        {/* Camera Toggle */}
        <Button
          size="icon"
          variant="secondary"
          className="rounded-full bg-white"
          onClick={toggleCamera}
        >
          {cameraOff ? (
            <VideoOff className="h-5 w-5 text-zinc-800" />
          ) : (
            <Video className="h-5 w-5 text-zinc-800" />
          )}
        </Button>

        {/* Chat */}
        <ChatDrawer />

        {/* Next */}
        <Button
          size="icon"
          className="rounded-full bg-zinc-900"
          onClick={onNext} // <-- call the passed onNext callback
        >
          <SkipForward className="h-5 w-5 text-white" />
        </Button>
      </div>
    </div>
  );
}
