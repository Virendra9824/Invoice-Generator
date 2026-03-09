const express = require('express');
const router = express.Router();
const { getUsers, getUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

router.route('/').get(protect, isAdmin, getUsers);
router.route('/:id').get(protect, isAdmin, getUser).put(protect, isAdmin, updateUser).delete(protect, isAdmin, deleteUser);

module.exports = router;
