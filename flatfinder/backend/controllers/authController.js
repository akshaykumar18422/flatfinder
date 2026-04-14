const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  createUser,
  deleteUser: deleteMemoryUser,
  findUserByEmail,
  findUserById,
  isMemoryStoreEnabled,
  listUsers,
  matchUserPassword,
  publicUserFields,
  updateUser,
} = require('../utils/memoryStore');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (isMemoryStoreEnabled()) {
      const userExists = findUserByEmail(email);
      if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const user = createUser({ name, email, password, phone });
      return res.status(201).json({
        ...user,
        token: generateToken(user._id),
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, email, password, phone });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    if (isMemoryStoreEnabled()) {
      const user = findUserByEmail(email);
      if (!user || !(await matchUserPassword(user._id, password))) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const publicUser = publicUserFields(user);
      return res.json({
        ...publicUser,
        token: generateToken(publicUser._id),
      });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    if (isMemoryStoreEnabled()) {
      const user = findUserById(req.user._id);
      return res.json(publicUserFields(user));
    }

    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    if (isMemoryStoreEnabled()) {
      const user = updateUser(req.user._id, {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        password: req.body.password,
      });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      return res.json({
        ...user,
        token: generateToken(user._id),
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.phone = req.body.phone || user.phone;
    if (req.body.password) user.password = req.body.password;

    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      token: generateToken(updatedUser._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    if (isMemoryStoreEnabled()) {
      return res.json(listUsers());
    }

    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    if (isMemoryStoreEnabled()) {
      const removed = deleteMemoryUser(req.params.id);
      if (!removed) return res.status(404).json({ message: 'User not found' });
      return res.json({ message: 'User deleted successfully' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, getProfile, updateProfile, getAllUsers, deleteUser };
