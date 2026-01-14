// frontend/src/components/Landing.tsx 
import { useEffect, useRef, useState } from "react"
import { Room } from "./Room";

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
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                fontFamily: 'Arial, sans-serif'
            }}>
                <div style={{
                    background: 'white',
                    borderRadius: '20px',
                    padding: '40px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                    maxWidth: '500px',
                    width: '90%'
                }}>
                    <h1 style={{
                        textAlign: 'center',
                        color: '#667eea',
                        marginBottom: '30px',
                        fontSize: '2.5em'
                    }}>Random Video Chat</h1>
                    
                    <video 
                        autoPlay 
                        ref={videoRef}
                        style={{
                            width: '100%',
                            borderRadius: '15px',
                            marginBottom: '20px',
                            boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
                        }}
                    ></video>
                    
                    <input 
                        type="text" 
                        placeholder="Enter your name"
                        onChange={(e) => {
                            setName(e.target.value);
                        }}
                        style={{
                            width: '100%',
                            padding: '15px',
                            fontSize: '16px',
                            borderRadius: '10px',
                            border: '2px solid #e0e0e0',
                            marginBottom: '20px',
                            boxSizing: 'border-box',
                            outline: 'none',
                            transition: 'border-color 0.3s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#667eea'}
                        onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                    />
                    
                    <button 
                        onClick={() => {
                            setJoined(true);
                        }}
                        disabled={!name.trim()}
                        style={{
                            width: '100%',
                            padding: '15px',
                            fontSize: '18px',
                            fontWeight: 'bold',
                            borderRadius: '10px',
                            border: 'none',
                            background: name.trim() ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#ccc',
                            color: 'white',
                            cursor: name.trim() ? 'pointer' : 'not-allowed',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                        }}
                        onMouseEnter={(e) => {
                            if (name.trim()) {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                        }}
                    >
                        Join Now
                    </button>
                </div>
            </div>
        )
    }

    return <Room name={name} localAudioTrack={localAudioTrack} localVideoTrack={localVideoTrack} />
}