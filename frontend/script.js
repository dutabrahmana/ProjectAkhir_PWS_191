const API = 'http://localhost:3000/api';

let selectedScheduleId = null;
let selectedScheduleText = '';

function togglePassword(inputId, buttonEl) {
  const input = document.getElementById(inputId);
  if (!input) return;

  const nextType = input.type === 'password' ? 'text' : 'password';
  input.type = nextType;

  if (buttonEl) {
    buttonEl.innerText = nextType === 'password' ? 'Lihat' : 'Sembunyi';
  }
}

function setActiveNav(section) {
  document.querySelectorAll('[data-app-nav]').forEach((el) => {
    el.classList.toggle('active', el.dataset.appNav === section);
  });
}

/* ===============================
   REGISTER
================================ */
function register() {
  fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      password: document.getElementById('password').value
    })
  })
    .then(res => res.json())
    .then(data => {
      document.getElementById('apikey').innerText =
        data.api_key || data.message || 'Gagal register';
    })
    .catch(() => {
      document.getElementById('apikey').innerText = 'Server error';
    });
}

function copyApiKey() {
  const input = document.getElementById('apikey');
  if (!input || !input.value) return;
  navigator.clipboard.writeText(input.value).then(() => {
    const btn = event.target;
    const originalText = btn.innerText;
    btn.innerText = 'Tersalin!';
    setTimeout(() => {
      btn.innerText = originalText;
    }, 2000);
  });
}

function toggleApiKeyEdit() {
  const input = document.getElementById('api_key');
  const btn = event.target;
  if (input.readOnly) {
    input.readOnly = false;
    input.focus();
    btn.innerText = 'Lock';
  } else {
    input.readOnly = true;
    btn.innerText = 'Edit';
  }
}

/* ===============================
   LOGIN
================================ */
function login() {
  fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: document.getElementById('email').value,
      password: document.getElementById('password').value
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.api_key) {
        localStorage.setItem('api_key', data.api_key);
        window.location.href = 'booking.html';
      } else {
        document.getElementById('loginStatus').innerText =
          data.message || 'Login gagal';
      }
    })
    .catch(() => {
      document.getElementById('loginStatus').innerText = 'Server error';
    });
}

/* ===============================
   CEK JADWAL KOSONG
================================ */
function cekJadwalKosong() {
  const date = document.getElementById('tanggal').value;
  const tbody = document.getElementById('jadwalKosong');

  if (!date) {
    alert('Pilih tanggal dulu');
    return;
  }

  selectedScheduleId = null;
  document.getElementById('jadwalDipilih').innerText =
    'Belum ada jadwal dipilih';

  tbody.innerHTML = '<tr><td colspan="2">Loading...</td></tr>';

  fetch(`${API}/schedules?date=${date}`)
    .then(res => res.json())
    .then(data => {
      tbody.innerHTML = '';

      if (!Array.isArray(data) || data.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="2">Tidak ada jadwal kosong</td></tr>';
        return;
      }

      data.forEach(j => {
        const jam = `${j.start_time} - ${j.end_time}`;
        tbody.innerHTML += `
          <tr>
            <td>${jam}</td>
            <td>
              <button class="btn btn-success btn-sm"
                onclick="pilihJadwal(${j.id}, '${jam}')">
                Pilih
              </button>
            </td>
          </tr>
        `;
      });
    })
    .catch(() => {
      tbody.innerHTML =
        '<tr><td colspan="2">Gagal memuat jadwal</td></tr>';
    });
}

/* ===============================
   PILIH JADWAL
================================ */
function pilihJadwal(id, jam) {
  selectedScheduleId = id;
  selectedScheduleText = jam;

  document.getElementById('jadwalDipilih').innerText =
    `Jadwal dipilih: ${jam}`;
}

/* ===============================
   LOAD LAPANGAN
================================ */
function loadLapangan() {
  const select = document.getElementById('lapangan');

  fetch(`${API}/fields`)
    .then(res => res.json())
    .then(data => {
      select.innerHTML = '';
      data.forEach(l => {
        select.innerHTML += `<option value="${l.id}">${l.name}</option>`;
      });
    });
}

/* ===============================
   BOOKING
================================ */
function booking() {
  if (!selectedScheduleId) {
    alert('Pilih jadwal dulu');
    return;
  }

  const nama = document.getElementById('namaPemesan').value.trim();
  if (!nama) {
    alert('Masukkan nama pemesan');
    return;
  }

  fetch(`${API}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: document.getElementById('api_key').value,
      field_id: document.getElementById('lapangan').value,
      schedule_id: selectedScheduleId,
      customer_name: nama
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.dp) {
        document.getElementById('hasil').innerHTML = `
          <b>Booking berhasil</b><br>
          Nama: ${nama}<br>
          Total: Rp ${data.total.toLocaleString('id-ID')}<br>
          DP: Rp ${data.dp.toLocaleString('id-ID')}<br>
          ${data.rekening}<br>
          <div class="text-danger mt-2 small">* Wajib bayar DP agar bisa di verifikasi admin</div>
        `;
        // Reset form nama setelah booking berhasil
        document.getElementById('namaPemesan').value = '';
      } else {
        document.getElementById('hasil').innerText =
          data.message || 'Booking gagal';
      }
    })
    .catch(() => {
      document.getElementById('hasil').innerText = 'Gagal booking';
    });
}

/* ===============================
   UPLOAD BUKTI
================================ */
function uploadBukti() {
  if (!selectedScheduleId) {
    alert('Pilih jadwal dulu');
    return;
  }

  const fileInput = document.getElementById('bukti');
  const file = fileInput.files[0];

  if (!file) {
    alert('Pilih file bukti pembayaran');
    return;
  }

  const formData = new FormData();
  formData.append('bukti', file);
  formData.append('api_key', document.getElementById('api_key').value);
  formData.append('schedule_id', selectedScheduleId);

  fetch(`${API}/payments/upload`, {
    method: 'POST',
    body: formData
  })
    .then(res => res.json())
    .then(data => {
      if (data.message) {
        alert('Bukti pembayaran berhasil diupload!\nMohon tunggu admin untuk verifikasi pembayaran Anda.');
        fileInput.value = '';
        // Reset pilihan jadwal setelah upload
        selectedScheduleId = null;
        selectedScheduleText = '';
        document.getElementById('jadwalDipilih').innerText = 'Belum ada jadwal dipilih';
        document.getElementById('hasil').innerText = '-';
      } else {
        alert('Upload gagal, silakan coba lagi');
      }
    })
    .catch(() => {
      alert('Gagal upload bukti pembayaran');
    });
}

/* ===============================
   JADWAL HARIAN (READ ONLY)
================================ */
function loadJadwalHarian() {
  const date = document.getElementById('tanggalJadwal').value;
  const tbody = document.getElementById('jadwalTable');

  if (!date) {
    tbody.innerHTML = '<tr><td colspan="2">Pilih tanggal</td></tr>';
    return;
  }

  tbody.innerHTML = '<tr><td colspan="2">Loading...</td></tr>';

  fetch(`${API}/schedules?date=${date}`)
    .then(res => res.json())
    .then(data => {
      tbody.innerHTML = '';

      if (!data.length) {
        tbody.innerHTML = '<tr><td colspan="2">Tidak ada jadwal</td></tr>';
        return;
      }

      data.forEach(j => {
        tbody.innerHTML += `
          <tr>
            <td>${j.start_time} - ${j.end_time}</td>
            <td>${j.status}</td>
          </tr>
        `;
      });
    });
}

/* ===============================
   NAVIGATION
================================ */
function showBooking() {
  document.getElementById('bookingSection').style.display = 'block';
  document.getElementById('jadwalSection').style.display = 'none';
  setActiveNav('booking');
}

function showJadwal() {
  document.getElementById('bookingSection').style.display = 'none';
  document.getElementById('jadwalSection').style.display = 'block';
  setActiveNav('jadwal');
}

function logout() {
  localStorage.removeItem('api_key');
  window.location.href = 'login.html';
}

/* ===============================
   SHOW/HIDE SECTIONS
================================ */
function showBooking() {
  document.getElementById('bookingSection').style.display = 'block';
  document.getElementById('jadwalSection').style.display = 'none';
  document.getElementById('jadwalSayaSection').style.display = 'none';
  document.getElementById('profilSection').style.display = 'none';
  setActiveNav('booking');
}

function showJadwal() {
  document.getElementById('bookingSection').style.display = 'none';
  document.getElementById('jadwalSection').style.display = 'block';
  document.getElementById('jadwalSayaSection').style.display = 'none';
  document.getElementById('profilSection').style.display = 'none';
  setActiveNav('jadwal');
}

function showJadwalSaya() {
  document.getElementById('bookingSection').style.display = 'none';
  document.getElementById('jadwalSection').style.display = 'none';
  document.getElementById('jadwalSayaSection').style.display = 'block';
  document.getElementById('profilSection').style.display = 'none';
  setActiveNav('jadwalsaya');
}

/* ===============================
   LOAD MY BOOKINGS
================================ */
function loadMyBookings() {
  const apiKey = document.getElementById('apiKeyJadwalSaya').value.trim();
  const tbody = document.getElementById('myBookingsTable');
  const countEl = document.getElementById('myBookingCount');

  if (!apiKey) {
    alert('Masukkan API Key Anda terlebih dahulu');
    return;
  }

  tbody.innerHTML = '<tr><td colspan="5">Loading...</td></tr>';
  countEl.innerText = '-';

  // Fetch bookings filtered by API key
  fetch(`${API}/admin/bookings`)
    .then(res => res.json())
    .then(data => {
      // Filter bookings by API key
      const myBookings = data.filter(b => b.user_api_key === apiKey);

      tbody.innerHTML = '';

      if (myBookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">Tidak ada booking ditemukan untuk API Key ini</td></tr>';
        countEl.innerText = 'Total: 0';
        return;
      }

      myBookings.forEach(b => {
        tbody.innerHTML += `
          <tr>
            <td>${b.date}</td>
            <td>${b.start_time} - ${b.end_time}</td>
            <td>${b.lapangan}</td>
            <td>${b.status}</td>
            <td>${b.customer_name || '-'}</td>
          </tr>
        `;
      });

      countEl.innerText = `Total: ${myBookings.length} booking`;
    })
    .catch(err => {
      console.error(err);
      tbody.innerHTML = '<tr><td colspan="5">Error loading data</td></tr>';
      countEl.innerText = '-';
    });
}

/* ===============================
   USER PROFILE MANAGEMENT
================================ */
function showProfil() {
  document.getElementById('bookingSection').style.display = 'none';
  document.getElementById('jadwalSection').style.display = 'none';
  document.getElementById('jadwalSayaSection').style.display = 'none';
  document.getElementById('profilSection').style.display = 'block';
  setActiveNav('profil');

  // Auto load profile data
  loadUserProfile();
}

function loadUserProfile() {
  // Get API key from localStorage or the "Jadwal Saya" input
  let apiKey = localStorage.getItem('api_key');

  if (!apiKey) {
    // If not in localStorage, try looking at the jadwalSaya input if user entered it there
    apiKey = document.getElementById('apiKeyJadwalSaya').value.trim();
  }

  if (!apiKey) {
    // If still no API key, check if we can get it from the profile input (if previously loaded)
    apiKey = document.getElementById('profileApiKey').value.trim();
  } else {
    // Update profile input
    document.getElementById('profileApiKey').value = apiKey;
  }

  if (!apiKey) {
    alert('Silakan login kembali atau masukkan API Key di menu Jadwal Saya terlebih dahulu');
    return;
  }

  fetch(`${API}/user/profile?api_key=${apiKey}`)
    .then(res => {
      if (!res.ok) throw new Error('Gagal load profile');
      return res.json();
    })
    .then(data => {
      document.getElementById('profileName').value = data.name;
      document.getElementById('profileEmail').value = data.email;
      document.getElementById('profileApiKey').value = data.api_key;
    })
    .catch(err => {
      console.error(err);
      alert('Gagal memuat data profil. Pastikan API key valid/login ulang.');
    });
}

function updateProfile() {
  const apiKey = document.getElementById('profileApiKey').value;
  const name = document.getElementById('profileName').value;
  const email = document.getElementById('profileEmail').value;

  if (!name || !email) {
    alert('Nama dan email tidak boleh kosong');
    return;
  }

  fetch(`${API}/user/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: apiKey, name, email })
  })
    .then(res => res.json())
    .then(data => {
      if (data.message.includes('berhasil')) {
        alert('Profil berhasil diupdate');
      } else {
        alert(data.message);
      }
    })
    .catch(err => {
      console.error(err);
      alert('Gagal update profile');
    });
}

function changePassword() {
  const apiKey = document.getElementById('profileApiKey').value;
  const oldPassword = document.getElementById('oldPassword').value;
  const newPassword = document.getElementById('newPassword').value;
  const confirmNewPassword = document.getElementById('confirmNewPassword').value;

  if (!oldPassword || !newPassword || !confirmNewPassword) {
    alert('Semua field password harus diisi');
    return;
  }

  if (newPassword !== confirmNewPassword) {
    alert('Konfirmasi password baru tidak cocok');
    return;
  }

  fetch(`${API}/user/change-password`, {
    method: 'PUT', // Using PUT since user routes defined it as PUT
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      old_password: oldPassword,
      new_password: newPassword
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.message.includes('berhasil')) {
        alert('Password berhasil diubah. Silakan login ulang.');
        logout();
      } else {
        alert(data.message);
      }
    })
    .catch(err => {
      console.error(err);
      alert('Gagal ganti password');
    });
}

/* ===============================
   AUTO LOAD
================================ */
window.onload = function () {
  if (typeof loadLapangan === 'function') loadLapangan();
  if (typeof loadJadwalHarian === 'function') loadJadwalHarian();

  // Auto-fill API key dari localStorage kalau ada
  const apiKeyInput = document.getElementById('api_key');
  if (apiKeyInput) {
    const stored = localStorage.getItem('api_key');
    if (stored) {
      apiKeyInput.value = stored;
      apiKeyInput.readOnly = true;

      // Auto-fill juga input di Jadwal Saya
      const jadwalSayaInput = document.getElementById('apiKeyJadwalSaya');
      if (jadwalSayaInput) {
        jadwalSayaInput.value = stored;
      }
    }
    setActiveNav('booking');
  }
};