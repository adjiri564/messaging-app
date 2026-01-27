const express = require('express');
const router = express.Router();
const friendsController = require('../controllers/friendsController');
const auth = require('../middleware/auth');

router.post('/', auth, friendsController.addFriend);
router.get('/', auth, friendsController.listFriends);
router.get('/online', auth, friendsController.onlineUsers);
router.delete('/:id', auth, friendsController.removeFriend);

module.exports = router;
