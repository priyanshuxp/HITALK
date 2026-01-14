import { useEffect, useRef, useState } from "react";
import { Socket, io } from "socket.io-client";
import { Mic, MicOff, Video, VideoOff, MessageSquare, Settings, SkipForward } from "lucide-react";

// const URL = "http://localhost:3000";
const URL = import.meta.env.VITE_SOCKET_URL;

export const Room = ({
    name,
    localAudioTrack,
    localVideoTrack
}: {
    name: string,
    localAudioTrack: MediaStreamTrack | null,
    localVideoTrack: MediaStreamTrack | null,
}) => {
    const [lobby, setLobby] = useState(true);
    const [socket, setSocket] = useState<null | Socket>(null);
    const [sendingPc, setSendingPc] = useState<null | RTCPeerConnection>(null);
    const [receivingPc, setReceivingPc] = useState<null | RTCPeerConnection>(null);
    const [remoteVideoTrack, setRemoteVideoTrack] = useState<MediaStreamTrack | null>(null);
    const [remoteAudioTrack, setRemoteAudioTrack] = useState<MediaStreamTrack | null>(null);
    const [remoteMediaStream, setRemoteMediaStream] = useState<MediaStream | null>(null);
    const [partnerLeft, setPartnerLeft] = useState(false);
    const [isAudioMuted, setIsAudioMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const [messages, setMessages] = useState<{text: string, sender: 'me' | 'stranger', timestamp: number}[]>([]);
    const [inputMessage, setInputMessage] = useState("");
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const cleanupConnection = () => {
        if (sendingPc) {
            sendingPc.close();
            setSendingPc(null);
        }
        if (receivingPc) {
            receivingPc.close();
            setReceivingPc(null);
        }
        
        setRemoteVideoTrack(null);
        setRemoteAudioTrack(null);
        setRemoteMediaStream(null);
        
        if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = null;
        }
        
        setMessages([]);
        setCurrentRoomId(null);
        setUnreadCount(0);
    };

    const handleNext = () => {
        cleanupConnection();
        setPartnerLeft(false);
        setLobby(true);
        
        if (socket) {
            socket.emit("next");
        }
    };

    const toggleAudio = () => {
        if (localAudioTrack) {
            localAudioTrack.enabled = !localAudioTrack.enabled;
            setIsAudioMuted(!localAudioTrack.enabled);
        }
    };

    const toggleVideo = () => {
        if (localVideoTrack) {
            localVideoTrack.enabled = !localVideoTrack.enabled;
            setIsVideoOff(!localVideoTrack.enabled);
        }
    };

    const toggleChat = () => {
        setIsChatOpen(!isChatOpen);
        if (!isChatOpen) {
            setUnreadCount(0);
        }
    };

    const sendMessage = () => {
        if (inputMessage.trim() && currentRoomId && socket) {
            console.log("=== SENDING MESSAGE ===");
            console.log("Message:", inputMessage);
            console.log("Room ID:", currentRoomId);
            console.log("Socket connected:", socket.connected);
            console.log("Socket ID:", socket.id);
            
            setMessages(prev => [...prev, {
                text: inputMessage,
                sender: 'me',
                timestamp: Date.now()
            }]);
            
            socket.emit("send-message", {
                message: inputMessage,
                roomId: currentRoomId
            });
            
            console.log("Message emitted to server");
            
            setInputMessage("");
        } else {
            console.log("=== CANNOT SEND ===");
            console.log("Input:", inputMessage);
            console.log("RoomId:", currentRoomId);
            console.log("Socket:", socket ? "exists" : "null");
            console.log("Socket connected:", socket?.connected);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    useEffect(() => {
        const socket = io(URL);
        
        socket.on('send-offer', async ({roomId}) => {
            console.log("sending offer, roomId:", roomId);
            setLobby(false);
            setPartnerLeft(false);
            setCurrentRoomId(roomId);
            console.log("Room ID set to:", roomId);
            const pc = new RTCPeerConnection();

            setSendingPc(pc);
            if (localVideoTrack) {
                console.error("added track");
                console.log(localVideoTrack)
                pc.addTrack(localVideoTrack)
            }
            if (localAudioTrack) {
                console.error("added track");
                console.log(localAudioTrack)
                pc.addTrack(localAudioTrack)
            }

            pc.onicecandidate = async (e) => {
                console.log("receiving ice candidate locally");
                if (e.candidate) {
                   socket.emit("add-ice-candidate", {
                    candidate: e.candidate,
                    type: "sender",
                    roomId
                   })
                }
            }

            pc.onnegotiationneeded = async () => {
                console.log("on negotiation needed, sending offer");
                const sdp = await pc.createOffer();
                //@ts-ignore
                pc.setLocalDescription(sdp)
                socket.emit("offer", {
                    sdp,
                    roomId
                })
            }
        });

        socket.on("offer", async ({roomId, sdp: remoteSdp}) => {
            console.log("received offer, roomId:", roomId);
            setLobby(false);
            setPartnerLeft(false);
            setCurrentRoomId(roomId);
            console.log("Room ID set to:", roomId);
            const pc = new RTCPeerConnection();
            pc.setRemoteDescription(remoteSdp)
            const sdp = await pc.createAnswer();
            //@ts-ignore
            pc.setLocalDescription(sdp)
            const stream = new MediaStream();
            if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = stream;
            }

            setRemoteMediaStream(stream);
            setReceivingPc(pc);
            
            pc.ontrack = (e) => {
                console.log("ontrack event received");
            }

            pc.onicecandidate = async (e) => {
                if (!e.candidate) {
                    return;
                }
                console.log("on ice candidate on receiving side");
                if (e.candidate) {
                   socket.emit("add-ice-candidate", {
                    candidate: e.candidate,
                    type: "receiver",
                    roomId
                   })
                }
            }

            socket.emit("answer", {
                roomId,
                sdp: sdp
            });
            
            setTimeout(() => {
                const track1 = pc.getTransceivers()[0].receiver.track
                const track2 = pc.getTransceivers()[1].receiver.track
                console.log(track1);
                if (track1.kind === "video") {
                    setRemoteAudioTrack(track2)
                    setRemoteVideoTrack(track1)
                } else {
                    setRemoteAudioTrack(track1)
                    setRemoteVideoTrack(track2)
                }
                //@ts-ignore
                remoteVideoRef.current.srcObject.addTrack(track1)
                //@ts-ignore
                remoteVideoRef.current.srcObject.addTrack(track2)
                //@ts-ignore
                remoteVideoRef.current.play();
            }, 5000)
        });

        socket.on("answer", ({roomId, sdp: remoteSdp}) => {
            console.log("Received answer, roomId:", roomId);
            setLobby(false);
            setPartnerLeft(false);
            setCurrentRoomId(roomId);
            console.log("Room ID set to:", roomId);
            setSendingPc(pc => {
                pc?.setRemoteDescription(remoteSdp)
                return pc;
            });
            console.log("loop closed");
        })

        socket.on("lobby", () => {
            setLobby(true);
            setPartnerLeft(false);
        })

        socket.on("receive-message", ({message, timestamp}) => {
            console.log("Received message from stranger:", message);
            setMessages(prev => [...prev, {
                text: message,
                sender: 'stranger',
                timestamp
            }]);
            
            if (!isChatOpen) {
                setUnreadCount(prev => prev + 1);
            }
        });

        socket.on("user-left", () => {
            console.log("Partner clicked Next");
            cleanupConnection();
            setPartnerLeft(true);
            setLobby(false);
        });

        socket.on("user-disconnected", () => {
            console.log("Partner disconnected (browser closed)");
            cleanupConnection();
            setPartnerLeft(true);
            setLobby(false);
        });

        socket.on("add-ice-candidate", ({candidate, type}) => {
            console.log("add ice candidate from remote");
            console.log({candidate, type})
            if (type == "sender") {
                setReceivingPc(pc => {
                    if (!pc) {
                        console.error("receiving pc not found")
                    } else {
                        console.error(pc.ontrack)
                    }
                    pc?.addIceCandidate(candidate)
                    return pc;
                });
            } else {
                setSendingPc(pc => {
                    if (!pc) {
                        console.error("sending pc not found")
                    }
                    pc?.addIceCandidate(candidate)
                    return pc;
                });
            }
        })

        setSocket(socket)
        
        return () => {
            socket.disconnect();
        }
    }, [name])

    useEffect(() => {
        if (localVideoRef.current) {
            if (localVideoTrack) {
                localVideoRef.current.srcObject = new MediaStream([localVideoTrack]);
                localVideoRef.current.play();
            }
        }
    }, [localVideoRef])

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (isChatOpen) {
            setUnreadCount(0);
        }
    }, [isChatOpen]);

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-black">
            {/* Main Content Area */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                {/* Left Side - Stranger (Desktop) / Top (Mobile) */}
                <div className="flex-1 bg-black relative flex items-center justify-center">
                    <video 
                        autoPlay 
                        ref={remoteVideoRef}
                        className="w-full h-full object-cover"
                    />
                    
                    {/* Stranger Info Overlay */}
                    <div className="absolute top-4 left-4">
                        <div className="bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-lg">
                            <p className="text-lg font-semibold">Stranger</p>
                            <div className="flex items-center gap-2 mt-1">
                                {lobby && !partnerLeft && (
                                    <>
                                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                                        <span className="text-xs text-yellow-200">Connecting...</span>
                                    </>
                                )}
                                {!lobby && !partnerLeft && (
                                    <>
                                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                        <span className="text-xs text-green-200">Connected</span>
                                    </>
                                )}
                                {partnerLeft && (
                                    <>
                                        <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                                        <span className="text-xs text-red-200">Disconnected</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {(lobby || partnerLeft) && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/75">
                            <div className="text-center">
                                <div className="w-16 h-16 border-4 border-gray-600 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-white text-lg">
                                    {partnerLeft ? "Partner left the chat" : "Waiting for connection..."}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Side - You (Desktop) / Bottom (Mobile) */}
                <div className="flex-1 bg-black relative flex items-center justify-center">
                    <video 
                        autoPlay 
                        muted
                        ref={localVideoRef}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-lg">
                        <p className="text-lg font-semibold">You</p>
                        <p className="text-xs text-gray-300 mt-1">{name}</p>
                    </div>
                </div>
            </div>

            {/* Bottom Navigation Bar - Fixed */}
            <div className="bg-zinc-950 border-t border-zinc-800 px-4 py-4">
                <div className="max-w-md mx-auto flex items-center justify-center gap-3">
                    <button
                        onClick={toggleAudio}
                        className={`group relative flex items-center justify-center w-12 h-12 rounded-full transition-all ${
                            isAudioMuted 
                                ? 'bg-red-500 hover:bg-red-600' 
                                : 'bg-zinc-800 hover:bg-zinc-700'
                        }`}
                        title={isAudioMuted ? "Unmute" : "Mute"}
                    >
                        {isAudioMuted ? (
                            <MicOff className="w-5 h-5 text-white" />
                        ) : (
                            <Mic className="w-5 h-5 text-white" />
                        )}
                    </button>

                    <button
                        onClick={toggleVideo}
                        className={`group relative flex items-center justify-center w-12 h-12 rounded-full transition-all ${
                            isVideoOff 
                                ? 'bg-red-500 hover:bg-red-600' 
                                : 'bg-zinc-800 hover:bg-zinc-700'
                        }`}
                        title={isVideoOff ? "Turn on camera" : "Turn off camera"}
                    >
                        {isVideoOff ? (
                            <VideoOff className="w-5 h-5 text-white" />
                        ) : (
                            <Video className="w-5 h-5 text-white" />
                        )}
                    </button>

                    <button
                        onClick={toggleChat}
                        className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-zinc-800 hover:bg-zinc-700 transition-all"
                        title="Chat"
                    >
                        <MessageSquare className="w-5 h-5 text-white" />
                        {unreadCount > 0 && (
                            <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </div>
                        )}
                    </button>

                    <button
                        className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-zinc-800 hover:bg-zinc-700 transition-all"
                        title="Settings"
                    >
                        <Settings className="w-5 h-5 text-white" />
                    </button>

                    <button
                        onClick={handleNext}
                        className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-zinc-800 hover:bg-zinc-700 transition-all"
                        title="Next"
                    >
                        <SkipForward className="w-5 h-5 text-white" />
                    </button>
                </div>
            </div>

            {/* Chat Sidebar Drawer */}
            <div className={`fixed top-0 right-0 h-full w-full md:w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 ${
                isChatOpen ? 'translate-x-0' : 'translate-x-full'
            }`}>
                <div className="flex flex-col h-full">
                    {/* Chat Header */}
                    <div className="bg-zinc-950 text-white p-4 flex items-center justify-between border-b border-zinc-800">
                        <h2 className="text-lg font-semibold">Chat</h2>
                        <button
                            onClick={() => setIsChatOpen(false)}
                            className="text-zinc-400 hover:text-white hover:bg-zinc-800 p-2 rounded-full transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 bg-zinc-50">
                        {messages.length === 0 ? (
                            <div className="flex items-center justify-center h-full">
                                <p className="text-zinc-400 text-center text-sm">No messages yet.<br />Start chatting!</p>
                            </div>
                        ) : (
                            <>
                                {messages.map((msg, idx) => (
                                    <div
                                        key={idx}
                                        className={`mb-3 flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                                            msg.sender === 'me'
                                                ? 'bg-zinc-900 text-white'
                                                : 'bg-white text-zinc-900 border border-zinc-200'
                                        }`}>
                                            <p className="text-sm break-words">{msg.text}</p>
                                            <p className={`text-xs mt-1 ${
                                                msg.sender === 'me' ? 'text-zinc-400' : 'text-zinc-500'
                                            }`}>
                                                {new Date(msg.timestamp).toLocaleTimeString([], { 
                                                    hour: '2-digit', 
                                                    minute: '2-digit' 
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                                <div ref={chatEndRef} />
                            </>
                        )}
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-white border-t border-zinc-200">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Type a message..."
                                disabled={lobby || partnerLeft}
                                className="flex-1 px-4 py-2.5 bg-zinc-100 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent disabled:bg-zinc-100 disabled:cursor-not-allowed text-sm"
                            />
                            <button
                                onClick={sendMessage}
                                disabled={!inputMessage.trim() || lobby || partnerLeft}
                                className="bg-zinc-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Overlay when chat is open on mobile */}
            {isChatOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={() => setIsChatOpen(false)}
                />
            )}
        </div>
    )
}