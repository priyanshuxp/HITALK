// frontend/src/components/Landing.tsx 
import { useEffect, useRef, useState } from "react"
import { Room } from "./Room";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Sparkles } from "lucide-react";

export const Landing = () => {
    const [name, setName] = useState("");
    const [localAudioTrack, setLocalAudioTrack] = useState<MediaStreamTrack | null>(null);
    const [localVideoTrack, setlocalVideoTrack] = useState<MediaStreamTrack | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    const [joined, setJoined] = useState(false);

    const getCam = async () => {
        const stream = await window.navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        })
        const audioTrack = stream.getAudioTracks()[0]
        const videoTrack = stream.getVideoTracks()[0]
        setLocalAudioTrack(audioTrack);
        setlocalVideoTrack(videoTrack);
        if (!videoRef.current) {
            return;
        }
        videoRef.current.srcObject = new MediaStream([videoTrack])
        videoRef.current.play();
    }

    useEffect(() => {
        if (videoRef && videoRef.current) {
            getCam()
        }
    }, [videoRef]);

    if (!joined) {
        

return (
  <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 flex flex-col">
    <Header />

    {/* MAIN CONTENT */}
    <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-6">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 flex flex-col md:flex-row overflow-hidden">

        {/* JOIN PANEL (TOP ON MOBILE) */}
        <div className="w-full md:w-1/2 flex flex-col justify-center bg-zinc-950 md:border-l border-zinc-800 px-6 md:px-10 py-6 order-1 md:order-2">
          <div className="max-w-md mx-auto w-full">
            <h2 className="text-lg font-medium mb-3 text-center">
              Start a conversation
            </h2>

            <div className="w-full aspect-video rounded-xl overflow-hidden bg-black border border-zinc-800 mb-4">
              <video
                autoPlay
                ref={videoRef}
                className="w-full h-full object-cover"
              />
            </div>

            <input
              type="text"
              placeholder="Your name"
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 mb-4 rounded-lg bg-zinc-900 border border-zinc-800 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
            />

            <button
              disabled={!name.trim()}
              onClick={() => setJoined(true)}
              className={`w-full py-3 rounded-lg text-sm font-medium transition
                ${
                  name.trim()
                    ? "bg-white text-black hover:bg-zinc-200"
                    : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                }`}
            >
              Join now
            </button>
          </div>
        </div>

        {/* CONTENT / FEATURES */}
        <div className="w-full md:w-1/2 flex flex-col justify-center px-6 md:px-10 py-8 order-2 md:order-1">
  <h1 className="text-3xl md:text-4xl font-semibold leading-tight mb-4">
    Talk to strangers.<br />
    Safely.
  </h1>

  <p className="text-zinc-400 text-sm md:text-base mb-6 max-w-md">
    A real-time anonymous video chat platform designed with privacy,
    safety, and performance at its core.
  </p>

  <ul className="space-y-4 text-sm md:text-base mb-8">
  <li className="flex gap-3">
    <Sparkles size={16} className="text-zinc-500 mt-1" />
    AI-powered nudity and abuse detection in live video
  </li>

  <li className="flex gap-3">
    <Sparkles size={16} className="text-zinc-500 mt-1" />
    Real-time face filters, masks, and visual effects
  </li>

  <li className="flex gap-3">
    <Sparkles size={16} className="text-zinc-500 mt-1" />
    Full chat control - mute, pause, skip instantly
  </li>

  <li className="flex gap-3">
    <Sparkles size={16} className="text-zinc-500 mt-1" />
    No login, no tracking, completely anonymous conversations
  </li>

  <li className="flex gap-3">
    <Sparkles size={16} className="text-zinc-500 mt-1" />
    Optimized for smooth, low-latency video chatting worldwide
  </li>
</ul>

<p className="text-sm text-zinc-500 mt-3 py-2">
Your support keeps HiTalk alive 💙 it helps us maintain and improve HiTalk.
</p>

  <button className="self-start px-5 py-2.5 text-sm font-medium rounded-md border border-zinc-700 hover:bg-zinc-800 transition">
    Support HiTalk
  </button>
</div>


      </div>
    </main>

    <Footer />
  </div>
);

    }

    return <Room name={name} localAudioTrack={localAudioTrack} localVideoTrack={localVideoTrack} />
}