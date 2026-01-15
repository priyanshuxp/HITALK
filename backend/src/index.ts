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


const userManager = new UserManager();

io.on('connection', (socket: Socket) => {
  console.log('a user connected');
  userManager.addUser("randomName", socket);
  socket.on("disconnect", () => {
    console.log("user disconnected");
    userManager.removeUser(socket.id);
  })
});

const PORT = Number(process.env.PORT) || 3000;
server.listen(PORT);

// server.listen(3000, () => {
//     console.log('listening on *:3000');
// });