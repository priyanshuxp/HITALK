// src/index.ts 
import dotenv from "dotenv";
dotenv.config();

import { Socket } from "socket.io";
import http from "http";

import express from 'express';
import { Server } from 'socket.io';
import { UserManager } from "./managers/UserManger";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});


// const io = new Server(server, {
//   cors: {
//     origin: [
//       "https://hitalk.vercel.app"
//     ],
//     methods: ["GET", "POST"]
//   }
// });


app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    online: userManager.getOnlineCount(),
    timestamp: new Date().toISOString()
  });
});

const userManager = new UserManager();

io.on('connection', (socket: Socket) => {
  console.log('a user connected:', socket.id);
  userManager.addUser("randomName", socket);

  socket.on("disconnect", () => {
    console.log("user disconnected:", socket.id);
    userManager.removeUser(socket.id);
  });
});

const PORT = Number(process.env.PORT) || 3000;
server.listen(PORT, () => {
  console.log(`HiTalk Backend listening on port ${PORT}`);
});