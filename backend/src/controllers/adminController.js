import db from '../config/db.js';

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email & password wajib diisi' });
    }

    // Hardcode admin credentials (bisa diganti dengan env atau config)
    const ADMIN_EMAIL = 'admin@gmail.com';
    const ADMIN_PASSWORD = 'admin123';

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      // Generate atau ambil API key khusus admin
      const adminApiKey = 'admin_key_' + Date.now();
      res.json({ api_key: adminApiKey, message: 'Login admin berhasil' });
    } else {
      res.status(401).json({ message: 'Email atau password admin salah' });
    }
  } catch (err) {
    console.error('ADMIN LOGIN ERROR:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getVerifikasi = async (req, res) => {
  const [rows] = await db.query(`
    SELECT 
      b.id,
      b.customer_name,
      u.email,
      DATE_FORMAT(CONVERT_TZ(s.date, '+00:00', '+07:00'), '%Y-%m-%d') AS date,
      s.start_time,
      s.end_time,
      f.name AS lapangan,
      b.bukti_pembayaran,
      b.status
    FROM bookings b
    JOIN users u ON u.api_key = b.user_api_key
    JOIN schedules s ON s.id = b.schedule_id
    JOIN fields f ON f.id = b.field_id
    WHERE b.status = 'MENUNGGU_VERIFIKASI'
    ORDER BY s.date
  `);

  res.json(rows);
};

export const verifikasiBooking = async (req, res) => {
  const { id } = req.body;

  await db.query(
    "UPDATE bookings SET status='LUNAS', payment_status='paid' WHERE id=?",
    [id]
  );

  res.json({ message: 'Booking berhasil diverifikasi' });
};

export const getAllBooking = async (req, res) => {
  const [rows] = await db.query(`
    SELECT 
      b.id,
      b.customer_name,
      b.user_api_key,
      u.email,
      DATE_FORMAT(CONVERT_TZ(s.date, '+00:00', '+07:00'), '%Y-%m-%d') AS date,
      s.start_time,
      s.end_time,
      f.name AS lapangan,
      b.status
    FROM bookings b
    JOIN users u ON u.api_key = b.user_api_key
    JOIN schedules s ON s.id = b.schedule_id
    JOIN fields f ON f.id = b.field_id
    ORDER BY s.date
  `);
  res.json(rows);
};
export const getAllUsers = async (req, res) => {
  const [rows] = await db.query(`
    SELECT id, name, email, api_key
    FROM users
    ORDER BY id DESC
  `);
  res.json(rows);
};

export const getAllCustomers = async (req, res) => {
  const [rows] = await db.query(`
    SELECT DISTINCT customer_name
    FROM bookings
    WHERE customer_name IS NOT NULL AND customer_name <> ''
    ORDER BY customer_name ASC
  `);
  res.json(rows);
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;
  await db.query('DELETE FROM users WHERE id = ?', [id]);
  res.json({ message: 'User berhasil dihapus' });
};

export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, api_key } = req.body;
  await db.query(
    'UPDATE users SET name = ?, email = ?, api_key = ? WHERE id = ?',
    [name, email, api_key, id]
  );
  res.json({ message: 'User berhasil diupdate' });
};

export const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;

    // Validasi ID
    if (!id || id === 'undefined' || isNaN(parseInt(id))) {
      console.log('Invalid booking ID:', id);
      return res.status(400).json({ message: 'ID booking tidak valid' });
    }

    console.log('Deleting booking with ID:', id);

    // Cek dulu apakah booking ada
    const [checkResult] = await db.query('SELECT id FROM bookings WHERE id = ?', [id]);

    if (!checkResult || checkResult.length === 0) {
      console.log('Booking not found in database, returning 404');
      return res.status(404).json({ message: 'Booking tidak ditemukan' });
    }

    // Hapus booking
    const [result] = await db.query('DELETE FROM bookings WHERE id = ?', [id]);

    console.log('Delete result:', result);
    console.log('Affected rows:', result?.affectedRows || 'undefined');

    if (!result || result.affectedRows === 0) {
      console.log('Delete failed, returning 500');
      return res.status(500).json({ message: 'Gagal menghapus booking' });
    }

    console.log('Delete successful, returning 200');
    res.json({ message: 'Booking berhasil dihapus' });
  } catch (err) {
    console.error('DELETE BOOKING ERROR:', err);
    res.status(500).json({ message: 'Gagal menghapus booking' });
  }
};
