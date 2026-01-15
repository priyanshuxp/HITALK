import { useState } from "react";
import { Menu, Shield, HeartHandshake, Lock } from "lucide-react";

export const Header = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* DESKTOP HEADER */}
      <header className="hidden md:flex items-center justify-between px-16 py-4 border-b border-zinc-800 bg-zinc-950">
        <div className="text-lg font-semibold tracking-wide">
          HiTalk
        </div>

        <nav className="flex items-center gap-6 text-sm text-zinc-400">
          <a className="flex items-center gap-2 hover:text-white" href="#">
            <Shield size={16} /> Safety
          </a>
          <a className="flex items-center gap-2 hover:text-white" href="#">
            <HeartHandshake size={16} /> Support
          </a>
          <a className="flex items-center gap-2 hover:text-white" href="#">
            <Lock size={16} /> Privacy
          </a>
        </nav>
      </header>

      {/* MOBILE HEADER */}
      <header className="md:hidden flex items-center justify-between px-4 py-4 border-b border-zinc-800 bg-zinc-950">
        <div className="text-sm font-semibold">HiTalk</div>

        <button onClick={() => setOpen(true)}>
          <Menu size={20} />
        </button>
      </header>

      {/* MOBILE SIDEBAR */}
      {open && (
        <div className="fixed inset-0 z-50 flex">
          {/* sidebar */}
          <aside className="w-72 bg-zinc-950 border-r border-zinc-800 p-6">
            <div className="text-lg font-semibold mb-8">
              HiTalk
            </div>

            <nav className="flex flex-col gap-5 text-sm text-zinc-400">
              <a className="flex items-center gap-3 hover:text-white" href="#">
                <Shield size={16} /> Safety
              </a>
              <a className="flex items-center gap-3 hover:text-white" href="#">
                <HeartHandshake size={16} /> Support
              </a>
              <a className="flex items-center gap-3 hover:text-white" href="#">
                <Lock size={16} /> Privacy
              </a>
            </nav>
          </aside>

          {/* overlay */}
          <div
            className="flex-1 bg-black/50"
            onClick={() => setOpen(false)}
          />
        </div>
      )}
    </>
  );
};
