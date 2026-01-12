import db from '../config/db.js';

export const getCourts = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, price FROM fields');
    res.json(rows);
  } catch (err) {
    console.error('GET COURTS ERROR:', err);
    res.status(500).json({ message: 'Database error' });
  }
};

export const tambahLapangan = async (req, res) => {
  const { role } = req.body;
  if (role !== 'admin') {
    return res.status(403).json({ message: 'Akses hanya untuk admin' });
  }
  res.json({ message: 'Lapangan berhasil ditambahkan (ADMIN)' });
};