import express from 'express';
import { getCourts, tambahLapangan } from '../controllers/courtController.js';

const router = express.Router();

router.get('/', getCourts);
router.post('/tambah', tambahLapangan); // ADMIN ONLY

export default router;
