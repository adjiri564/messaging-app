require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const prisma = require('./prismaClient');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const messagesRoutes = require('./routes/messages');
const friendsRoutes = require('./routes/friends');

const app = express();
app.use(cors());
app.use(express.json());

// serve uploads
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', async (req, res) => {
  res.json({ status: 'ok' });
});

// Search users
app.get('/api/users', async (req, res) => {
  const q = req.query.q || '';
  try {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } }
        ]
      },
      select: { id: true, username: true, displayName: true, avatarUrl: true }
    });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/friends', friendsRoutes);

// serve built client (production) - static and SPA fallback
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist')
app.use(express.static(clientDist))
app.get('*', (req, res) => {
  // don't serve index.html for API routes
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'Not found' })
  res.sendFile(path.join(clientDist, 'index.html'))
})

// basic error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Server error' });
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
