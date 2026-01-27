const prisma = require('../prismaClient');
const path = require('path');

exports.getProfile = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const user = await prisma.user.findUnique({ where: { id }, select: { id: true, username: true, displayName: true, bio: true, avatarUrl: true, email: true, createdAt: true } });
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateProfile = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (req.user.id !== id) return res.status(403).json({ error: 'Forbidden' });
  const { displayName, bio } = req.body;
  try {
    const user = await prisma.user.update({ where: { id }, data: { displayName, bio } });
    const { password, ...safe } = user;
    res.json(safe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.uploadAvatar = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (req.user.id !== id) return res.status(403).json({ error: 'Forbidden' });
  if (!req.file) return res.status(400).json({ error: 'No file' });
  const avatarPath = `/uploads/${req.file.filename}`;
  try {
    const user = await prisma.user.update({ where: { id }, data: { avatarUrl: avatarPath } });
    const { password, ...safe } = user;
    res.json(safe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
