
const API_URL = '/api'

// ========================================
// MENGAMBIL TOKEN LOGIN
// ========================================

function getToken() {
  return localStorage.getItem('token')
}

// ========================================
// FUNGSI REQUEST KE BACKEND
// ========================================

async function apiRequest(endpoint, options = {}) {
  const token = getToken()

  const headers = {
    ...options.headers,
  }

  // Menambahkan Content-Type untuk JSON
  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers['Content-Type'] = 'application/json'
  }

  // Mengirim token JWT jika sudah login
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })

  // Membaca response dengan aman
  const text = await response.text()
  let data = {}

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  // Jika request gagal
  if (!response.ok) {
    throw new Error(
      data.message ||
      data.error ||
      'Terjadi kesalahan saat menghubungkan ke server'
    )
  }

  return data
}

// ========================================
// LOGIN ADMIN
// ========================================

export async function loginAdmin(username, password) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      username,
      password,
    }),
  })

  if (data.token) {
    localStorage.setItem('token', data.token)
  }

  return data
}

// ========================================
// LOGOUT ADMIN
// ========================================

export async function logoutAdmin() {
  try {
    await apiRequest('/auth/logout', {
      method: 'POST',
    })
  } finally {
    localStorage.removeItem('token')
    localStorage.removeItem('admin')
  }
}

// ========================================
// DATA ANGGOTA
// ========================================

// Mengambil semua anggota untuk admin
export async function getAnggota() {
  return apiRequest('/anggota')
}

// Mengambil anggota untuk halaman publik
export async function getPublicAnggota() {
  return apiRequest('/anggota/public')
}

// Mengambil detail anggota berdasarkan ID
export async function getAnggotaById(id) {
  return apiRequest(`/anggota/${id}`)
}

// Mencari anggota berdasarkan nama
export async function searchAnggota(keyword) {
  return apiRequest(
    `/anggota/search/nama?keyword=${encodeURIComponent(keyword)}`
  )
}

// ========================================
// TAMBAH ANGGOTA
// ========================================

export async function createAnggota(data) {
  return apiRequest('/anggota', {
    method: 'POST',
    body: JSON.stringify({
      nama_lengkap: data.nama_lengkap,
      foto_url: data.foto_url,
      jabatan: data.jabatan,
      divisi: data.divisi,
      angkatan: data.angkatan,
      status: data.status,
      deskripsi: data.deskripsi,
      sosial_publik: data.sosial_publik,
      is_public: data.is_public,
    }),
  })
}

// ========================================
// UPDATE ANGGOTA
// ========================================

export async function updateAnggota(id, data) {
  return apiRequest(`/anggota/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nama_lengkap: data.nama_lengkap,
      foto_url: data.foto_url,
      jabatan: data.jabatan,
      divisi: data.divisi,
      angkatan: data.angkatan,
      status: data.status,
      deskripsi: data.deskripsi,
      sosial_publik: data.sosial_publik,
      is_public: data.is_public,
    }),
  })
}

// ========================================
// HAPUS ANGGOTA
// ========================================

export async function deleteAnggota(id) {
  return apiRequest(`/anggota/${id}`, {
    method: 'DELETE',
  })
}

// ========================================
// DATA KEGIATAN
// ========================================

// Mengubah format data backend ke frontend
function formatKegiatan(item) {
  return {
    ...item,
    foto: item.foto_url || item.foto || '',
    nama: item.nama || '',
    deskripsi: item.deskripsi || '',
    tanggal: item.tanggal
      ? String(item.tanggal).slice(0, 10)
      : '',
    waktu: item.waktu || '',
    lokasi: item.lokasi || '',
    status: item.status || 'Mendatang',
    kategori: item.kategori || 'Workshop',
    is_public: item.is_public ?? true,
  }
}

// Mengubah format frontend ke backend
function formatKegiatanUntukBackend(data) {
  return {
    nama: data.nama,
    deskripsi: data.deskripsi,
    tanggal: data.tanggal || null,
    waktu: data.waktu || null,
    lokasi: data.lokasi,
    foto_url: data.foto || data.foto_url || '',
    status: data.status,
    is_public: data.is_public ?? true,
  }
}

// GET: Mengambil semua kegiatan
export async function getKegiatan() {
  const response = await apiRequest('/kegiatan')

  const data = Array.isArray(response)
    ? response
    : response.data || response.kegiatan || []

  return data.map(formatKegiatan)
}

// POST: Menambah kegiatan
export async function createKegiatan(data) {
  return apiRequest('/kegiatan', {
    method: 'POST',
    body: JSON.stringify(
      formatKegiatanUntukBackend(data)
    ),
  })
}

// PUT: Mengubah kegiatan
export async function updateKegiatan(id, data) {
  return apiRequest(`/kegiatan/${id}`, {
    method: 'PUT',
    body: JSON.stringify(
      formatKegiatanUntukBackend(data)
    ),
  })
}

// DELETE: Menghapus kegiatan
export async function deleteKegiatan(id) {
  return apiRequest(`/kegiatan/${id}`, {
    method: 'DELETE',
  })
}

// ========================================
// DATA KONTAK
// ========================================

// Mengubah nama kolom backend menjadi nama state frontend
function formatKontak(item) {
  return {
    ...item,
    alamat: item.alamat || '',
    email: item.email_resmi || '',
    whatsapp: item.whatsapp_resmi || '',
    instagram: item.instagram_url || '',
    tiktok: item.tiktok_url || '',
    youtube: item.youtube_url || '',
    maps: item.google_maps_url || '',
  }
}

// GET: Mengambil informasi kontak dari backend
export async function getKontak() {
  const response = await apiRequest('/kontak')

  const data = response.data || response.kontak || response

  return formatKontak(data)
}

// PUT: Menyimpan perubahan kontak dari admin
export async function updateKontak(data) {
  const response = await apiRequest('/kontak', {
    method: 'PUT',
    body: JSON.stringify({
      alamat: data.alamat,
      email_resmi: data.email,
      whatsapp_resmi: data.whatsapp,
      instagram_url: data.instagram,
      tiktok_url: data.tiktok,
      youtube_url: data.youtube,
      google_maps_url: data.maps,
    }),
  })

  // Backend mengembalikan data terbaru di response.data
  if (response.data) {
    return formatKontak(response.data)
  }

  return response
}

// ========================================
// DATA ORGANISASI
// ========================================

export async function getOrganisasi() {
  return apiRequest('/organisasi')
}

// ========================================
// DATA STRUKTUR ORGANISASI
// ========================================

export async function getStruktur() {
  return apiRequest('/struktur')
}

// ========================================
// DATA ADMIN
// ========================================

export async function getAdmin() {
  return apiRequest('/admin')
}

// ========================================
// UPDATE AKUN ADMIN
// ========================================

export async function updateAccount(data) {
  return apiRequest('/auth/update', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

// ========================================
// UPLOAD FILE
// ========================================

export async function uploadFile(file) {
  const formData = new FormData()

  formData.append('file', file)

  return apiRequest('/upload', {
    method: 'POST',
    body: formData,
  })
}
