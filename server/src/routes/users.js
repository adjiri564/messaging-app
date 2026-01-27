const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', '..', 'uploads'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `avatar_${Date.now()}${ext}`);
  }
});

const upload = multer({ storage });

router.get('/', async (req, res) => {
  // delegate to index in main server for simple search; keep for compatibility
  res.status(204).end();
});

router.get('/:id', userController.getProfile);
router.patch('/:id', auth, userController.updateProfile);
router.post('/:id/avatar', auth, upload.single('avatar'), userController.uploadAvatar);

module.exports = router;
