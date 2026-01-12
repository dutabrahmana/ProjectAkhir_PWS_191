import express from 'express';
import multer from 'multer';
import { uploadPayment } from '../controllers/paymentController.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

router.post('/upload', upload.single('bukti'), uploadPayment);

export default router;
