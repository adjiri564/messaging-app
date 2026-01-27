const express = require('express');
const router = express.Router();
const messagesController = require('../controllers/messagesController');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
	destination: function (req, file, cb) {
		cb(null, path.join(__dirname, '..', '..', 'uploads'))
	},
	filename: function (req, file, cb) {
		const ext = path.extname(file.originalname)
		cb(null, `msg_${Date.now()}${ext}`)
	}
});

const upload = multer({
	storage,
	limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
	fileFilter: (req, file, cb) => {
		if (!file.mimetype.startsWith('image/')) return cb(new Error('Only images allowed'))
		cb(null, true)
	}
});

// Accept multipart/form-data for message sends (optional attachment in field 'attachment')
router.post('/', auth, upload.single('attachment'), messagesController.sendMessage);
router.get('/', auth, messagesController.getConversation);
router.get('/conversations', auth, messagesController.getConversations);

module.exports = router;
