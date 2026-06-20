const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

socket.on("join_room", (room) => {
  socket.join(room);

  console.log(`User joined room: ${room}`);

  const clients = Array.from(
    io.sockets.adapter.rooms.get(room) || []
  );

  socket.emit("all_users", clients.filter(id => id !== socket.id));

  socket.to(room).emit("user_joined", socket.id);
});

  socket.on("sending_signal", (payload) => {
    io.to(payload.userToSignal).emit("user_signal", {
      signal: payload.signal,
      callerID: payload.callerID,
    });
  });

  socket.on("returning_signal", (payload) => {
    io.to(payload.callerID).emit("receiving_returned_signal", {
      signal: payload.signal,
      id: socket.id,
    });
  });

  socket.on("send_message", (data) => {
    io.to(data.room).emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected");
  });
});

server.listen(5000, () => {
  console.log("Server Running on Port 5000");
});