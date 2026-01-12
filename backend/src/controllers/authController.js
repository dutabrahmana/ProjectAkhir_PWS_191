import db from '../config/db.js';
import crypto from 'crypto';

/* REGISTER */
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Data tidak lengkap' });
    }

    const apiKey = crypto.randomBytes(16).toString('hex');

    await db.query(
      'INSERT INTO users (name, email, password, api_key) VALUES (?, ?, ?, ?)',
      [name, email, password, apiKey]
    );

    res.json({ api_key: apiKey });
  } catch (err) {
    console.error('REGISTER ERROR:', err);
    res.status(500).json({ message: 'Register gagal' });
  }
};

/* LOGIN */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email & password wajib diisi' });
    }

    const [rows] = await db.query(
      'SELECT api_key FROM users WHERE email = ? AND password = ?',
      [email, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    res.json({ api_key: rows[0].api_key });
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
