// src/managers/RoomManager.ts 
import { User } from "./UserManger";

let GLOBAL_ROOM_ID = 1;

interface Room {
    user1: User,
    user2: User,
}

export class RoomManager {
    public rooms: Map<string, Room>
    constructor() {
        this.rooms = new Map<string, Room>()
    }

    createRoom(user1: User, user2: User) {
        const roomId = this.generate().toString();
        console.log("Creating room with ID:", roomId);
        this.rooms.set(roomId, {
            user1, 
            user2,
        })
        console.log("Room created. Total rooms:", this.rooms.size);

        // User 1 is the WebRTC initiator (creates offer)
        user1.socket.emit("send-offer", {
            roomId,
            initiator: true,
            partnerName: user2.name
        });

        // User 2 is the WebRTC receiver (waits for offer, creates answer)
        user2.socket.emit("send-offer", {
            roomId,
            initiator: false,
            partnerName: user1.name
        });
        
        return roomId;
    }

    onOffer(roomId: string, sdp: string, senderSocketid: string) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return;
        }
        const receivingUser = room.user1.socket.id === senderSocketid ? room.user2 : room.user1;
        receivingUser?.socket.emit("offer", {
            sdp,
            roomId
        });
    }
    
    onAnswer(roomId: string, sdp: string, senderSocketid: string) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return;
        }
        const receivingUser = room.user1.socket.id === senderSocketid ? room.user2 : room.user1;
        receivingUser?.socket.emit("answer", {
            sdp,
            roomId
        });
    }

    onIceCandidates(roomId: string, senderSocketid: string, candidate: any, type?: "sender" | "receiver") {
        const room = this.rooms.get(roomId);
        if (!room) {
            return;
        }
        const receivingUser = room.user1.socket.id === senderSocketid ? room.user2 : room.user1;
        receivingUser?.socket.emit("add-ice-candidate", {
            candidate,
            type
        });
    }

    onMessage(roomId: string, message: string, senderSocketid: string) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return;
        }
        const receivingUser = room.user1.socket.id === senderSocketid ? room.user2 : room.user1;
        receivingUser?.socket.emit("receive-message", {
            message,
            timestamp: Date.now()
        });
    }

    onTyping(roomId: string, isTyping: boolean, senderSocketid: string) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return;
        }
        const receivingUser = room.user1.socket.id === senderSocketid ? room.user2 : room.user1;
        receivingUser?.socket.emit("partner-typing", {
            isTyping
        });
    }

    closeRoom(roomId: string) {
        this.rooms.delete(roomId);
    }

    getRoomBySocketId(socketId: string): string | null {
        for (const [roomId, room] of this.rooms.entries()) {
            if (room.user1.socket.id === socketId || room.user2.socket.id === socketId) {
                return roomId;
            }
        }
        return null;
    }

    getOtherUserInRoom(roomId: string, socketId: string): User | null {
        const room = this.rooms.get(roomId);
        if (!room) {
            return null;
        }
        return room.user1.socket.id === socketId ? room.user2 : room.user1;
    }

    generate() {
        return GLOBAL_ROOM_ID++;
    }
}