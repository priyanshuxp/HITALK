// frontend/src/components/Room.tsx
import { useState, useEffect, useCallback } from "react";
import { useWebRTC } from "../hooks/useWebRTC";
import { useChat } from "../hooks/useChat";
import { useMediaControls } from "../hooks/useMediaControls";
import { useNudityDetection } from "../hooks/useNudityDetection";
import { VideoDisplay } from "./VideoCall/VideoDisplay";
import { VideoControls } from "./VideoCall/VideoControls";
import { ChatDrawer } from "./Chat/ChatDrawer";
import { BlurFilters } from "./Filters/BlurFilters";
import { FilterSettings } from "./Filters/FilterSettings";
import { MaskType } from "../utils/maskRenderer";
import { Shield, AlertTriangle } from "lucide-react";

export const Room = ({
  name,
  localAudioTrack,
  localVideoTrack
}: {
  name: string;
  localAudioTrack: MediaStreamTrack | null;
  localVideoTrack: MediaStreamTrack | null;
}) => {
  // Face Mask & Filter State
  const [activeMask, setActiveMask] = useState<MaskType>('none');
  const [maskedDisplayStream, setMaskedDisplayStream] = useState<MediaStream | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [nudityDetected, setNudityDetected] = useState(false);
  const [showNudityWarning, setShowNudityWarning] = useState(false);

  // Chat management
  const {
    messages,
    inputMessage,
    setInputMessage,
    handleInputChange,
    isChatOpen,
    unreadCount,
    addMessage,
    clearMessages,
    toggleChat
  } = useChat();

  // WebRTC Connection & Signaling
  const {
    lobby,
    partnerLeft,
    currentRoomId,
    onlineUsers,
    partnerTyping,
    remoteVideoRef,
    handleNext,
    handleNudityDetected,
    sendMessage,
    sendTyping,
    replaceOutgoingVideoTrack,
    isConnected
  } = useWebRTC({
    name,
    localAudioTrack,
    localVideoTrack,
    onMessageReceived: (message) => {
      addMessage(message, 'stranger');
    },
    onTypingStatusChange: () => {
      // Handled reactively via partnerTyping state
    }
  });

  // Media Controls (Mic / Camera toggle)
  const {
    isAudioMuted,
    isVideoOff,
    toggleAudio,
    toggleVideo
  } = useMediaControls({ localAudioTrack, localVideoTrack });

  // Intelligent Content Protection Shield
  const { isLoading: nsfwLoading, isProtected } = useNudityDetection({
    videoTrack: localVideoTrack,
    onNudityDetected: () => {
      console.warn("🚫 Safety violation detected - disconnecting");
      setNudityDetected(true);
      setShowNudityWarning(true);
      handleNudityDetected();

      setTimeout(() => {
        setShowNudityWarning(false);
        handleNextPartner();
      }, 4500);
    }
  });

  // Handle next stranger
  const handleNextPartner = useCallback(() => {
    clearMessages();
    setNudityDetected(false);
    handleNext();
  }, [clearMessages, handleNext]);

  // Handle switching masks
  const handleSelectMask = useCallback(
    (mask: MaskType) => {
      setActiveMask(mask);
      if (mask === 'none') {
        setMaskedDisplayStream(null);
        if (localVideoTrack) {
          replaceOutgoingVideoTrack(localVideoTrack);
        }
      }
    },
    [localVideoTrack, replaceOutgoingVideoTrack]
  );

  // Keyboard Shortcuts (Esc to skip, M to mute, V for camera, C for chat)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in chat input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        handleNextPartner();
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        toggleAudio();
      } else if (e.key.toLowerCase() === "v") {
        e.preventDefault();
        toggleVideo();
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        toggleChat();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNextPartner, toggleAudio, toggleVideo, toggleChat]);

  // Welcome system notification upon connection
  useEffect(() => {
    if (isConnected) {
      addMessage("Connected with a stranger! Say hello 👋", "system");
    }
  }, [isConnected, currentRoomId]);

  // Send message
  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      addMessage(inputMessage, 'me');
      sendMessage(inputMessage);
      setInputMessage("");
      sendTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-black select-none">
      {/* Real-time Face Filter & Mask Processor */}
      {activeMask !== 'none' && (
        <BlurFilters
          videoTrack={localVideoTrack}
          maskType={activeMask}
          onFilteredStreamReady={(stream) => {
            setMaskedDisplayStream(stream);
            const maskTrack = stream.getVideoTracks()[0];
            if (maskTrack) {
              replaceOutgoingVideoTrack(maskTrack);
            }
          }}
          onError={(err) => {
            console.warn("Mask processing error, falling back:", err);
            handleSelectMask('none');
          }}
        />
      )}

      {/* Content Safety Shield Status Badge */}
      <div className="absolute top-4 right-4 z-20 hidden sm:flex items-center gap-2">
        <div
          className={`backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 border shadow-lg ${
            isProtected
              ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
              : 'bg-zinc-900/80 border-zinc-700 text-zinc-400'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>{nsfwLoading ? "Shield Initializing..." : isProtected ? "AI Safe Shield Active" : "Shield Offline"}</span>
        </div>
      </div>

      {/* Safety Violation Warning Modal */}
      {showNudityWarning && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-red-950/90 border-2 border-red-500/80 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl animate-in fade-in duration-200">
            <div className="w-16 h-16 bg-red-500/20 border-2 border-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Content Violation Warning</h2>
            <p className="text-red-200 text-sm mb-4 leading-relaxed">
              Inappropriate or explicit visual content was detected. Our automated system has disconnected the session.
            </p>
            <p className="text-xs text-red-400">
              Re-queueing into matching queue shortly...
            </p>
          </div>
        </div>
      )}

      {/* Video Display Stage */}
      <VideoDisplay
        name={name}
        localVideoTrack={localVideoTrack}
        displayStream={maskedDisplayStream}
        remoteVideoRef={remoteVideoRef}
        lobby={lobby}
        partnerLeft={partnerLeft}
        nudityDetected={nudityDetected}
        onlineUsers={onlineUsers}
        partnerTyping={partnerTyping}
        activeMask={activeMask}
        onSelectMask={handleSelectMask}
        onNext={handleNextPartner}
      />

      {/* Video Call Controls */}
      <VideoControls
        isAudioMuted={isAudioMuted}
        isVideoOff={isVideoOff}
        unreadCount={unreadCount}
        activeMask={activeMask}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleChat={toggleChat}
        onNext={handleNextPartner}
        onOpenSettings={() => setShowSettings(true)}
      />

      {/* Chat Drawer */}
      <ChatDrawer
        isOpen={isChatOpen}
        messages={messages}
        inputMessage={inputMessage}
        lobby={lobby}
        partnerLeft={partnerLeft}
        partnerTyping={partnerTyping}
        onClose={() => toggleChat()}
        onInputChange={(val) => handleInputChange(val, (typing) => sendTyping(typing))}
        onSend={handleSendMessage}
      />

      {/* Full Face Masks & Privacy Filter Modal */}
      {showSettings && (
        <FilterSettings
          activeMask={activeMask}
          onSelectMask={handleSelectMask}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};