import { Sparkles, Shield, Heart } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="w-full border-t border-zinc-900 bg-zinc-950/80 backdrop-blur-md mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-zinc-900">
          {/* Brand */}
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                <Sparkles className="w-3 h-3 text-indigo-400" />
              </div>
              <span className="font-semibold text-sm tracking-tight text-white">HiTalk</span>
            </div>
            <span className="hidden sm:inline text-zinc-700">•</span>
            <span className="text-xs text-zinc-500">
              Anonymous, encrypted 1v1 video conversations protected by on-device AI.
            </span>
          </div>

          {/* Micro stats & Links */}
          <div className="flex items-center gap-6 text-xs text-zinc-400">
            <div className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              <span>Zero logs saved</span>
            </div>
            <a href="#safety" className="hover:text-white transition-colors">
              Community Rules
            </a>
            <a href="#privacy" className="hover:text-white transition-colors">
              Privacy
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-600">
          <div>
            © {new Date().getFullYear()} HiTalk. Built with WebRTC & TensorFlow.
          </div>
          <div className="flex items-center gap-1 text-zinc-500">
            <span>Powered by</span>
            <Shield size={12} className="text-indigo-400" />
            <span className="text-zinc-400">On-Device AI Shield</span>
          </div>
        </div>
      </div>
    </footer>
  );
};