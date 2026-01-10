"use client";

import { useEffect, useRef } from "react";

type Props = {
  label: string;
  stream?: MediaStream | null;
};

export default function VideoBox({ label, stream }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative flex-1 bg-zinc-900">
      <span className="absolute left-2 top-2 z-10 rounded bg-black/70 px-2 py-1 text-xs text-white">
        {label}
      </span>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={label === "You"}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
