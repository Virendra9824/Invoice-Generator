const asyncHandler = require('express-async-handler');
const User = require('../models/User');

const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
});

const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json({ success: true, data: user });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const { name, email, role, isActive } = req.body;
  user.name = name || user.name;
  user.email = email || user.email;
  if (role) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;

  const updatedUser = await user.save();
  res.json({ success: true, data: updatedUser });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isActive = false;
  await user.save();

  res.json({ success: true, message: 'User deactivated successfully' });
});

module.exports = { getUsers, getUser, updateUser, deleteUser };
