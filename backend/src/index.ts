// src/index.ts 
import dotenv from "dotenv";
dotenv.config();

import { Socket } from "socket.io";
import http from "http";

import express, { Request, Response } from 'express';
import { Server } from 'socket.io';
import { UserManager } from "./managers/UserManger";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

app.use(express.json());

app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    online: userManager.getOnlineCount(),
    timestamp: new Date().toISOString()
  });
});

const userManager = new UserManager();

io.on('connection', (socket: Socket) => {
  const queryName = typeof socket.handshake.query?.name === "string" ? socket.handshake.query.name.trim() : "";
  const authName = typeof socket.handshake.auth?.name === "string" ? socket.handshake.auth.name.trim() : "";
  const initialName = authName || queryName || "Stranger";

  console.log(`a user connected: ${socket.id} (name: ${initialName})`);
  userManager.addUser(initialName, socket);

  socket.on("set-name", ({ name }: { name: string }) => {
    if (typeof name === "string" && name.trim()) {
      userManager.updateUserName(socket.id, name.trim());
    }
  });

  socket.on("disconnect", () => {
    console.log("user disconnected:", socket.id);
    userManager.removeUser(socket.id);
  });
});

const PORT = Number(process.env.PORT) || 3000;
server.listen(PORT, () => {
  console.log(`HiTalk Backend listening on port ${PORT}`);
});