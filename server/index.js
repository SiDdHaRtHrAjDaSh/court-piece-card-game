const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

const rooms = {}; // { roomId: [ { id, name } ] }
const roomAdmins = {}; // { roomId: socket.id }
const gameState = {};

function generateDeck() {
  const suits = ['spades', 'hearts', 'diamonds', 'clubs'];
  const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const deck = [];
  for (const suit of suits) {
    for (const value of values) {
      deck.push({ suit, value });
    }
  }
  return deck;
}

function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.onAny((event, ...args) => {
    console.log('🔔 Event received:', event, args);
  });

  socket.on('create-room', ({ roomId, name }) => {
    console.log("creating room with ID:", roomId);
    if (rooms[roomId]) {
      console.log("here");
      socket.emit('room-exists');
      return;
    }
    rooms[roomId] = [{ id: socket.id, name }];
    roomAdmins[roomId] = socket.id;
    socket.join(roomId);
    console.log('Here');
    socket.emit('room-created', roomId);
    io.to(roomId).emit('players', rooms[roomId]);
  });

  socket.on('join-room', ({ roomId, name }) => {
    if (!rooms[roomId]) {
      socket.emit('room-not-found');
      return;
    }
    if (rooms[roomId].length >= 4) {
      socket.emit('room-full');
      return;
    }
    rooms[roomId].push({ id: socket.id, name });
    socket.join(roomId);
    io.to(roomId).emit('players', rooms[roomId]);
  });


socket.on('start-game', (roomId) => {
  if (roomAdmins[roomId] !== socket.id) {
    socket.emit('not-authorized');
    return;
  }

  const players = rooms[roomId] || [];
  const deck = shuffle(generateDeck());
  const cards = {};

  players.forEach((player) => {
    cards[player.id] = deck.splice(0, 13);
  });

  gameState[roomId] = {
    turnIndex: 0,
    playerOrder: players.map(p => p.id),
  };

  io.to(roomId).emit('cards', cards);
  io.to(roomId).emit('turn-update', gameState[roomId].playerOrder[0]); // Notify who starts
});


  socket.on('play-card', ({ roomId, card }) => {
  const state = gameState[roomId];
  if (!state) return;

  const currentPlayerId = state.playerOrder[state.turnIndex];

  if (socket.id !== currentPlayerId) {
    socket.emit('not-your-turn');
    return;
  }

  // Broadcast played card to room
  io.to(roomId).emit('card-played', { playerId: socket.id, card });

  // Advance turn
  state.turnIndex = (state.turnIndex + 1) % state.playerOrder.length;

  // Notify next player
  const nextPlayerId = state.playerOrder[state.turnIndex];
  io.to(roomId).emit('turn-update', nextPlayerId);
});


  socket.on('disconnect', () => {
    for (const roomId in rooms) {
      const playerIndex = rooms[roomId].findIndex(p => p.id === socket.id);
      if (playerIndex !== -1) {
        rooms[roomId].splice(playerIndex, 1);
        if (roomAdmins[roomId] === socket.id) {
          delete roomAdmins[roomId];
          io.to(roomId).emit('admin-left');
        }
        io.to(roomId).emit('players', rooms[roomId]);
      }
    }
  });
});

server.listen(3001, () => {
  console.log('Server running on http://localhost:3001');
});
