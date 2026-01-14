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
    private recentPairs: Map<string, Set<string>>; // Track recent pairs to avoid immediate reconnection
    
    constructor() {
        this.users = [];
        this.queue = [];
        this.roomManager = new RoomManager();
        this.recentPairs = new Map();
    }

    addUser(name: string, socket: Socket) {
        this.users.push({
            name, socket
        })
        this.queue.push(socket.id);
        socket.emit("lobby");
        this.clearQueue()
        this.initHandlers(socket);
    }

    removeUser(socketId: string) {
        const user = this.users.find(x => x.socket.id === socketId);
        
        // Check if user was in a room
        const roomId = this.roomManager.getRoomBySocketId(socketId);
        if (roomId) {
            const otherUser = this.roomManager.getOtherUserInRoom(roomId, socketId);
            if (otherUser) {
                // When browser closes, notify but DON'T add to queue
                otherUser.socket.emit("user-disconnected");
            }
            this.roomManager.closeRoom(roomId);
        }
        
        // Clean up recent pairs tracking
        this.recentPairs.delete(socketId);
        this.recentPairs.forEach((set) => set.delete(socketId));
        
        this.users = this.users.filter(x => x.socket.id !== socketId);
        this.queue = this.queue.filter(x => x !== socketId);
    }

    // Randomize array using Fisher-Yates shuffle
    shuffleArray<T>(array: T[]): T[] {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    // Find a valid pair that haven't been recently connected
    findValidPair(queueCopy: string[]): [string, string] | null {
        const shuffled = this.shuffleArray(queueCopy);
        
        for (let i = 0; i < shuffled.length - 1; i++) {
            for (let j = i + 1; j < shuffled.length; j++) {
                const id1 = shuffled[i];
                const id2 = shuffled[j];
                
                // Check if these two were recently paired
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
        
        // If no valid pair found (all were recently paired), 
        // clear recent pairs and return random pair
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

        // Find a valid pair that weren't recently connected
        const pair = this.findValidPair(this.queue);
        
        if (!pair) {
            return;
        }
        
        const [id1, id2] = pair;
        console.log("Pairing:", id1, "with", id2);
        
        // Remove from queue
        this.queue = this.queue.filter(x => x !== id1 && x !== id2);
        
        const user1 = this.users.find(x => x.socket.id === id1);
        const user2 = this.users.find(x => x.socket.id === id2);

        if (!user1 || !user2) {
            return;
        }
        
        // Track this pair to avoid immediate reconnection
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
        
        // Continue matching if there are more users in queue
        this.clearQueue();
    }

    handleNext(socketId: string) {
        // Find the room the user is in
        const roomId = this.roomManager.getRoomBySocketId(socketId);
        
        if (roomId) {
            const otherUser = this.roomManager.getOtherUserInRoom(roomId, socketId);
            const currentUser = this.users.find(x => x.socket.id === socketId);
            
            if (otherUser) {
                // Notify the other user but DON'T add them to queue
                // They must click Next themselves
                otherUser.socket.emit("user-left");
            }
            
            // Close the current room
            this.roomManager.closeRoom(roomId);
            
            // Add current user to queue and try to match immediately
            if (currentUser) {
                currentUser.socket.emit("lobby");
                this.queue.push(socketId);
                
                // Try to match this user immediately with someone waiting
                this.clearQueue();
            }
        } else {
            // User is not in a room (maybe they were abandoned and now clicking Next)
            // Just add them to queue
            const currentUser = this.users.find(x => x.socket.id === socketId);
            if (currentUser && !this.queue.includes(socketId)) {
                currentUser.socket.emit("lobby");
                this.queue.push(socketId);
                
                // Try to match immediately
                this.clearQueue();
            }
        }
    }

    initHandlers(socket: Socket) {
        socket.on("offer", ({sdp, roomId}: {sdp: string, roomId: string}) => {
            this.roomManager.onOffer(roomId, sdp, socket.id);
        })

        socket.on("answer",({sdp, roomId}: {sdp: string, roomId: string}) => {
            this.roomManager.onAnswer(roomId, sdp, socket.id);
        })

        socket.on("add-ice-candidate", ({candidate, roomId, type}) => {
            this.roomManager.onIceCandidates(roomId, socket.id, candidate, type);
        });

        socket.on("send-message", ({message, roomId}: {message: string, roomId: string}) => {
            console.log("=== SEND MESSAGE EVENT ===");
            console.log("  - Message:", message);
            console.log("  - RoomId:", roomId, "Type:", typeof roomId);
            console.log("  - SocketId:", socket.id);
            console.log("  - Available rooms:", Array.from(this.roomManager.rooms.keys()));
            this.roomManager.onMessage(roomId, message, socket.id);
        });

        socket.on("next", () => {
            this.handleNext(socket.id);
        });
    }
}