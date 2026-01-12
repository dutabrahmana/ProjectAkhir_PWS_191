import express from 'express';
import cors from 'cors';

import scheduleRoutes from './routes/scheduleRoutes.js';
import fieldRoutes from './routes/fieldRoutes.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/schedules', scheduleRoutes);
app.use('/api/fields', fieldRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);


app.use('/uploads', express.static('uploads'));
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/uploads', express.static('uploads'));



export default app;


