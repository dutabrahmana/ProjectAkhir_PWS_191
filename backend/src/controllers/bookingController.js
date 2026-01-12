import db from '../config/db.js';

export const createBooking = async (req, res) => {
  try {
    const { api_key, field_id, schedule_id, customer_name } = req.body;

    // Enhanced validation
    if (!api_key || !field_id || !schedule_id) {
      return res.status(400).json({ message: 'Data tidak lengkap' });
    }

    // cek user
    const [users] = await db.query(
      'SELECT api_key FROM users WHERE api_key = ?',
      [api_key]
    );
    if (users.length === 0) {
      return res.status(401).json({ message: 'API key tidak valid' });
    }

    // cek schedule
    const [schedules] = await db.query(
      'SELECT id FROM schedules WHERE id = ?',
      [schedule_id]
    );
    if (schedules.length === 0) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan' });
    }

    // cek bentrok
    const [booked] = await db.query(
      'SELECT id FROM bookings WHERE schedule_id = ?',
      [schedule_id]
    );
    if (booked.length > 0) {
      return res.status(400).json({ message: 'Jadwal sudah dibooking' });
    }

    const total = 100000;
    const dp = Math.floor(total * 0.3);

    // Simpan dengan nama customer
    await db.query(
      `INSERT INTO bookings (user_api_key, field_id, schedule_id, total, dp, customer_name)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [api_key, field_id, schedule_id, total, dp, customer_name || null]
    );

    res.json({
      message: 'Booking berhasil',
      total,
      dp,
      rekening: 'BCA 1234567890 a.n Futsal Center'
    });
  } catch (err) {
    console.error('BOOKING ERROR:', err);
    res.status(500).json({ message: 'Gagal booking' });
  }
};