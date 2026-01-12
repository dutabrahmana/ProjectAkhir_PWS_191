// admin-edit-user.js
// Handles fetching user data and submitting updates

const API = 'http://localhost:3000/api';

// Get user data from sessionStorage
const userDataStr = sessionStorage.getItem('editUserData');
if (!userDataStr) {
    alert('Data pengguna tidak ditemukan');
    window.location.href = 'admin.html';
}

const userData = JSON.parse(userDataStr);
const form = document.getElementById('editUserForm');

// Populate form with existing user data
document.getElementById('userId').value = userData.id;
document.getElementById('name').value = userData.name;
document.getElementById('email').value = userData.email;
document.getElementById('apiKey').value = userData.api_key;

// Submit updated data
form.addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('userId').value;
    const updated = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        api_key: document.getElementById('apiKey').value.trim()
    };
    fetch(`${API}/admin/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
    })
        .then(res => {
            if (!res.ok) throw new Error('Gagal memperbarui');
            return res.json();
        })
        .then(() => {
            alert('User berhasil diperbarui');
            // Clear sessionStorage and return to admin dashboard
            sessionStorage.removeItem('editUserData');
            window.location.href = 'admin.html';
        })
        .catch(err => {
            console.error(err);
            alert('Terjadi kesalahan saat menyimpan perubahan');
        });
});
