// frontend/src/components/VideoCall/LayoutModal.tsx
import { X, Check, Layout, Columns, PanelRight, LayoutGrid, Smartphone, Rows, Square } from "lucide-react";
import {
  DesktopLayoutMode,
  PhoneLayoutMode,
  DESKTOP_LAYOUTS,
  PHONE_LAYOUTS,
  AnyLayoutMode
} from "../../types/layout";

interface LayoutModalProps {
  isMobile: boolean;
  currentDesktopLayout: DesktopLayoutMode;
  currentPhoneLayout: PhoneLayoutMode;
  onSelectDesktopLayout: (mode: DesktopLayoutMode) => void;
  onSelectPhoneLayout: (mode: PhoneLayoutMode) => void;
  onClose: () => void;
}

export const LayoutModal = ({
  isMobile,
  currentDesktopLayout,
  currentPhoneLayout,
  onSelectDesktopLayout,
  onSelectPhoneLayout,
  onClose
}: LayoutModalProps) => {
  const getIcon = (id: AnyLayoutMode) => {
    switch (id) {
      case 'desktop-pip':
        return Layout;
      case 'desktop-side':
        return Columns;
      case 'desktop-theater':
        return PanelRight;
      case 'desktop-split':
        return LayoutGrid;
      case 'phone-pip':
        return Smartphone;
      case 'phone-vertical':
        return Rows;
      case 'phone-theater':
        return Square;
    }
  };

  const options = isMobile ? PHONE_LAYOUTS : DESKTOP_LAYOUTS;
  const currentSelected = isMobile ? currentPhoneLayout : currentDesktopLayout;

  const handleSelect = (id: AnyLayoutMode) => {
    if (isMobile) {
      onSelectPhoneLayout(id as PhoneLayoutMode);
    } else {
      onSelectDesktopLayout(id as DesktopLayoutMode);
    }
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
        <div
          className="bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {isMobile ? <Smartphone className="w-5 h-5" /> : <Layout className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">
                  {isMobile ? "Mobile Screen Layout" : "Desktop Screen Layout"}
                </h2>
                <p className="text-xs text-zinc-400">
                  {isMobile ? "Optimized for phone screens" : "Optimized for laptop & desktop monitors"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Layout List */}
          <div className="p-5 space-y-3 overflow-y-auto flex-1">
            {options.map((option) => {
              const Icon = getIcon(option.id);
              const isSelected = currentSelected === option.id;

              return (
                <button
                  key={option.id}
                  onClick={() => handleSelect(option.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-4 cursor-pointer group ${
                    isSelected
                      ? 'bg-zinc-800/90 border-indigo-500 shadow-md shadow-indigo-500/15 ring-1 ring-indigo-500'
                      : 'bg-zinc-950/60 border-zinc-800 hover:bg-zinc-800/60 hover:border-zinc-700'
                  }`}
                >
                  <div
                    className={`p-3 rounded-xl shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-zinc-800 text-zinc-400 group-hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${isSelected ? 'text-white' : 'text-zinc-200'}`}>
                        {option.name}
                      </span>
                      {option.badge && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                          {option.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      {option.description}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <div
                      className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-zinc-700 group-hover:border-zinc-600'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-zinc-800 bg-zinc-950 flex items-center justify-between text-xs text-zinc-400">
            <span>Saved to this device</span>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-xl transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
