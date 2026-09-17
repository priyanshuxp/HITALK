// frontend/src/components/Landing.tsx
import { useEffect, useRef, useState } from "react";
import { Room } from "./Room";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Sparkles, Shield, Video, VideoOff, ArrowRight } from "lucide-react";

export const Landing = () => {
  const [name, setName] = useState("");
  const [localAudioTrack, setLocalAudioTrack] = useState<MediaStreamTrack | null>(null);
  const [localVideoTrack, setLocalVideoTrack] = useState<MediaStreamTrack | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);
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
        setCameraError("Camera/Microphone permission was denied. Please allow camera permissions in your browser to chat.");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setCameraError("No camera or microphone device found. Please connect a webcam.");
      } else {
        setCameraError("Unable to access camera or microphone. Please check your browser settings.");
      }
    }
  };

  useEffect(() => {
    getCam();
  }, []);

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
      <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 flex flex-col">
        <Header />

        {/* MAIN CONTENT */}
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex items-center">
          <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md flex flex-col md:flex-row overflow-hidden w-full shadow-2xl">
            {/* CONTENT / HERO */}
            <div className="w-full md:w-1/2 flex flex-col justify-center px-6 md:px-12 py-10 order-2 md:order-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium w-max mb-6">
                <Shield size={14} />
                <span>Next-Gen Safe 1v1 Video Chat</span>
              </div>

              <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4 tracking-tight">
                Talk to strangers.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                  Safely & Anonymously.
                </span>
              </h1>

              <p className="text-zinc-400 text-sm md:text-base mb-8 max-w-md leading-relaxed">
                Connect instantly with people worldwide. Packed with real-time AI nudity protection, identity-shielding face masks, and zero-latency WebRTC.
              </p>

              <ul className="space-y-3.5 text-sm mb-8">
                <li className="flex items-center gap-3 text-zinc-300">
                  <div className="p-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Shield size={16} />
                  </div>
                  <span>Real-time AI nudity and content violation protection</span>
                </li>

                <li className="flex items-center gap-3 text-zinc-300">
                  <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Sparkles size={16} />
                  </div>
                  <span>Real-time face masks & privacy blur if you prefer not to reveal your face</span>
                </li>

                <li className="flex items-center gap-3 text-zinc-300">
                  <div className="p-1 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    <Video size={16} />
                  </div>
                  <span>Ultra-fast skipping (<kbd className="px-1 py-0.5 bg-zinc-800 rounded text-xs font-mono">Esc</kbd>) and random queue matching</span>
                </li>
              </ul>
            </div>

            {/* JOIN PANEL */}
            <div className="w-full md:w-1/2 flex flex-col justify-center bg-zinc-950/80 md:border-l border-zinc-800/80 px-6 md:px-12 py-10 order-1 md:order-2">
              <div className="max-w-md mx-auto w-full">
                <h2 className="text-xl font-bold mb-1 text-center text-white">
                  Get Started
                </h2>
                <p className="text-xs text-zinc-400 text-center mb-6">
                  Pick a nickname and preview your camera feed before jumping in
                </p>

                {/* Webcam Preview Tile */}
                <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black border border-zinc-800 relative mb-5 shadow-inner">
                  {cameraError ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-zinc-950">
                      <VideoOff className="w-10 h-10 text-red-400 mb-2" />
                      <p className="text-xs text-red-300 leading-relaxed mb-3">
                        {cameraError}
                      </p>
                      <button
                        onClick={getCam}
                        className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-medium transition-colors"
                      >
                        Retry Camera
                      </button>
                    </div>
                  ) : (
                    <>
                      <video
                        autoPlay
                        muted
                        playsInline
                        ref={videoRef}
                        className="w-full h-full object-cover scale-x-[-1]"
                      />
                      <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] text-zinc-300 border border-zinc-800">
                        Camera Ready
                      </div>
                    </>
                  )}
                </div>

                {/* Nickname Input */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Your Nickname
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Alex, Stranger123..."
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={handleKeyDown}
                      maxLength={25}
                      className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  <button
                    disabled={!name.trim()}
                    onClick={handleJoin}
                    className={`w-full py-3.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                      name.trim()
                        ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 cursor-pointer active:scale-[0.99]"
                        : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                    }`}
                  >
                    <span>Start Video Chat</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-[11px] text-zinc-500 text-center">
                    By clicking Start, you agree to our Community Guidelines. Nudity, harassment, and illegal content result in immediate bans.
                  </p>
                </div>
              </div>
            </div>
          </div>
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