const API = 'http://localhost:3000/api';

function loadVerifikasi() {
  fetch(`${API}/admin/verifikasi`)
    .then(res => res.json())
    .then(data => {
      const tbody = document.getElementById('verifikasi');
      tbody.innerHTML = '';

      data.forEach(b => {
        tbody.innerHTML += `
          <tr>
            <td>${b.customer_name || '-'}</td>
            <td>${b.email}</td>
            <td>${b.date}</td>
            <td>${b.start_time} - ${b.end_time}</td>
            <td>${b.lapangan}</td>
            <td>
              <a href="${API.replace('/api', '')}/uploads/${b.bukti_pembayaran}" target="_blank">
                Lihat
              </a>
            </td>
            <td>
              <button class="btn btn-success btn-sm"
                onclick="verifikasi(${b.id})">
                Verifikasi
              </button>
            </td>
          </tr>
        `;
      });
    });
}

function verifikasi(id) {
  fetch(`${API}/admin/verifikasi`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
    .then(res => res.json())
    .then(() => {
      loadVerifikasi();
      loadAllBooking();
    });
}

// Store all bookings globally for filtering
let allBookings = [];

function loadAllBooking() {
  fetch(`${API}/admin/bookings`)
    .then(res => res.json())
    .then(data => {
      allBookings = data; // Store all bookings
      displayBookings(allBookings); // Display all initially
    });
}

function displayBookings(bookings) {
  const tbody = document.getElementById('semuaBooking');
  tbody.innerHTML = '';

  bookings.forEach(b => {
    tbody.innerHTML += `
      <tr>
        <td>${b.customer_name || '-'}</td>
        <td>${b.email}</td>
        <td>${b.date}</td>
        <td>${b.start_time} - ${b.end_time}</td>
        <td>${b.lapangan}</td>
        <td>${b.status}</td>
        <td>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteBooking(${b.id})">Hapus</button>
        </td>
      </tr>
    `;
  });

  // Update booking count
  document.getElementById('bookingCount').innerText = `Total: ${bookings.length}`;
}

function filterBookingsByDate() {
  const filterDate = document.getElementById('filterTanggal').value;

  if (!filterDate) {
    displayBookings(allBookings); // Show all if no filter
    return;
  }

  const filteredBookings = allBookings.filter(b => b.date === filterDate);
  displayBookings(filteredBookings);
}

function deleteBooking(id) {
  if (!confirm('Yakin hapus booking ini?')) return;

  // Validasi ID: pastikan number dan tidak undefined
  if (!id || id === 'undefined' || isNaN(parseInt(id))) {
    console.log('Invalid ID received:', id);
    alert('ID booking tidak valid');
    return;
  }

  console.log('Attempting to delete booking with ID:', parseInt(id));

  fetch(`${API}/admin/bookings/${parseInt(id)}`, {
    method: 'DELETE'
  })
    .then(res => {
      console.log('Delete response status:', res.status);
      if (!res.ok) {
        return res.json().then(err => {
          console.error('Delete error response:', err);
          alert('Gagal hapus: ' + (err.message || 'Unknown error'));
        });
      }
      return res.json();
    })
    .then(data => {
      console.log('Delete success response:', data);
      loadAllBooking();
      loadVerifikasi(); // Refresh juga data verifikasi
    })
    .catch(err => {
      console.error('Delete booking error:', err);
      alert('Gagal menghapus booking');
    });
}

function loadDaftarUser() {
  fetch(`${API}/admin/users`)
    .then(res => res.json())
    .then(data => {
      const tbody = document.getElementById('daftarUser');
      tbody.innerHTML = '';

      data.forEach(u => {
        tbody.innerHTML += `
          <tr>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td><code class="small">${u.api_key}</code></td>
            <td>
              <button class="btn btn-sm btn-outline-primary me-1" onclick="editUser(${u.id}, '${u.name}', '${u.email}', '${u.api_key}')">Edit</button>
              <button class="btn btn-sm btn-outline-danger" onclick="deleteUser(${u.id})">Hapus</button>
            </td>
          </tr>
        `;
      });
    });
}

function editUser(id, name, email, apiKey) {
  // Store user data in sessionStorage for edit page to access
  sessionStorage.setItem('editUserData', JSON.stringify({
    id: id,
    name: name,
    email: email,
    api_key: apiKey
  }));
  // Redirect to dedicated edit page
  window.location.href = 'admin-edit-user.html';
}

function deleteUser(id) {
  if (!confirm('Yakin hapus user ini?')) return;

  fetch(`${API}/admin/users/${id}`, {
    method: 'DELETE'
  })
    .then(res => res.json())
    .then(() => {
      loadDaftarUser();
    });
}

function adminLogout() {
  localStorage.removeItem('admin_api_key');
  window.location.href = 'admin-login.html';
}

loadVerifikasi();
loadAllBooking();
loadDaftarUser();

// Event listeners for date filter
document.getElementById('filterTanggal').addEventListener('change', filterBookingsByDate);
document.getElementById('clearFilterBtn').addEventListener('click', () => {
  document.getElementById('filterTanggal').value = '';
  displayBookings(allBookings);
});
