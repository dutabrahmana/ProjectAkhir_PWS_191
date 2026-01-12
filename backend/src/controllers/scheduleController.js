import db from '../config/db.js';

export const getSchedules = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ message: 'Tanggal wajib diisi' });
    }

    const [rows] = await db.query(
      `SELECT s.id, s.start_time, s.end_time,
              CASE WHEN b.id IS NULL THEN 'Tersedia' ELSE 'Dibooking' END as status
       FROM schedules s
       LEFT JOIN bookings b ON s.id = b.schedule_id
       WHERE s.date = ?
       ORDER BY s.start_time`,
      [date]
    );

    res.json(rows);
  } catch (err) {
    console.error('GET SCHEDULES ERROR:', err);
    res.status(500).json({ message: 'Database error' });
  }
};