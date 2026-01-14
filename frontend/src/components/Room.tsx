// frontend/src/components/Room.tsx 
import { useEffect, useRef, useState } from "react";
import { Socket, io } from "socket.io-client";

const URL = "http://localhost:3000";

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
    const [partnerLeft, setPartnerLeft] = useState(false); // Track if partner left
    const [isAudioMuted, setIsAudioMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const [messages, setMessages] = useState<{text: string, sender: 'me' | 'stranger', timestamp: number}[]>([]);
    const [inputMessage, setInputMessage] = useState("");
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const cleanupConnection = () => {
        // Close peer connections
        if (sendingPc) {
            sendingPc.close();
            setSendingPc(null);
        }
        if (receivingPc) {
            receivingPc.close();
            setReceivingPc(null);
        }
        
        // Clear remote tracks
        setRemoteVideoTrack(null);
        setRemoteAudioTrack(null);
        setRemoteMediaStream(null);
        
        // Clear remote video
        if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = null;
        }
        
        // Clear chat messages
        setMessages([]);
        setCurrentRoomId(null);
    };

    const handleNext = () => {
        cleanupConnection();
        setPartnerLeft(false);
        setLobby(true); // Show waiting state
        
        // Emit next event to server
        // Server will automatically match with someone if available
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

    const sendMessage = () => {
        if (inputMessage.trim() && currentRoomId && socket) {
            console.log("=== SENDING MESSAGE ===");
            console.log("Message:", inputMessage);
            console.log("Room ID:", currentRoomId);
            console.log("Socket connected:", socket.connected);
            console.log("Socket ID:", socket.id);
            
            // Add to local messages
            setMessages(prev => [...prev, {
                text: inputMessage,
                sender: 'me',
                timestamp: Date.now()
            }]);
            
            // Send to server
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
            // Set the room ID here too in case it wasn't set earlier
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

        // Receive message from stranger
        socket.on("receive-message", ({message, timestamp}) => {
            console.log("Received message from stranger:", message);
            setMessages(prev => [...prev, {
                text: message,
                sender: 'stranger',
                timestamp
            }]);
        });

        // When partner clicks "Next" button
        socket.on("user-left", () => {
            console.log("Partner clicked Next");
            cleanupConnection();
            setPartnerLeft(true);
            setLobby(false); // Not in lobby, but partner left
        });

        // When partner's browser closes/disconnects
        socket.on("user-disconnected", () => {
            console.log("Partner disconnected (browser closed)");
            cleanupConnection();
            setPartnerLeft(true);
            setLobby(false); // Not in lobby, but partner disconnected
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

    // Auto-scroll chat to bottom when new messages arrive
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '20px',
            fontFamily: 'Arial, sans-serif'
        }}>
            <div style={{
                maxWidth: '1200px',
                margin: '0 auto'
            }}>
                <div style={{
                    background: 'white',
                    borderRadius: '20px',
                    padding: '30px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                    marginBottom: '20px'
                }}>
                    <h2 style={{
                        color: '#667eea',
                        margin: '0 0 10px 0',
                        fontSize: '1.8em'
                    }}>Welcome, {name}!</h2>
                    
                    {lobby && !partnerLeft && (
                        <div style={{
                            background: '#fff3cd',
                            padding: '15px',
                            borderRadius: '10px',
                            border: '2px solid #ffc107',
                            marginTop: '15px'
                        }}>
                            <p style={{
                                margin: 0,
                                color: '#856404',
                                fontSize: '16px',
                                fontWeight: 'bold'
                            }}>⏳ Waiting to connect you to someone...</p>
                        </div>
                    )}
                    
                    {partnerLeft && (
                        <div style={{
                            background: '#f8d7da',
                            padding: '15px',
                            borderRadius: '10px',
                            border: '2px solid #dc3545',
                            marginTop: '15px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <p style={{
                                margin: 0,
                                color: '#721c24',
                                fontSize: '16px',
                                fontWeight: 'bold'
                            }}>👋 Your partner has left. Click Next to find someone new!</p>
                            
                            <button
                                onClick={handleNext}
                                style={{
                                    padding: '10px 25px',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    color: 'white',
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                                }}
                            >
                                ⏭ Next
                            </button>
                        </div>
                    )}
                    
                    {!lobby && !partnerLeft && (
                        <div style={{
                            background: '#d4edda',
                            padding: '15px',
                            borderRadius: '10px',
                            border: '2px solid #28a745',
                            marginTop: '15px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <p style={{
                                margin: 0,
                                color: '#155724',
                                fontSize: '16px',
                                fontWeight: 'bold'
                            }}>✓ Connected with someone!</p>
                            
                            <button
                                onClick={handleNext}
                                style={{
                                    padding: '10px 25px',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                    color: 'white',
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                                }}
                            >
                                ⏭ Next
                            </button>
                        </div>
                    )}
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr',
                    gap: '20px',
                    '@media (max-width: 768px)': {
                        gridTemplateColumns: '1fr'
                    }
                }}>
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '20px'
                    }}>
                        <div style={{
                            background: 'white',
                            borderRadius: '15px',
                            padding: '20px',
                            boxShadow: '0 5px 20px rgba(0,0,0,0.15)'
                        }}>
                            <h3 style={{
                                color: '#667eea',
                                marginTop: 0,
                                marginBottom: '15px'
                            }}>You</h3>
                            <video 
                                autoPlay 
                                muted
                                ref={localVideoRef}
                                style={{
                                    width: '100%',
                                    borderRadius: '10px',
                                    background: '#000',
                                    aspectRatio: '4/3'
                                }}
                            />
                            
                            {/* Control buttons for local video */}
                            <div style={{
                                display: 'flex',
                                gap: '10px',
                                marginTop: '15px',
                                justifyContent: 'center'
                            }}>
                                <button
                                    onClick={toggleAudio}
                                    style={{
                                        padding: '12px 20px',
                                        fontSize: '16px',
                                        fontWeight: 'bold',
                                        borderRadius: '8px',
                                        border: 'none',
                                        background: isAudioMuted ? '#dc3545' : '#28a745',
                                        color: 'white',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s, box-shadow 0.2s',
                                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                                    }}
                                >
                                    {isAudioMuted ? '🔇' : '🔊'} {isAudioMuted ? 'Unmute' : 'Mute'}
                                </button>
                                
                                <button
                                    onClick={toggleVideo}
                                    style={{
                                        padding: '12px 20px',
                                        fontSize: '16px',
                                        fontWeight: 'bold',
                                        borderRadius: '8px',
                                        border: 'none',
                                        background: isVideoOff ? '#dc3545' : '#28a745',
                                        color: 'white',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s, box-shadow 0.2s',
                                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                                    }}
                                >
                                    {isVideoOff ? '📹' : '🎥'} {isVideoOff ? 'Turn On' : 'Turn Off'}
                                </button>
                            </div>
                        </div>

                        <div style={{
                            background: 'white',
                            borderRadius: '15px',
                            padding: '20px',
                            boxShadow: '0 5px 20px rgba(0,0,0,0.15)'
                        }}>
                            <h3 style={{
                                color: '#667eea',
                                marginTop: 0,
                                marginBottom: '15px'
                            }}>Stranger</h3>
                            <video 
                                autoPlay 
                                ref={remoteVideoRef}
                                style={{
                                    width: '100%',
                                    borderRadius: '10px',
                                    background: '#000',
                                    aspectRatio: '4/3'
                                }}
                            />
                        </div>
                    </div>

                    {/* Chat Box */}
                    <div style={{
                        background: 'white',
                        borderRadius: '15px',
                        padding: '20px',
                        boxShadow: '0 5px 20px rgba(0,0,0,0.15)',
                        display: 'flex',
                        flexDirection: 'column',
                        height: '600px'
                    }}>
                        <h3 style={{
                            color: '#667eea',
                            marginTop: 0,
                            marginBottom: '15px'
                        }}>Chat</h3>
                        
                        {/* Messages container */}
                        <div style={{
                            flex: 1,
                            overflowY: 'auto',
                            marginBottom: '15px',
                            padding: '10px',
                            background: '#f8f9fa',
                            borderRadius: '10px'
                        }}>
                            {messages.length === 0 ? (
                                <p style={{
                                    textAlign: 'center',
                                    color: '#999',
                                    marginTop: '20px'
                                }}>No messages yet. Start chatting!</p>
                            ) : (
                                messages.map((msg, idx) => (
                                    <div
                                        key={idx}
                                        style={{
                                            marginBottom: '10px',
                                            display: 'flex',
                                            justifyContent: msg.sender === 'me' ? 'flex-end' : 'flex-start'
                                        }}
                                    >
                                        <div style={{
                                            maxWidth: '70%',
                                            padding: '10px 15px',
                                            borderRadius: '15px',
                                            background: msg.sender === 'me' 
                                                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                                : '#e9ecef',
                                            color: msg.sender === 'me' ? 'white' : '#333',
                                            wordWrap: 'break-word'
                                        }}>
                                            <div style={{ fontSize: '14px' }}>{msg.text}</div>
                                            <div style={{
                                                fontSize: '10px',
                                                marginTop: '5px',
                                                opacity: 0.7,
                                                textAlign: 'right'
                                            }}>
                                                {new Date(msg.timestamp).toLocaleTimeString([], { 
                                                    hour: '2-digit', 
                                                    minute: '2-digit' 
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={chatEndRef} />
                        </div>
                        
                        {/* Input area */}
                        <div style={{
                            display: 'flex',
                            gap: '10px'
                        }}>
                            <input
                                type="text"
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Type a message..."
                                disabled={lobby || partnerLeft}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    fontSize: '14px',
                                    borderRadius: '8px',
                                    border: '2px solid #e0e0e0',
                                    outline: 'none',
                                    transition: 'border-color 0.3s'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                            />
                            <button
                                onClick={sendMessage}
                                disabled={!inputMessage.trim() || lobby || partnerLeft}
                                style={{
                                    padding: '12px 20px',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: (!inputMessage.trim() || lobby || partnerLeft)
                                        ? '#ccc'
                                        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    color: 'white',
                                    cursor: (!inputMessage.trim() || lobby || partnerLeft) 
                                        ? 'not-allowed' 
                                        : 'pointer',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                                }}
                                onMouseEnter={(e) => {
                                    if (inputMessage.trim() && !lobby && !partnerLeft) {
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                                }}
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}