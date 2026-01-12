import db from '../config/db.js';

export const uploadPayment = async (req, res) => {
  try {
    const { api_key, schedule_id } = req.body;

    if (!api_key || !schedule_id || !req.file) {
      return res.status(400).json({ message: 'Data tidak lengkap' });
    }

    // simpan nama file
    const filename = req.file.filename;

    // update booking
    await db.query(
      `UPDATE bookings 
       SET bukti_pembayaran = ?, status = 'MENUNGGU_VERIFIKASI'
       WHERE schedule_id = ? AND user_api_key = ?`,
      [filename, schedule_id, api_key]
    );

    res.json({
      message: 'Bukti pembayaran berhasil diupload'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Upload gagal' });
  }
};
