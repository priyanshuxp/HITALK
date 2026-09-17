// frontend/src/components/VideoCall/VideoControls.tsx
import { Mic, MicOff, Video, VideoOff, MessageSquare, Layout, SkipForward } from "lucide-react";

interface VideoControlsProps {
  isAudioMuted: boolean;
  isVideoOff: boolean;
  unreadCount: number;
  isChatDisabled?: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleChat: () => void;
  onNext: () => void;
  onOpenLayout?: () => void;
}

export const VideoControls = ({
  isAudioMuted,
  isVideoOff,
  unreadCount,
  isChatDisabled = false,
  onToggleAudio,
  onToggleVideo,
  onToggleChat,
  onNext,
  onOpenLayout
}: VideoControlsProps) => {
  return (
    <div className="bg-zinc-950 border-t border-zinc-800/80 px-3 sm:px-4 py-2.5 sm:py-3 shrink-0 select-none z-30 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4 w-full">
        {/* Left Side: Media, Layout & Chat Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Mute/Unmute */}
          <button
            onClick={onToggleAudio}
            className={`flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all cursor-pointer active:scale-95 ${
              isAudioMuted
                ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
                : 'bg-zinc-800/80 text-zinc-200 border border-zinc-700/60 hover:bg-zinc-700'
            }`}
            title={isAudioMuted ? "Unmute microphone (M)" : "Mute microphone (M)"}
          >
            {isAudioMuted ? <MicOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Mic className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>

          {/* Video Toggle */}
          <button
            onClick={onToggleVideo}
            className={`flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all cursor-pointer active:scale-95 ${
              isVideoOff
                ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
                : 'bg-zinc-800/80 text-zinc-200 border border-zinc-700/60 hover:bg-zinc-700'
            }`}
            title={isVideoOff ? "Turn video on (V)" : "Turn video off (V)"}
          >
            {isVideoOff ? <VideoOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Video className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>

          {/* Layout Selector Button */}
          <button
            onClick={onOpenLayout}
            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-zinc-800/80 text-zinc-200 border border-zinc-700/60 hover:bg-zinc-700 hover:text-white transition-all cursor-pointer active:scale-95"
            title="Change Screen Layout"
          >
            <Layout className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400" />
          </button>

          {/* Chat Toggle */}
          <button
            disabled={isChatDisabled}
            onClick={onToggleChat}
            className={`relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all ${
              isChatDisabled
                ? 'bg-zinc-900/40 text-zinc-600 border border-zinc-800/40 cursor-not-allowed opacity-40'
                : 'bg-zinc-800/80 text-zinc-200 border border-zinc-700/60 hover:bg-zinc-700 hover:text-white cursor-pointer active:scale-95'
            }`}
            title={isChatDisabled ? "Chat is already open in this layout" : "Toggle Text Chat (C)"}
          >
            <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
            {!isChatDisabled && unreadCount > 0 && (
              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] min-w-5 h-5 px-1 rounded-full flex items-center justify-center font-bold shadow-md animate-bounce">
                {unreadCount > 9 ? '9+' : unreadCount}
              </div>
            )}
          </button>
        </div>

        {/* Right Side: Next / Skip Button (Right-aligned for lightning-fast thumb access on mobile) */}
        <button
          onClick={onNext}
          className="flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-semibold text-xs sm:text-sm transition-all shadow-lg shadow-indigo-600/30 cursor-pointer group shrink-0"
          title="Skip to next stranger (Esc)"
        >
          <span>Next</span>
          <SkipForward className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
          <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-indigo-700/80 rounded border border-indigo-400/30 text-indigo-100">
            Esc
          </kbd>
        </button>
      </div>
    </div>
  );
};