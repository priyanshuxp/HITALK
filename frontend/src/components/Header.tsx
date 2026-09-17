import { useState } from "react";
import { Shield, Sparkles, Lock, X, Menu, Radio } from "lucide-react";

export const Header = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-800/60 bg-zinc-950/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          {/* Logo & Status */}
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform duration-200">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white group-hover:text-indigo-200 transition-colors">
                HiTalk
              </span>
            </a>

            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live P2P Network</span>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-400">
            <a
              href="#features"
              className="hover:text-zinc-100 transition-colors flex items-center gap-1.5"
            >
              <Sparkles size={14} className="text-indigo-400" />
              Features
            </a>
            <a
              href="#safety"
              className="hover:text-zinc-100 transition-colors flex items-center gap-1.5"
            >
              <Shield size={14} className="text-emerald-400" />
              AI Safety
            </a>
            <a
              href="#privacy"
              className="hover:text-zinc-100 transition-colors flex items-center gap-1.5"
            >
              <Lock size={14} className="text-purple-400" />
              Zero-Log Privacy
            </a>
          </nav>

          {/* Right Action */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-300 text-xs font-medium">
              <Radio size={13} className="text-indigo-400 animate-pulse" />
              <span>Free & Unlimited</span>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setOpen(true)}
            className="md:hidden p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-colors"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={() => setOpen(false)}
          />

          {/* Drawer Content */}
          <aside className="relative ml-auto w-72 max-w-[80vw] h-full bg-zinc-950 border-l border-zinc-800 p-6 flex flex-col justify-between shadow-2xl z-10">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-zinc-800/80 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-base font-bold text-white">HiTalk</span>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-6 w-max">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>P2P Network Live</span>
              </div>

              <nav className="flex flex-col gap-4 text-sm text-zinc-300 font-medium">
                <a
                  href="#features"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  <Sparkles size={16} className="text-indigo-400" />
                  <span>Features</span>
                </a>
                <a
                  href="#safety"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  <Shield size={16} className="text-emerald-400" />
                  <span>AI Safety & Protection</span>
                </a>
                <a
                  href="#privacy"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  <Lock size={16} className="text-purple-400" />
                  <span>Privacy & Encryption</span>
                </a>
              </nav>
            </div>

            <div className="pt-6 border-t border-zinc-900 text-xs text-zinc-500">
              © {new Date().getFullYear()} HiTalk. Anonymous & Safe.
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
