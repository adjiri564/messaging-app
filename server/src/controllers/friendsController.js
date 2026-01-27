const prisma = require('../prismaClient');

exports.addFriend = async (req, res) => {
  const userId = req.user.id;
  const { friendId } = req.body;
  if (!friendId) return res.status(400).json({ error: 'friendId required' });
  if (friendId === userId) return res.status(400).json({ error: 'Cannot add yourself' });
  try {
    const created = await prisma.friendship.create({ data: { userId, friendId, status: 'accepted' } });
    res.json(created);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'Friendship already exists' });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.listFriends = async (req, res) => {
  const userId = req.user.id;
  try {
    const friends = await prisma.friendship.findMany({
      where: { OR: [{ userId }, { friendId: userId }] },
      include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true, lastSeen: true } }, friend: { select: { id: true, username: true, displayName: true, avatarUrl: true, lastSeen: true } } },
      orderBy: { createdAt: 'desc' }
    });
    // normalize other user
    const list = friends.map(f => {
      const other = f.userId === userId ? f.friend : f.user;
      return { id: other.id, username: other.username, displayName: other.displayName, avatarUrl: other.avatarUrl, lastSeen: other.lastSeen };
    });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.removeFriend = async (req, res) => {
  const userId = req.user.id;
  const friendId = parseInt(req.params.id, 10);
  try {
    await prisma.friendship.deleteMany({ where: { OR: [{ userId, friendId }, { userId: friendId, friendId: userId }] } });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.onlineUsers = async (req, res) => {
  // return users with lastSeen within the last `threshold` milliseconds
  const thresholdMs = 1000 * 60 * 5; // 5 minutes
  try {
    const since = new Date(Date.now() - thresholdMs);
    const users = await prisma.user.findMany({ where: { lastSeen: { gte: since } }, select: { id: true, username: true, displayName: true, avatarUrl: true, lastSeen: true } });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
