import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());

// Serve static frontend files from 'dist' directory
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// Fallback to index.html for React Router
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', 
    methods: ['GET', 'POST']
  }
});

// Using an object to store users by USER ID
const users = {};
// Store message timeouts separately so they aren't broadcasted to clients
const timeouts = {};
// Track authenticated admin sockets
const adminSockets = new Set();
// Current global announcement
let currentAnnouncement = '';

io.on('connection', (socket) => {
  console.log('connected:', socket.id);

  socket.on('join', (userData) => {
    const APP_VERSION = '1.0.1'; // Must match package.json
    if (userData.version !== APP_VERSION) {
      socket.emit('versionMismatch', { current: APP_VERSION });
      return;
    }

    const userId = userData.id; // Unique ID from localStorage
    socket.userId = userId; // Associate this socket with the user ID

    if (!users[userId]) {
      // Avoid overlapping logic
      let newX, newY;
      let overlapping = true;
      let attempts = 0;
      while (overlapping && attempts < 50) {
        newX = Math.random() * 80 + 10;
        newY = Math.random() * 70 + 10;
        overlapping = false;
        for (const uid in users) {
          const u = users[uid];
          // Euclidean distance squared percentage
          const distSq = Math.pow(u.x - newX, 2) + Math.pow(u.y - newY, 2);
          if (distSq < 100) { // dist must be > 10%
            overlapping = true;
            break;
          }
        }
        attempts++;
      }

      // New user
      users[userId] = {
        ...userData,
        status: 'focused', 
        statusMsg: userData.statusMsg || '',
        x: newX, 
        y: newY,
        delay: Math.random() * 5,
        duration: Math.random() * 2 + 3,
        sockets: [socket.id] // Keep track of multiple tabs
      };
    } else {
      // Same user opened another tab
      users[userId].sockets.push(socket.id);
      // Update nickname/dept in case they changed it
      users[userId].nickname = userData.nickname;
      users[userId].department = userData.department;
    }
    
    io.emit('users', Object.values(users));

    // Send the current announcement to the newly joined user
    if (currentAnnouncement) {
      socket.emit('announcement', currentAnnouncement);
    }
  });

  socket.on('updateStatus', (status) => {
    const userId = socket.userId;
    if (userId && users[userId]) {
      users[userId].status = status;
      io.emit('users', Object.values(users));
    }
  });

  socket.on('updateStatusMsg', (statusMsg) => {
    const userId = socket.userId;
    if (userId && users[userId]) {
      users[userId].statusMsg = statusMsg.substring(0, 20);
      io.emit('users', Object.values(users));
    }
  });

  socket.on('adminAuth', (pw, cb) => {
    const ADMIN_PW = process.env.ADMIN_PASSWORD || 'skdmldkagh';
    if (pw === ADMIN_PW) {
      adminSockets.add(socket.id);
      cb(true);
    } else {
      cb(false);
    }
  });

  socket.on('announce', (text) => {
    if (adminSockets.has(socket.id)) {
      const cleanText = (text || '').trim().substring(0, 100);
      currentAnnouncement = cleanText;
      io.emit('announcement', currentAnnouncement);
    }
  });

  socket.on('sendMessage', (msg) => {
    const userId = socket.userId;
    if (userId && users[userId] && msg.trim()) {
      users[userId].message = msg.substring(0, 30);
      io.emit('users', Object.values(users));

      // Also broadcast to chat log
      io.emit('chat', {
        nickname: users[userId].nickname,
        message: msg.substring(0, 30),
        timestamp: Date.now()
      });
      
      if (timeouts[userId]) clearTimeout(timeouts[userId]);
      timeouts[userId] = setTimeout(() => {
        if (users[userId]) {
          delete users[userId].message;
          io.emit('users', Object.values(users));
        }
        delete timeouts[userId];
      }, 5000);
    }
  });

  socket.on('disconnect', () => {
    console.log('disconnected:', socket.id);
    adminSockets.delete(socket.id);
    const userId = socket.userId;
    if (userId && users[userId]) {
      // Remove this specific tab
      users[userId].sockets = users[userId].sockets.filter(id => id !== socket.id);
      
      // If no tabs remain open for this user, delete the user entirely
      if (users[userId].sockets.length === 0) {
        delete users[userId];
        io.emit('users', Object.values(users));
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
