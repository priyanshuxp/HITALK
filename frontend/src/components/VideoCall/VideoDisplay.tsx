// frontend/src/components/VideoCall/VideoDisplay.tsx
import { useEffect, useRef } from "react";
import { ConnectionStatus } from "./ConnectionStatus";
import { MaskType } from "../../utils/maskRenderer";
import { SkipForward, Sparkles, Users } from "lucide-react";

interface VideoDisplayProps {
  name: string;
  localVideoTrack: MediaStreamTrack | null;
  displayStream?: MediaStream | null;
  remoteVideoRef: React.RefObject<HTMLVideoElement>;
  lobby: boolean;
  partnerLeft: boolean;
  nudityDetected: boolean;
  onlineUsers?: number;
  partnerTyping?: boolean;
  activeMask?: MaskType;
  onSelectMask?: (mask: MaskType) => void;
  onNext?: () => void;
}

export const VideoDisplay = ({
  name,
  localVideoTrack,
  displayStream,
  remoteVideoRef,
  lobby,
  partnerLeft,
  nudityDetected,
  onlineUsers,
  partnerTyping = false,
  activeMask = 'none',
  onSelectMask,
  onNext
}: VideoDisplayProps) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);

  // Bind local video stream (either raw camera track or masked stream)
  useEffect(() => {
    if (!localVideoRef.current) return;

    if (displayStream) {
      localVideoRef.current.srcObject = displayStream;
      localVideoRef.current.play().catch(() => {});
    } else if (localVideoTrack) {
      localVideoRef.current.srcObject = new MediaStream([localVideoTrack]);
      localVideoRef.current.play().catch(() => {});
    }
  }, [localVideoTrack, displayStream]);

  const quickMasks: { id: MaskType; label: string }[] = [
    { id: 'none', label: 'Normal' },
    { id: 'blur', label: 'Blur' },
    { id: 'pixelate', label: 'Pixel' },
    { id: 'cyber', label: 'Cyber' },
    { id: 'sunglasses', label: 'Shades' },
    { id: 'masquerade', label: 'Mask' }
  ];

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-black gap-2 p-2">
      {/* Stranger Video Tile */}
      <div className="flex-1 bg-zinc-950 rounded-2xl border border-zinc-800/80 relative flex items-center justify-center overflow-hidden min-h-[260px]">
        <video
          autoPlay
          playsInline
          ref={remoteVideoRef}
          className="w-full h-full object-cover"
        />

        <ConnectionStatus
          label="Stranger"
          lobby={lobby}
          partnerLeft={partnerLeft}
          nudityDetected={nudityDetected}
        />

        {/* Live Online Users Badge */}
        {typeof onlineUsers === 'number' && (
          <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-zinc-300 text-xs px-3 py-1.5 rounded-full border border-zinc-800 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-400" />
            <span>{onlineUsers} {onlineUsers === 1 ? 'user' : 'users'} online</span>
          </div>
        )}

        {/* Stranger Typing Badge */}
        {partnerTyping && !lobby && !partnerLeft && (
          <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-lg border border-zinc-700 flex items-center gap-2">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            </div>
            <span>Stranger is typing...</span>
          </div>
        )}

        {/* Overlay when Lobby / Partner Disconnected */}
        {(lobby || partnerLeft) && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/85 backdrop-blur-xs p-6">
            <div className="text-center max-w-sm">
              {nudityDetected ? (
                <>
                  <div className="w-16 h-16 bg-red-500/20 border-2 border-red-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <p className="text-white text-lg font-bold mb-1">Stranger Disconnected</p>
                  <p className="text-red-300 text-sm mb-5">Content violation detected and intercepted.</p>
                  {onNext && (
                    <button
                      onClick={onNext}
                      className="px-6 py-2.5 bg-white text-black font-semibold rounded-xl text-sm hover:bg-zinc-200 transition-all shadow-lg flex items-center gap-2 mx-auto"
                    >
                      <SkipForward className="w-4 h-4" />
                      Find Next Person
                    </button>
                  )}
                </>
              ) : partnerLeft ? (
                <>
                  <div className="w-14 h-14 bg-zinc-800/80 border border-zinc-700 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                    👋
                  </div>
                  <p className="text-white text-lg font-semibold mb-1">Stranger has disconnected</p>
                  <p className="text-zinc-400 text-xs mb-5">Looking for a new conversation partner?</p>
                  {onNext && (
                    <button
                      onClick={onNext}
                      className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-xl text-sm hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 mx-auto"
                    >
                      <SkipForward className="w-4 h-4" />
                      Next Stranger (Esc)
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="w-12 h-12 border-3 border-zinc-700 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-white text-base font-medium mb-1">Searching for a stranger...</p>
                  <p className="text-zinc-400 text-xs">Matching with active users across the globe</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* You (Local User Video Tile) */}
      <div className="flex-1 bg-zinc-950 rounded-2xl border border-zinc-800/80 relative flex items-center justify-center overflow-hidden min-h-[260px]">
        <video
          autoPlay
          muted
          playsInline
          ref={localVideoRef}
          className="w-full h-full object-cover scale-x-[-1]"
        />

        {/* User Tag */}
        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-3.5 py-1.5 rounded-lg border border-zinc-800">
          <p className="text-xs font-semibold">{name || "You"}</p>
        </div>

        {/* Active Mask Indicator */}
        {activeMask !== 'none' && (
          <div className="absolute top-4 right-4 bg-indigo-600/90 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-full border border-indigo-400/30 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3" />
            <span className="capitalize">{activeMask} Mask</span>
          </div>
        )}

        {/* Quick Mask Switcher Bar */}
        {onSelectMask && (
          <div className="absolute bottom-3 inset-x-3 flex justify-center">
            <div className="bg-black/75 backdrop-blur-md border border-zinc-800/90 rounded-xl p-1 flex items-center gap-1 overflow-x-auto max-w-full shadow-lg">
              {quickMasks.map((m) => {
                const isActive = activeMask === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => onSelectMask(m.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};