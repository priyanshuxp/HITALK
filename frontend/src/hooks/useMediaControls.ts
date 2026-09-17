// hooks/useMediaControls.ts
import { useState } from "react";

interface UseMediaControlsProps {
  localAudioTrack: MediaStreamTrack | null;
  localVideoTrack: MediaStreamTrack | null;
}

export const useMediaControls = ({
  localAudioTrack,
  localVideoTrack
}: UseMediaControlsProps) => {
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  const toggleAudio = () => {
    if (localAudioTrack) {
      localAudioTrack.enabled = !localAudioTrack.enabled;
      setIsAudioMuted(!localAudioTrack.enabled);
    }
  };

  const toggleVideo = () => {
    if (localVideoTrack) {
      localVideoTrack.enabled = !localVideoTrack.enabled;
      setIsVideoOff(!localVideoTrack.enabled);
    }
  };

  return {
    isAudioMuted,
    isVideoOff,
    toggleAudio,
    toggleVideo
  };
};