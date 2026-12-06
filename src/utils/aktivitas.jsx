const STORAGE_KEY = 'satuasa_aktivitas'

// Mengambil semua aktivitas
export function getAktivitas() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Gagal mengambil aktivitas:', error)
    return []
  }
}

// Mencatat aktivitas baru
export function catatAktivitas({
  icon = 'edit',
  title,
  description,
  data,
  admin
}) {
  const aktivitasLama = getAktivitas()

  const aktivitasBaru = {
    id: `${Date.now()}-${Math.random()}`,
    icon,
    title,
    description,
    data,
    admin: admin || 'Andi Pratama',
    timestamp: new Date().toISOString()
  }

  const semuaAktivitas = [
    aktivitasBaru,
    ...aktivitasLama
  ].slice(0, 100)

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(semuaAktivitas)
  )

  // Memberi tahu Dashboard bahwa ada aktivitas baru
  window.dispatchEvent(
    new Event('satuasa-aktivitas-berubah')
  )
}

// Menghapus seluruh riwayat aktivitas
export function hapusSemuaAktivitas() {
  localStorage.removeItem(STORAGE_KEY)

  window.dispatchEvent(
    new Event('satuasa-aktivitas-berubah')
  )
}