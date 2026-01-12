import db from '../config/db.js';

export const getFields = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name FROM fields');
    res.json(rows);
  } catch (err) {
    console.error('GET FIELDS ERROR:', err);
    res.status(500).json({ message: 'Database error' });
  }
};
