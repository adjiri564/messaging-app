const prisma = require('../prismaClient');

exports.sendMessage = async (req, res) => {
  const senderIdRaw = req.user.id;
  const { recipientId: recipientIdRaw, text } = req.body;
  const senderId = Number.parseInt(senderIdRaw, 10);
  const recipientId = Number.parseInt(recipientIdRaw, 10);
  // if multer stored a file, build attachmentUrl
  let attachmentUrl = null
  if (req.file) {
    attachmentUrl = `/uploads/${req.file.filename}`
  }
  if (!Number.isInteger(recipientId) || (!text && !attachmentUrl)) return res.status(400).json({ error: 'Missing or invalid recipientId / missing content' });
  try {
    const recipient = await prisma.user.findUnique({ where: { id: recipientId } });
    if (!recipient) return res.status(404).json({ error: 'Recipient not found' });
    const message = await prisma.message.create({
      data: {
        senderId,
        recipientId,
        text: text || null,
        attachmentUrl: attachmentUrl || null
      }
    });
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getConversation = async (req, res) => {
  const me = req.user.id;
  const other = parseInt(req.query.userId, 10);
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '50', 10);
  if (!other) return res.status(400).json({ error: 'userId query required' });
  try {
    const where = {
      OR: [
        { senderId: me, recipientId: other },
        { senderId: other, recipientId: me }
      ]
    };
    const messages = await prisma.message.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      skip: (page - 1) * limit,
      take: limit
    });
    res.json({ messages, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getConversations = async (req, res) => {
  const me = req.user.id;
  try {
    const recent = await prisma.message.findMany({
      where: {
        OR: [{ senderId: me }, { recipientId: me }]
      },
      orderBy: { createdAt: 'desc' },
      take: 200
    });
    const map = new Map();
    for (const m of recent) {
      const otherId = m.senderId === me ? m.recipientId : m.senderId;
      if (!map.has(otherId)) map.set(otherId, m);
    }
    const convos = [];
    for (const [otherId, lastMessage] of map.entries()) {
      const user = await prisma.user.findUnique({ where: { id: otherId }, select: { id: true, username: true, displayName: true, avatarUrl: true } });
      convos.push({ user, lastMessage });
    }
    // sort by lastMessage.createdAt desc
    convos.sort((a, b) => b.lastMessage.createdAt - a.lastMessage.createdAt);
    res.json(convos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
