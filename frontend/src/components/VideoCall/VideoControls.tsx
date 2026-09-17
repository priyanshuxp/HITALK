// frontend/src/components/VideoCall/VideoControls.tsx
import { Mic, MicOff, Video, VideoOff, MessageSquare, Sparkles, SkipForward } from "lucide-react";
import { MaskType } from "../../utils/maskRenderer";

interface VideoControlsProps {
  isAudioMuted: boolean;
  isVideoOff: boolean;
  unreadCount: number;
  activeMask?: MaskType;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleChat: () => void;
  onNext: () => void;
  onOpenSettings?: () => void;
}

export const VideoControls = ({
  isAudioMuted,
  isVideoOff,
  unreadCount,
  activeMask = 'none',
  onToggleAudio,
  onToggleVideo,
  onToggleChat,
  onNext,
  onOpenSettings
}: VideoControlsProps) => {
  return (
    <div className="bg-zinc-950 border-t border-zinc-800/80 px-4 py-3 shrink-0">
      <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
        {/* Next / Skip Button (Omegle style primary action) */}
        <button
          onClick={onNext}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/25 active:scale-95 group"
          title="Skip to next stranger (Esc)"
        >
          <SkipForward className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          <span>Next</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-indigo-700/80 rounded border border-indigo-400/30 text-indigo-100">
            Esc
          </kbd>
        </button>

        {/* Center Media & Chat Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mute/Unmute */}
          <button
            onClick={onToggleAudio}
            className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all ${
              isAudioMuted
                ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
                : 'bg-zinc-800/80 text-zinc-200 border border-zinc-700/60 hover:bg-zinc-700'
            }`}
            title={isAudioMuted ? "Unmute microphone (M)" : "Mute microphone (M)"}
          >
            {isAudioMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Video Toggle */}
          <button
            onClick={onToggleVideo}
            className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all ${
              isVideoOff
                ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
                : 'bg-zinc-800/80 text-zinc-200 border border-zinc-700/60 hover:bg-zinc-700'
            }`}
            title={isVideoOff ? "Turn video on (V)" : "Turn video off (V)"}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>

          {/* Masks / Privacy Filters */}
          <button
            onClick={onOpenSettings}
            className={`relative flex items-center justify-center w-11 h-11 rounded-xl border transition-all ${
              activeMask !== 'none'
                ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/60 ring-1 ring-indigo-500/30'
                : 'bg-zinc-800/80 text-zinc-200 border-zinc-700/60 hover:bg-zinc-700'
            }`}
            title="Choose Face Mask / Privacy Filter"
          >
            <Sparkles className="w-5 h-5" />
            {activeMask !== 'none' && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
            )}
          </button>

          {/* Chat Toggle */}
          <button
            onClick={onToggleChat}
            className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-zinc-800/80 text-zinc-200 border border-zinc-700/60 hover:bg-zinc-700 transition-all"
            title="Toggle Text Chat (C)"
          >
            <MessageSquare className="w-5 h-5" />
            {unreadCount > 0 && (
              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] min-w-5 h-5 px-1 rounded-full flex items-center justify-center font-bold shadow-md animate-bounce">
                {unreadCount > 9 ? '9+' : unreadCount}
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};