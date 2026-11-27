import Contact from '../models/Contact.js';

const pick = ({ name, email, message }) => ({ name, email, message });

// CREATE  POST /api/contacts
export const create = async (req, res) => {
  try {
    res.status(201).json(await Contact.create(pick(req.body)));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// READ ALL  GET /api/contacts
export const getAll = async (req, res) => {
  try {
    res.json(await Contact.find().sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// READ ONE  GET /api/contacts/:id
export const getById = async (req, res) => {
  try {
    const item = await Contact.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};

// UPDATE  PUT /api/contacts/:id
export const update = async (req, res) => {
  try {
    const item = await Contact.findByIdAndUpdate(req.params.id, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE ONE  DELETE /api/contacts/:id
export const remove = async (req, res) => {
  try {
    const item = await Contact.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Contact deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};

// DELETE ALL  DELETE /api/contacts
export const removeAll = async (req, res) => {
  try {
    const result = await Contact.deleteMany({});
    res.json({ message: 'All contacts deleted', deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};