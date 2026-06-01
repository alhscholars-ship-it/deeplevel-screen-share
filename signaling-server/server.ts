import express from 'express';
import http from 'http';
import { Server } from 'socket.io';

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

io.on('connection', (socket) => {
  console.log('Connected:', socket.id);

  socket.on('join-session', (sessionCode) => {
    socket.join(sessionCode);

    console.log(
      `${socket.id} joined ${sessionCode}`
    );

    io.to(sessionCode).emit(
      'participant-joined',
      {
        socketId: socket.id,
        sessionCode,
      }
    );
  });

  socket.on('offer', (payload) => {
    console.log('OFFER', payload.sessionCode);

    socket.to(payload.sessionCode)
      .emit('offer', payload);
  });

  socket.on('answer', (payload) => {
    console.log('ANSWER', payload.sessionCode);

    socket.to(payload.sessionCode)
      .emit('answer', payload);
  });

  socket.on('ice-candidate', (payload) => {
    console.log('ICE', payload.sessionCode);

    socket.to(payload.sessionCode)
      .emit('ice-candidate', payload);
  });

  socket.on('disconnect', () => {
    console.log(
      'Disconnected:',
      socket.id
    );
  });
});

app.get('/', (_, res) => {
  res.json({
    status: 'ok',
    service: 'DeepLevel Signaling Server',
  });
});

const PORT =
  Number(process.env.PORT) || 4000;

server.listen(PORT, () => {
  console.log(
    `DeepLevel signaling server running on port ${PORT}`
  );
});
