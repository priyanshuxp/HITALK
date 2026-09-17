// frontend/src/components/Filters/FilterSettings.tsx
import { X, Eye, Shield, Sparkles, Glasses, Grid, Zap } from "lucide-react";
import { MaskType } from "../../utils/maskRenderer";

interface FilterSettingsProps {
  activeMask?: MaskType;
  onSelectMask?: (mask: MaskType) => void;
  faceBlurEnabled?: boolean;
  onFaceBlurToggle?: (enabled: boolean) => void;
  onClose: () => void;
}

interface MaskOption {
  id: MaskType;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tag?: string;
}

export const FilterSettings = ({
  activeMask = 'none',
  onSelectMask,
  faceBlurEnabled,
  onFaceBlurToggle,
  onClose
}: FilterSettingsProps) => {
  const currentMask: MaskType = activeMask !== 'none' 
    ? activeMask 
    : (faceBlurEnabled ? 'blur' : 'none');

  const handleSelect = (maskId: MaskType) => {
    if (onSelectMask) {
      onSelectMask(maskId);
    }
    if (onFaceBlurToggle) {
      onFaceBlurToggle(maskId === 'blur');
    }
  };

  const options: MaskOption[] = [
    {
      id: 'none',
      title: 'No Mask (Natural)',
      description: 'Stream your natural camera video feed.',
      icon: Eye
    },
    {
      id: 'blur',
      title: 'Privacy Blur',
      description: 'Smoothly blurs your face to protect your identity while preserving movement.',
      icon: Shield,
      tag: 'Recommended'
    },
    {
      id: 'pixelate',
      title: '8-Bit Censor Pixelate',
      description: 'Retro mosaic censor effect over face for fun privacy.',
      icon: Grid
    },
    {
      id: 'cyber',
      title: 'Cyberpunk Neon Visor',
      description: 'Glowing futuristic visor covering eyes and temple.',
      icon: Zap,
      tag: 'Popular'
    },
    {
      id: 'sunglasses',
      title: 'Cool Glasses & Mustache',
      description: 'Dark shades with classic gentleman mustache.',
      icon: Glasses
    },
    {
      id: 'masquerade',
      title: 'Venetian Masquerade',
      description: 'Classic carnival party eye mask with gold accents.',
      icon: Sparkles
    }
  ];

  return (
    <>
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-semibold text-white">
                Face Masks & Privacy Filters
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mask Options List */}
          <div className="p-5 space-y-3 overflow-y-auto flex-1">
            <p className="text-xs text-zinc-400 mb-2">
              Select a real-time mask to disguise your face or protect your privacy during calls:
            </p>

            {options.map((option) => {
              const Icon = option.icon;
              const isSelected = currentMask === option.id;

              return (
                <button
                  key={option.id}
                  onClick={() => handleSelect(option.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-4 ${
                    isSelected
                      ? 'bg-zinc-800/90 border-indigo-500 shadow-md shadow-indigo-500/10 ring-1 ring-indigo-500'
                      : 'bg-zinc-950/60 border-zinc-800 hover:bg-zinc-800/50 hover:border-zinc-700'
                  }`}
                >
                  <div className={`p-2.5 rounded-lg shrink-0 ${
                    isSelected ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${isSelected ? 'text-white' : 'text-zinc-200'}`}>
                        {option.title}
                      </span>
                      {option.tag && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {option.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      {option.description}
                    </p>
                  </div>

                  <div className="shrink-0 pt-1">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      isSelected ? 'border-indigo-500 bg-indigo-500' : 'border-zinc-700'
                    }`}>
                      {isSelected && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-zinc-800 bg-zinc-950 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-white text-black font-medium text-sm rounded-lg hover:bg-zinc-200 transition-colors"
            >
              Apply & Close
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
