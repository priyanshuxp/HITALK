// src/managers/UserManager.ts
import { Socket } from "socket.io";
import { RoomManager } from "./RoomManager";

export interface User {
    socket: Socket;
    name: string;
}

export class UserManager {
    private users: User[];
    private queue: string[];
    private roomManager: RoomManager;
    private recentPairs: Map<string, Set<string>>;
    
    constructor() {
        this.users = [];
        this.queue = [];
        this.roomManager = new RoomManager();
        this.recentPairs = new Map();
    }

    addUser(name: string, socket: Socket) {
        this.users.push({
            name, socket
        });
        if (!this.queue.includes(socket.id)) {
            this.queue.push(socket.id);
        }
        socket.emit("lobby");
        this.broadcastOnlineCount();
        this.clearQueue();
        this.initHandlers(socket);
    }

    updateUserName(socketId: string, name: string) {
        const user = this.users.find(x => x.socket.id === socketId);
        if (user) {
            user.name = name;
        }
    }

    broadcastOnlineCount() {
        const count = this.users.length;
        for (const user of this.users) {
            user.socket.emit("online-count", { count });
        }
    }

    getOnlineCount(): number {
        return this.users.length;
    }

    removeUser(socketId: string) {
        const roomId = this.roomManager.getRoomBySocketId(socketId);
        if (roomId) {
            const otherUser = this.roomManager.getOtherUserInRoom(roomId, socketId);
            if (otherUser) {
                otherUser.socket.emit("user-disconnected");
            }
            this.roomManager.closeRoom(roomId);
        }
        
        this.recentPairs.delete(socketId);
        this.recentPairs.forEach((set) => set.delete(socketId));
        
        this.users = this.users.filter(x => x.socket.id !== socketId);
        this.queue = this.queue.filter(x => x !== socketId);
        this.broadcastOnlineCount();
    }

    shuffleArray<T>(array: T[]): T[] {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    findValidPair(queueCopy: string[]): [string, string] | null {
        const shuffled = this.shuffleArray(queueCopy);
        
        for (let i = 0; i < shuffled.length - 1; i++) {
            for (let j = i + 1; j < shuffled.length; j++) {
                const id1 = shuffled[i];
                const id2 = shuffled[j];
                
                const recentPairs1 = this.recentPairs.get(id1);
                const recentPairs2 = this.recentPairs.get(id2);
                
                const wereRecentlyPaired = 
                    (recentPairs1 && recentPairs1.has(id2)) || 
                    (recentPairs2 && recentPairs2.has(id1));
                
                if (!wereRecentlyPaired) {
                    return [id1, id2];
                }
            }
        }
        
        if (shuffled.length >= 2) {
            this.recentPairs.clear();
            return [shuffled[0], shuffled[1]];
        }
        
        return null;
    }

    clearQueue() {
        console.log("inside clear queues")
        console.log("Queue length:", this.queue.length);
        
        if (this.queue.length < 2) {
            return;
        }

        const pair = this.findValidPair(this.queue);
        
        if (!pair) {
            return;
        }
        
        const [id1, id2] = pair;
        console.log("Pairing:", id1, "with", id2);
        
        this.queue = this.queue.filter(x => x !== id1 && x !== id2);
        
        const user1 = this.users.find(x => x.socket.id === id1);
        const user2 = this.users.find(x => x.socket.id === id2);

        if (!user1 || !user2) {
            return;
        }
        
        if (!this.recentPairs.has(id1)) {
            this.recentPairs.set(id1, new Set());
        }
        if (!this.recentPairs.has(id2)) {
            this.recentPairs.set(id2, new Set());
        }
        
        this.recentPairs.get(id1)!.add(id2);
        this.recentPairs.get(id2)!.add(id1);
        
        console.log("creating room");
        const room = this.roomManager.createRoom(user1, user2);
        
        this.clearQueue();
    }

    handleNext(socketId: string) {
        const roomId = this.roomManager.getRoomBySocketId(socketId);
        
        if (roomId) {
            const otherUser = this.roomManager.getOtherUserInRoom(roomId, socketId);
            const currentUser = this.users.find(x => x.socket.id === socketId);
            
            if (otherUser) {
                otherUser.socket.emit("user-left");
            }
            
            this.roomManager.closeRoom(roomId);
            
            if (currentUser) {
                currentUser.socket.emit("lobby");
                this.queue.push(socketId);
                this.clearQueue();
            }
        } else {
            const currentUser = this.users.find(x => x.socket.id === socketId);
            if (currentUser && !this.queue.includes(socketId)) {
                currentUser.socket.emit("lobby");
                this.queue.push(socketId);
                this.clearQueue();
            }
        }
    }

    // Handle nudity detection
    handleNudityDetected(socketId: string) {
        console.log("⚠️ Nudity detected by user:", socketId);
        
        const roomId = this.roomManager.getRoomBySocketId(socketId);
        
        if (roomId) {
            const otherUser = this.roomManager.getOtherUserInRoom(roomId, socketId);
            const currentUser = this.users.find(x => x.socket.id === socketId);
            
            if (otherUser) {
                // Notify partner that the other person was disconnected due to nudity
                console.log("Notifying partner:", otherUser.socket.id);
                otherUser.socket.emit("partner-nudity-detected");
                
                // Also emit user-left so partner's UI updates
                otherUser.socket.emit("user-left");
            }
            
            // Close the room
            this.roomManager.closeRoom(roomId);
            
            // Do NOT add the offender back to queue
            // They need to refresh or wait before reconnecting
            console.log("User", socketId, "disconnected due to inappropriate content");
        }
    }

    initHandlers(socket: Socket) {
        socket.on("offer", ({sdp, roomId}: {sdp: string, roomId: string}) => {
            this.roomManager.onOffer(roomId, sdp, socket.id);
        })

        socket.on("answer",({sdp, roomId}: {sdp: string, roomId: string}) => {
            this.roomManager.onAnswer(roomId, sdp, socket.id);
        })

        socket.on("add-ice-candidate", ({candidate, roomId, type}: {candidate: any, roomId: string, type?: "sender" | "receiver"}) => {
            this.roomManager.onIceCandidates(roomId, socket.id, candidate, type);
        });

        socket.on("send-message", ({message, roomId}: {message: string, roomId: string}) => {
            this.roomManager.onMessage(roomId, message, socket.id);
        });

        socket.on("typing", ({isTyping, roomId}: {isTyping: boolean, roomId: string}) => {
            this.roomManager.onTyping(roomId, isTyping, socket.id);
        });

        socket.on("next", () => {
            this.handleNext(socket.id);
        });

        // Nudity detection handler
        socket.on("nudity-detected", () => {
            this.handleNudityDetected(socket.id);
        });
    }
}