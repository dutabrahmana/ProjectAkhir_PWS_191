import express from 'express';
import {
  adminLogin,
  getVerifikasi,
  verifikasiBooking,
  getAllBooking,
  getAllUsers,
  getAllCustomers,
  deleteUser,
  updateUser,
  deleteBooking
} from '../controllers/adminController.js';

const router = express.Router();

// login admin
router.post('/login', adminLogin);

// booking yang MENUNGGU VERIFIKASI
router.get('/verifikasi', getVerifikasi);

// admin klik tombol verifikasi
router.post('/verifikasi', verifikasiBooking);

// semua data booking (laporan)
router.get('/bookings', getAllBooking);

// hapus booking
router.delete('/bookings/:id', deleteBooking);

// daftar user yang terdaftar
router.get('/users', getAllUsers);

// daftar customer (nama pemesan unik)
router.get('/customers', getAllCustomers);

// hapus user
router.delete('/users/:id', deleteUser);

// update user
router.put('/users/:id', updateUser);

export default router;
