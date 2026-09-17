// frontend/src/components/Landing.tsx
import { useEffect, useRef, useState } from "react";
import { Room } from "./Room";
import { Header } from "./Header";
import { Footer } from "./Footer";
import {
  Sparkles,
  Shield,
  Video,
  VideoOff,
  Mic,
  MicOff,
  ArrowRight,
  Shuffle,
  Lock,
  Zap,
  Sliders,
  CheckCircle2,
  User,
  AlertCircle
} from "lucide-react";

const COOL_NICKNAMES = [
  "CosmicDrifter", "NeonPulse", "Aura", "SilentEcho", "CyberFox",
  "ShadowNova", "Vortex", "Starlight", "Zenith", "QuantumByte",
  "Hyperion", "Mystic", "Solaris", "GlitchCat", "SwiftHawk"
];

export const Landing = () => {
  const [name, setName] = useState("");
  const [localAudioTrack, setLocalAudioTrack] = useState<MediaStreamTrack | null>(null);
  const [localVideoTrack, setLocalVideoTrack] = useState<MediaStreamTrack | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const getCam = async () => {
    try {
      setCameraError(null);
      const stream = await window.navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user"
        },
        audio: true
      });
      const audioTrack = stream.getAudioTracks()[0] || null;
      const videoTrack = stream.getVideoTracks()[0] || null;
      setLocalAudioTrack(audioTrack);
      setLocalVideoTrack(videoTrack);

      if (videoRef.current && videoTrack) {
        videoRef.current.srcObject = new MediaStream([videoTrack]);
        videoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      console.warn("Camera/Mic access note:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setCameraError("Camera and microphone permission denied. Please allow access in browser settings.");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setCameraError("No webcam or microphone detected. Please plug in a device.");
      } else {
        setCameraError("Could not access camera or microphone. Please check system permissions.");
      }
    }
  };

  useEffect(() => {
    getCam();
  }, []);

  const toggleMic = () => {
    if (localAudioTrack) {
      localAudioTrack.enabled = !localAudioTrack.enabled;
      setIsMicMuted(!localAudioTrack.enabled);
    }
  };

  const toggleVideo = () => {
    if (localVideoTrack) {
      localVideoTrack.enabled = !localVideoTrack.enabled;
      setIsVideoMuted(!localVideoTrack.enabled);
    }
  };

  const handleRandomNickname = () => {
    const randomIndex = Math.floor(Math.random() * COOL_NICKNAMES.length);
    setName(COOL_NICKNAMES[randomIndex]);
  };

  const handleJoin = () => {
    if (name.trim()) {
      setJoined(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && name.trim()) {
      handleJoin();
    }
  };

  if (!joined) {
    return (
      <div className="min-h-screen w-full bg-[#09090b] text-zinc-100 flex flex-col relative overflow-x-hidden selection:bg-indigo-500 selection:text-white">
        {/* Subtle Ambient Glowing Mesh */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent blur-[140px] pointer-events-none -z-10" />
        <div className="absolute top-96 left-1/4 w-[350px] h-[350px] bg-purple-600/5 blur-[120px] pointer-events-none -z-10" />
        <div className="absolute top-96 right-1/4 w-[350px] h-[350px] bg-pink-600/5 blur-[120px] pointer-events-none -z-10" />

        <Header />

        {/* HERO CONTENT */}
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16 flex flex-col items-center">
          
          {/* Top Pill / Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800 text-zinc-300 text-xs font-medium mb-6 shadow-sm backdrop-blur-md">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            <span className="text-zinc-400">Next-Gen Video Chat</span>
            <span className="text-zinc-600">•</span>
            <span className="text-indigo-400 font-semibold">AI Protected</span>
          </div>

          {/* Hero Headlines */}
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-4 leading-[1.15]">
              Talk with strangers. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">
                Safely & Privately.
              </span>
            </h1>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
              Real-time peer-to-peer video with on-device AI moderation, zero logging, and instant privacy face masks.
            </p>
          </div>

          {/* Centered Aesthetic Stage & Preview Card */}
          <div className="w-full max-w-xl mx-auto">
            <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-2xl p-4 sm:p-6 shadow-2xl shadow-black/80 flex flex-col gap-5 relative group">
              
              {/* Webcam Viewport */}
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 shadow-inner flex items-center justify-center">
                {cameraError ? (
                  <div className="p-6 text-center flex flex-col items-center">
                    <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-3">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <p className="text-xs text-red-300 font-medium max-w-xs mb-3 leading-relaxed">
                      {cameraError}
                    </p>
                    <button
                      onClick={getCam}
                      className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold transition-colors"
                    >
                      Retry Permission
                    </button>
                  </div>
                ) : (
                  <>
                    <video
                      autoPlay
                      muted
                      playsInline
                      ref={videoRef}
                      className={`w-full h-full object-cover scale-x-[-1] transition-opacity duration-300 ${
                        isVideoMuted ? "opacity-0" : "opacity-100"
                      }`}
                    />

                    {isVideoMuted && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/90 text-zinc-500 gap-2">
                        <VideoOff size={28} />
                        <span className="text-xs font-medium">Camera is muted</span>
                      </div>
                    )}

                    {/* Top Overlay Badge: Live Camera indicator */}
                    <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-zinc-800 text-[11px] text-zinc-300 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>{isVideoMuted ? "Camera Off" : "Preview Ready"}</span>
                    </div>

                    {/* Camera and Mic Quick Pre-call Toggles */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-2">
                      <button
                        onClick={toggleMic}
                        title={isMicMuted ? "Unmute Microphone" : "Mute Microphone"}
                        className={`p-2 rounded-xl backdrop-blur-md border text-xs font-medium transition-all ${
                          isMicMuted
                            ? "bg-red-500/20 border-red-500/40 text-red-300 hover:bg-red-500/30"
                            : "bg-black/60 border-zinc-700/60 text-zinc-200 hover:bg-zinc-800"
                        }`}
                      >
                        {isMicMuted ? <MicOff size={15} /> : <Mic size={15} />}
                      </button>

                      <button
                        onClick={toggleVideo}
                        title={isVideoMuted ? "Turn Video On" : "Turn Video Off"}
                        className={`p-2 rounded-xl backdrop-blur-md border text-xs font-medium transition-all ${
                          isVideoMuted
                            ? "bg-red-500/20 border-red-500/40 text-red-300 hover:bg-red-500/30"
                            : "bg-black/60 border-zinc-700/60 text-zinc-200 hover:bg-zinc-800"
                        }`}
                      >
                        {isVideoMuted ? <VideoOff size={15} /> : <Video size={15} />}
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Nickname and Join Actions */}
              <div className="flex flex-col gap-3">
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-zinc-500 pointer-events-none">
                    <User size={16} />
                  </div>
                  
                  <input
                    type="text"
                    placeholder="Enter your nickname..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={handleKeyDown}
                    maxLength={25}
                    className="w-full pl-10 pr-24 py-3 rounded-2xl bg-zinc-950/70 border border-zinc-800 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-inner"
                  />

                  {/* Quick Randomize Button */}
                  <button
                    onClick={handleRandomNickname}
                    type="button"
                    title="Generate random nickname"
                    className="absolute right-2 px-2.5 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700/80 text-zinc-300 text-xs font-medium flex items-center gap-1.5 transition-colors border border-zinc-700/50"
                  >
                    <Shuffle size={12} className="text-indigo-400" />
                    <span>Random</span>
                  </button>
                </div>

                {/* Primary CTA */}
                <button
                  disabled={!name.trim()}
                  onClick={handleJoin}
                  className={`w-full py-3.5 rounded-2xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 group/btn ${
                    name.trim()
                      ? "bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:opacity-95 text-white shadow-xl shadow-indigo-600/25 cursor-pointer active:scale-[0.99]"
                      : "bg-zinc-900 border border-zinc-800 text-zinc-600 cursor-not-allowed"
                  }`}
                >
                  <span>Start Video Chat</span>
                  <ArrowRight
                    size={16}
                    className={`transition-transform duration-200 ${
                      name.trim() ? "group-hover/btn:translate-x-1" : ""
                    }`}
                  />
                </button>

                {/* Micro Helper Note */}
                <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1 pt-1">
                  <span>Press <kbd className="px-1.5 py-0.5 bg-zinc-900 border border-zinc-800 rounded font-mono text-[10px] text-zinc-400">Enter ↵</kbd> to join</span>
                  <span className="flex items-center gap-1 text-zinc-400">
                    <Shield size={11} className="text-emerald-400" />
                    No account required
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Minimalist Feature Cards Section */}
          <section id="features" className="w-full max-w-5xl mt-20 pt-10 border-t border-zinc-900">
            <div className="text-center mb-10">
              <h2 className="text-xs uppercase font-bold tracking-widest text-indigo-400 mb-2">
                Built for Safety & Speed
              </h2>
              <p className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Everything you need for safe anonymous conversation
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Feature 1 */}
              <div className="p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800/60 hover:border-zinc-700/80 transition-all">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                  <Shield size={20} />
                </div>
                <h3 className="text-sm font-semibold text-white mb-2">
                  Real-time AI Shield
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  In-browser NSFW and violation analysis detects harmful content in milliseconds, safeguarding your screen automatically.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800/60 hover:border-zinc-700/80 transition-all">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
                  <Sparkles size={20} />
                </div>
                <h3 className="text-sm font-semibold text-white mb-2">
                  Instant Face Masks & Blur
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Protect your identity with dynamic 30 FPS facial blur, cyber visors, and AR masks with adaptive zero-lag tracking.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800/60 hover:border-zinc-700/80 transition-all">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
                  <Sliders size={20} />
                </div>
                <h3 className="text-sm font-semibold text-white mb-2">
                  Flexible Multi-Layouts
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Switch seamlessly between 4-corner floating PiP, theater mode, split screen, and docked live chat tailored for desktop and mobile.
                </p>
              </div>
            </div>
          </section>

          {/* Privacy & Safety Note */}
          <section id="safety" className="w-full max-w-4xl mt-12 mb-6">
            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
                  <Lock size={16} />
                </div>
                <span>
                  <strong className="text-zinc-200">Zero logging policy:</strong> We never record video streams or store chat logs. Direct WebRTC peer-to-peer communication.
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-zinc-500 shrink-0">
                <CheckCircle2 size={14} className="text-emerald-400" />
                <span>Encrypted P2P</span>
              </div>
            </div>
          </section>

        </main>

        <Footer />
      </div>
    );
  }

  return (
    <Room
      name={name}
      localAudioTrack={localAudioTrack}
      localVideoTrack={localVideoTrack}
    />
  );
};