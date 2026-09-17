// frontend/src/components/VideoCall/VideoDisplay.tsx
import { useEffect, useRef, useState, useCallback } from "react";
import { ConnectionStatus } from "./ConnectionStatus";
import { MaskType } from "../../utils/maskRenderer";
import { AnyLayoutMode, PipCorner } from "../../types/layout";
import { SkipForward, Sparkles, Users, Move } from "lucide-react";

interface VideoDisplayProps {
  name: string;
  partnerName?: string | null;
  localVideoTrack: MediaStreamTrack | null;
  displayStream?: MediaStream | null;
  remoteVideoRef: React.RefObject<HTMLVideoElement>;
  lobby: boolean;
  partnerLeft: boolean;
  nudityDetected: boolean;
  layoutMode?: AnyLayoutMode;
  onlineUsers?: number;
  partnerTyping?: boolean;
  activeMask?: MaskType;
  onSelectMask?: (mask: MaskType) => void;
  onNext?: () => void;
}

export const VideoDisplay = ({
  name,
  partnerName,
  localVideoTrack,
  displayStream,
  remoteVideoRef,
  lobby,
  partnerLeft,
  nudityDetected,
  layoutMode = 'desktop-pip',
  onlineUsers,
  partnerTyping = false,
  activeMask = 'none',
  onSelectMask,
  onNext
}: VideoDisplayProps) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 4-Corner Draggable PiP State with LocalStorage memory
  const [pipCorner, setPipCorner] = useState<PipCorner>(() => {
    const saved = localStorage.getItem('hitalk_pip_corner');
    if (saved === 'top-left' || saved === 'top-right' || saved === 'bottom-left' || saved === 'bottom-right') {
      return saved;
    }
    return 'top-right';
  });

  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const dragStartPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Bind local video stream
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

  // Corner cycling helper
  const cycleCorner = useCallback(() => {
    setPipCorner((prev) => {
      const corners: PipCorner[] = ['top-right', 'bottom-right', 'bottom-left', 'top-left'];
      const nextIdx = (corners.indexOf(prev) + 1) % corners.length;
      const nextCorner = corners[nextIdx];
      localStorage.setItem('hitalk_pip_corner', nextCorner);
      return nextCorner;
    });
  }, []);

  // Pointer drag event handlers for smooth free dragging & snapping to 4 corners
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    dragStartPosRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragOffset({ x: 0, y: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartPosRef.current.x;
    const dy = e.clientY - dragStartPosRef.current.y;
    setDragOffset({ x: dx, y: dy });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch (err) {
      // ignore
    }

    const container = containerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;

      const isRight = relX > rect.width / 2;
      const isBottom = relY > rect.height / 2;

      let newCorner: PipCorner = 'top-right';
      if (!isRight && !isBottom) newCorner = 'top-left';
      else if (isRight && !isBottom) newCorner = 'top-right';
      else if (!isRight && isBottom) newCorner = 'bottom-left';
      else if (isRight && isBottom) newCorner = 'bottom-right';

      setPipCorner(newCorner);
      localStorage.setItem('hitalk_pip_corner', newCorner);
    }
    setDragOffset(null);
  };

  const getCornerClasses = (corner: PipCorner) => {
    switch (corner) {
      case 'top-left':
        return 'top-3 left-3 sm:top-5 sm:left-5';
      case 'top-right':
        return 'top-3 right-3 sm:top-5 sm:right-5';
      case 'bottom-left':
        return 'bottom-16 left-3 sm:bottom-16 sm:left-5';
      case 'bottom-right':
        return 'bottom-16 right-3 sm:bottom-16 sm:right-5';
    }
  };

  const quickMasks: { id: MaskType; label: string }[] = [
    { id: 'none', label: 'Normal' },
    { id: 'blur', label: 'Blur' },
    { id: 'pixelate', label: 'Pixel' },
    { id: 'cyber', label: 'Cyber' },
    { id: 'sunglasses', label: 'Shades' },
    { id: 'masquerade', label: 'Mask' }
  ];

  // Layout mode discrimination
  const isPhoneVertical = layoutMode === 'phone-vertical';
  const isDesktopSide = layoutMode === 'desktop-side' || layoutMode === 'desktop-split';
  const isSplitLayout = isPhoneVertical || isDesktopSide;

  return (
    <div
      ref={containerRef}
      className={`flex-1 relative overflow-hidden bg-black p-2 sm:p-3 flex ${
        isPhoneVertical
          ? 'flex-col gap-2'
          : isDesktopSide
          ? 'flex-col md:flex-row gap-2 sm:gap-3'
          : 'items-center justify-center'
      }`}
    >
      {/* Stranger Video Tile */}
      <div
        className={`bg-zinc-950 rounded-2xl border border-zinc-800/80 relative flex items-center justify-center overflow-hidden shadow-2xl transition-all duration-200 ${
          isPhoneVertical
            ? 'h-1/2 w-full min-h-0'
            : isDesktopSide
            ? 'flex-1 w-full h-full min-h-[200px]'
            : 'w-full h-full'
        }`}
      >
        <video
          autoPlay
          playsInline
          ref={remoteVideoRef}
          className="w-full h-full object-cover"
        />

        <ConnectionStatus
          label={partnerName || "Stranger"}
          lobby={lobby}
          partnerLeft={partnerLeft}
          nudityDetected={nudityDetected}
        />

        {/* Live Online Users Badge */}
        {typeof onlineUsers === 'number' && (
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-black/65 backdrop-blur-md text-zinc-300 text-[11px] sm:text-xs px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border border-zinc-800 flex items-center gap-1.5 z-10 shadow-md">
            <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-indigo-400" />
            <span>{onlineUsers} online</span>
          </div>
        )}

        {/* Stranger Typing Badge */}
        {partnerTyping && !lobby && !partnerLeft && (
          <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 bg-black/75 backdrop-blur-md text-white text-[11px] sm:text-xs px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-zinc-700 flex items-center gap-1.5 sm:gap-2 z-10 shadow-lg">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            </div>
            <span>{partnerName || "Stranger"} is typing...</span>
          </div>
        )}

        {/* Overlay when Lobby / Partner Disconnected */}
        {(lobby || partnerLeft) && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/85 backdrop-blur-xs p-4 sm:p-6 z-10 select-none">
            <div className="text-center max-w-sm">
              {nudityDetected ? (
                <>
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-500/20 border-2 border-red-500 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <p className="text-white text-base sm:text-lg font-bold mb-1">{partnerName || "Stranger"} Disconnected</p>
                  <p className="text-red-300 text-xs sm:text-sm mb-4">Content violation detected and intercepted.</p>
                  {onNext && (
                    <button
                      onClick={onNext}
                      className="px-5 py-2 sm:px-6 sm:py-2.5 bg-white text-black font-semibold rounded-xl text-xs sm:text-sm hover:bg-zinc-200 transition-all shadow-lg flex items-center gap-2 mx-auto cursor-pointer"
                    >
                      <SkipForward className="w-4 h-4" />
                      Find Next Person
                    </button>
                  )}
                </>
              ) : partnerLeft ? (
                <>
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-zinc-800/80 border border-zinc-700 rounded-full flex items-center justify-center mx-auto mb-3 text-xl sm:text-2xl">
                    👋
                  </div>
                  <p className="text-white text-sm sm:text-lg font-semibold mb-1">{partnerName || "Stranger"} has disconnected</p>
                  <p className="text-zinc-400 text-xs mb-4">Looking for a new partner?</p>
                  {onNext && (
                    <button
                      onClick={onNext}
                      className="px-5 py-2 sm:px-6 sm:py-2.5 bg-indigo-600 text-white font-medium rounded-xl text-xs sm:text-sm hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 mx-auto cursor-pointer"
                    >
                      <SkipForward className="w-4 h-4" />
                      Next Stranger (Esc)
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 border-3 border-zinc-700 border-t-indigo-500 rounded-full animate-spin mx-auto mb-3"></div>
                  <p className="text-white text-sm sm:text-base font-medium mb-1">Searching for a stranger...</p>
                  <p className="text-zinc-400 text-xs">Matching with active users across the globe</p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Quick Mask Switcher Floating Bar (only in PiP / Fullscreen modes) */}
        {!isSplitLayout && onSelectMask && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-2rem)]">
            <div className="bg-black/80 backdrop-blur-md border border-zinc-800/90 rounded-xl p-1 flex items-center gap-1 overflow-x-auto shadow-xl">
              {quickMasks.map((m) => {
                const isActive = activeMask === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => onSelectMask(m.id)}
                    className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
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

      {/* Local User Video Tile */}
      {isSplitLayout ? (
        // Split-Screen Tile (Vertical on Mobile 50/50, Horizontal on Desktop)
        <div
          className={`bg-zinc-950 rounded-2xl border border-zinc-800/80 relative flex items-center justify-center overflow-hidden shadow-2xl transition-all duration-200 ${
            isPhoneVertical
              ? 'h-1/2 w-full min-h-0'
              : 'flex-1 w-full h-full min-h-[200px]'
          }`}
        >
          <video
            autoPlay
            muted
            playsInline
            ref={localVideoRef}
            className="w-full h-full object-cover scale-x-[-1]"
          />

          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-black/65 backdrop-blur-md text-white px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg border border-zinc-800">
            <p className="text-[11px] sm:text-xs font-semibold">{name || "You"}</p>
          </div>

          {activeMask !== 'none' && (
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-indigo-600/90 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-indigo-400/30 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              <span className="capitalize">{activeMask}</span>
            </div>
          )}

          {/* Quick Mask Bar inside local video in split mode */}
          {onSelectMask && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1rem)]">
              <div className="bg-black/80 backdrop-blur-md border border-zinc-800/90 rounded-lg p-0.5 sm:p-1 flex items-center gap-1 overflow-x-auto shadow-xl">
                {quickMasks.map((m) => {
                  const isActive = activeMask === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => onSelectMask(m.id)}
                      className={`px-2 py-0.5 sm:py-1 rounded-md text-[10px] sm:text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white'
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
      ) : (
        // Draggable 4-Corner Picture-in-Picture Tile
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{
            transform: dragOffset ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` : 'none',
            touchAction: 'none'
          }}
          className={`absolute ${getCornerClasses(pipCorner)} w-28 sm:w-52 aspect-[4/3] bg-zinc-900 rounded-2xl border-2 border-zinc-700/80 shadow-2xl overflow-hidden z-20 cursor-grab active:cursor-grabbing hover:border-indigo-500/80 transition-shadow select-none group`}
          title="Drag to any corner or click corner button"
        >
          <video
            autoPlay
            muted
            playsInline
            ref={localVideoRef}
            className="w-full h-full object-cover scale-x-[-1] pointer-events-none"
          />

          {/* Local Name Badge */}
          <div className="absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2 bg-black/75 backdrop-blur-md text-white px-1.5 sm:px-2 py-0.5 rounded-md border border-zinc-800 pointer-events-none">
            <p className="text-[9px] sm:text-xs font-semibold truncate max-w-[60px] sm:max-w-[110px]">
              {name || "You"}
            </p>
          </div>

          {/* Corner Cycle Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              cycleCorner();
            }}
            className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 p-1 sm:p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-zinc-300 hover:text-white border border-zinc-700/60 transition-colors opacity-80 group-hover:opacity-100 cursor-pointer"
            title="Snap to next corner"
          >
            <Move className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
          </button>

          {/* Active Mask Tag */}
          {activeMask !== 'none' && (
            <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 bg-indigo-600/90 backdrop-blur-md text-white text-[8px] sm:text-[10px] font-medium px-1.5 sm:px-2 py-0.5 rounded-full border border-indigo-400/30 flex items-center gap-1 pointer-events-none">
              <Sparkles className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
              <span className="capitalize">{activeMask}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};