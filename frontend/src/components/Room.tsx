// frontend/src/components/Room.tsx
import { useState, useEffect, useCallback } from "react";
import { useWebRTC } from "../hooks/useWebRTC";
import { useChat } from "../hooks/useChat";
import { useMediaControls } from "../hooks/useMediaControls";
import { useNudityDetection } from "../hooks/useNudityDetection";
import { useIsMobile } from "../hooks/useIsMobile";
import { VideoDisplay } from "./VideoCall/VideoDisplay";
import { VideoControls } from "./VideoCall/VideoControls";
import { ChatDrawer } from "./Chat/ChatDrawer";
import { BlurFilters } from "./Filters/BlurFilters";
import { DesktopLayoutMode, PhoneLayoutMode } from "../types/layout";
import { LayoutModal } from "./VideoCall/LayoutModal";
import { InlineChatPanel } from "./Chat/InlineChatPanel";
import { MaskType } from "../utils/maskRenderer";
import { AlertTriangle } from "lucide-react";

export const Room = ({
  name,
  localAudioTrack,
  localVideoTrack
}: {
  name: string;
  localAudioTrack: MediaStreamTrack | null;
  localVideoTrack: MediaStreamTrack | null;
}) => {
  // Mobile Viewport Detection
  const isMobile = useIsMobile();

  // Desktop Layout State (Persisted in LocalStorage)
  const [desktopLayout, setDesktopLayout] = useState<DesktopLayoutMode>(() => {
    const saved = localStorage.getItem('hitalk_desktop_layout');
    if (saved === 'desktop-pip' || saved === 'desktop-side' || saved === 'desktop-theater' || saved === 'desktop-split') {
      return saved;
    }
    return 'desktop-pip';
  });

  // Phone Layout State (Persisted in LocalStorage)
  const [phoneLayout, setPhoneLayout] = useState<PhoneLayoutMode>(() => {
    const saved = localStorage.getItem('hitalk_phone_layout');
    if (saved === 'phone-pip' || saved === 'phone-vertical' || saved === 'phone-theater') {
      return saved;
    }
    return 'phone-pip';
  });

  const [showLayoutModal, setShowLayoutModal] = useState(false);

  // Active layout depending on device screen
  const activeLayout = isMobile ? phoneLayout : desktopLayout;
  const isChatDocked = isMobile
    ? phoneLayout === 'phone-theater'
    : (desktopLayout === 'desktop-theater' || desktopLayout === 'desktop-split');

  // Face Mask & Filter State
  const [activeMask, setActiveMask] = useState<MaskType>('none');
  const [maskedDisplayStream, setMaskedDisplayStream] = useState<MediaStream | null>(null);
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
    partnerName,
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
  useNudityDetection({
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
      } else if (e.key.toLowerCase() === "c" && !isChatDocked) {
        e.preventDefault();
        toggleChat();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNextPartner, toggleAudio, toggleVideo, toggleChat, isChatDocked]);

  // Welcome system notification upon connection
  useEffect(() => {
    if (isConnected) {
      const displayPartner = partnerName || "a stranger";
      addMessage(`Connected with ${displayPartner}! Say hello 👋`, "system");
    }
  }, [isConnected, currentRoomId, partnerName]);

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

      {/* Main Content Stage: Adapts cleanly for Phone vs Desktop */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {isMobile ? (
          // Mobile Phone Layout Structure
          phoneLayout === 'phone-theater' ? (
            // Mobile 70% Video / 30% Chat
            <div className="flex flex-col h-full w-full overflow-hidden">
              <div className="h-[70%] w-full flex flex-col min-h-0">
                <VideoDisplay
                  name={name}
                  partnerName={partnerName}
                  localVideoTrack={localVideoTrack}
                  displayStream={maskedDisplayStream}
                  remoteVideoRef={remoteVideoRef}
                  lobby={lobby}
                  partnerLeft={partnerLeft}
                  nudityDetected={nudityDetected}
                  layoutMode={phoneLayout}
                  onlineUsers={onlineUsers}
                  partnerTyping={partnerTyping}
                  activeMask={activeMask}
                  onSelectMask={handleSelectMask}
                  onNext={handleNextPartner}
                />
              </div>
              <div className="h-[30%] w-full border-t border-zinc-800 bg-zinc-950 flex flex-col min-h-0 shadow-lg">
                <InlineChatPanel
                  messages={messages}
                  inputMessage={inputMessage}
                  lobby={lobby}
                  partnerLeft={partnerLeft}
                  partnerTyping={partnerTyping}
                  partnerName={partnerName}
                  onInputChange={(val) => handleInputChange(val, (typing) => sendTyping(typing))}
                  onSend={handleSendMessage}
                />
              </div>
            </div>
          ) : (
            // Mobile Full-screen + PiP OR Mobile Vertical 50/50
            <div className="h-full w-full flex flex-col min-h-0">
              <VideoDisplay
                name={name}
                partnerName={partnerName}
                localVideoTrack={localVideoTrack}
                displayStream={maskedDisplayStream}
                remoteVideoRef={remoteVideoRef}
                lobby={lobby}
                partnerLeft={partnerLeft}
                nudityDetected={nudityDetected}
                layoutMode={phoneLayout}
                onlineUsers={onlineUsers}
                partnerTyping={partnerTyping}
                activeMask={activeMask}
                onSelectMask={handleSelectMask}
                onNext={handleNextPartner}
              />
            </div>
          )
        ) : (
          // Desktop / Laptop Layout Structure
          <div className="flex flex-row h-full w-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 flex flex-col ${
                desktopLayout === 'desktop-theater'
                  ? 'w-[70%]'
                  : desktopLayout === 'desktop-split'
                  ? 'w-[80%]'
                  : 'w-full'
              }`}
            >
              <VideoDisplay
                name={name}
                partnerName={partnerName}
                localVideoTrack={localVideoTrack}
                displayStream={maskedDisplayStream}
                remoteVideoRef={remoteVideoRef}
                lobby={lobby}
                partnerLeft={partnerLeft}
                nudityDetected={nudityDetected}
                layoutMode={desktopLayout}
                onlineUsers={onlineUsers}
                partnerTyping={partnerTyping}
                activeMask={activeMask}
                onSelectMask={handleSelectMask}
                onNext={handleNextPartner}
              />
            </div>

            {/* Desktop Docked Live Chat (70/30 or 40/40/20) */}
            {(desktopLayout === 'desktop-theater' || desktopLayout === 'desktop-split') && (
              <div
                className={`h-full border-l border-zinc-800 bg-zinc-950 flex flex-col transition-all duration-300 shrink-0 ${
                  desktopLayout === 'desktop-theater' ? 'w-[30%]' : 'w-[20%]'
                }`}
              >
                <InlineChatPanel
                  messages={messages}
                  inputMessage={inputMessage}
                  lobby={lobby}
                  partnerLeft={partnerLeft}
                  partnerTyping={partnerTyping}
                  partnerName={partnerName}
                  onInputChange={(val) => handleInputChange(val, (typing) => sendTyping(typing))}
                  onSend={handleSendMessage}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Video Call Controls (Next button on right for lightning-fast thumb switching) */}
      <VideoControls
        isAudioMuted={isAudioMuted}
        isVideoOff={isVideoOff}
        unreadCount={unreadCount}
        isChatDisabled={isChatDocked}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleChat={toggleChat}
        onNext={handleNextPartner}
        onOpenLayout={() => setShowLayoutModal(true)}
      />

      {/* Chat Drawer (for floating layouts or when chat is not docked) */}
      {!isChatDocked && (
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
      )}

      {/* Layout Selection Modal (Separated for Phone vs Desktop) */}
      {showLayoutModal && (
        <LayoutModal
          isMobile={isMobile}
          currentDesktopLayout={desktopLayout}
          currentPhoneLayout={phoneLayout}
          onSelectDesktopLayout={(mode) => {
            setDesktopLayout(mode);
            localStorage.setItem('hitalk_desktop_layout', mode);
          }}
          onSelectPhoneLayout={(mode) => {
            setPhoneLayout(mode);
            localStorage.setItem('hitalk_phone_layout', mode);
          }}
          onClose={() => setShowLayoutModal(false)}
        />
      )}
    </div>
  );
};