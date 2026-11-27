import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const toPublic = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role });

// POST /api/users (public sign-up). The role is never read from the request.
export const create = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.create({ name, email, password, role: 'user' });
    res.status(201).json(toPublic(user));
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Email already in use' });
    res.status(400).json({ message: err.message });
  }
};

// POST /api/users/signin
export const signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });
    res.json({ token, user: toPublic(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/users/signout
export const signout = (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Signed out' });
};

// GET /api/users/me
export const me = (req, res) => res.json(toPublic(req.user));

// GET /api/users (admin)
export const getAll = async (req, res) => {
  try {
    res.json(await User.find().sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/:id
export const getById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });
    res.json(user);
  } catch {
    res.status(400).json({ message: 'Invalid id' });
  }
};

// PUT /api/users/:id (only an admin can change the role)
export const update = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;
    if (role && req.user.role === 'admin') user.role = role;

    await user.save();
    res.json(toPublic(user));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/users/:id (admin)
export const remove = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'User deleted' });
  } catch {
    res.status(400).json({ message: 'Invalid id' });
  }
};

// DELETE /api/users (admin, keeps the calling admin)
export const removeAll = async (req, res) => {
  try {
    const result = await User.deleteMany({ _id: { $ne: req.user._id } });
    res.json({ message: 'Users deleted', deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};