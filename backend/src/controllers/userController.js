import db from '../config/db.js';
import bcrypt from 'bcrypt';

// GET user profile by API key
export const getUserProfile = async (req, res) => {
    try {
        const { api_key } = req.query;

        if (!api_key) {
            return res.status(400).json({ message: 'API key diperlukan' });
        }

        const [users] = await db.query(
            'SELECT id, name, email, api_key FROM users WHERE api_key = ?',
            [api_key]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan' });
        }

        res.json(users[0]);
    } catch (err) {
        console.error('GET PROFILE ERROR:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

// UPDATE user profile (name, email)
export const updateUserProfile = async (req, res) => {
    try {
        const { api_key, name, email } = req.body;

        if (!api_key || !name || !email) {
            return res.status(400).json({ message: 'Data tidak lengkap' });
        }

        // Check if user exists
        const [users] = await db.query(
            'SELECT id FROM users WHERE api_key = ?',
            [api_key]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan' });
        }

        // Check if email already used by another user
        const [existingEmail] = await db.query(
            'SELECT id FROM users WHERE email = ? AND api_key != ?',
            [email, api_key]
        );

        if (existingEmail.length > 0) {
            return res.status(400).json({ message: 'Email sudah digunakan user lain' });
        }

        // Update profile
        await db.query(
            'UPDATE users SET name = ?, email = ? WHERE api_key = ?',
            [name, email, api_key]
        );

        res.json({ message: 'Profil berhasil diupdate' });
    } catch (err) {
        console.error('UPDATE PROFILE ERROR:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

// CHANGE password
export const changePassword = async (req, res) => {
    try {
        const { api_key, old_password, new_password } = req.body;

        if (!api_key || !old_password || !new_password) {
            return res.status(400).json({ message: 'Data tidak lengkap' });
        }

        // Get user
        const [users] = await db.query(
            'SELECT id, password FROM users WHERE api_key = ?',
            [api_key]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan' });
        }

        const user = users[0];

        // Verify old password
        const isMatch = await bcrypt.compare(old_password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Password lama tidak sesuai' });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(new_password, 10);

        // Update password
        await db.query(
            'UPDATE users SET password = ? WHERE api_key = ?',
            [hashedPassword, api_key]
        );

        res.json({ message: 'Password berhasil diubah' });
    } catch (err) {
        console.error('CHANGE PASSWORD ERROR:', err);
        res.status(500).json({ message: 'Server error' });
    }
};
