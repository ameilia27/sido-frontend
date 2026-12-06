
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getAnggota,
  createAnggota,
  updateAnggota,
  deleteAnggota,
} from '../api/api'
import { catatAktivitas } from '../utils/aktivitas'
import './KelolaAnggota.css'

const formKosong = {
  nama: '',
  jabatan: 'Anggota',
  divisi: 'Umum',
  angkatan: '2025',
  status: 'Aktif',
  foto: '',
  deskripsi: '',
  sosial_publik: '',
  is_public: true,
}

function normalisasiAnggota(item) {
  return {
    id: item.id,
    nama: item.nama_lengkap || item.nama || '',
    jabatan: item.jabatan || 'Anggota',
    divisi: item.divisi || 'Umum',
    angkatan: String(item.angkatan || ''),
    status: item.status || 'Aktif',
    foto: item.foto_url || item.foto || '',
    deskripsi: item.deskripsi || '',
    sosial_publik: item.sosial_publik || '',
    is_public: item.is_public ?? true,
  }
}

function KelolaAnggota() {
  const [anggota, setAnggota] = useState([])
  const [cari, setCari] = useState('')
  const [filterStatus, setFilterStatus] = useState('Semua')
  const [halaman, setHalaman] = useState(1)
  const [modal, setModal] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(formKosong)
  const [loading, setLoading] = useState(true)
  const [menyimpan, setMenyimpan] = useState(false)
  const [menghapusId, setMenghapusId] = useState(null)

  const perHalaman = 9

  // ========================================
  // MEMUAT DATA ANGGOTA
  // ========================================

  async function muatAnggota() {
    try {
      setLoading(true)

      const response = await getAnggota()

      const data = Array.isArray(response)
        ? response
        : response.data || []

      setAnggota(data.map(normalisasiAnggota))
    } catch (error) {
      console.error('Gagal mengambil data anggota:', error)

      alert(
        error.message || 'Gagal mengambil data anggota.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muatAnggota()
  }, [])

  // ========================================
  // FILTER ANGGOTA
  // ========================================

  const hasilFilter = useMemo(() => {
    return anggota.filter((item) => {
      const cocokNama = item.nama
        .toLowerCase()
        .includes(cari.toLowerCase())

      const cocokStatus =
        filterStatus === 'Semua' ||
        item.status === filterStatus

      return cocokNama && cocokStatus
    })
  }, [anggota, cari, filterStatus])

  const totalHalaman = Math.max(
    1,
    Math.ceil(hasilFilter.length / perHalaman)
  )

  const dataTampil = hasilFilter.slice(
    (halaman - 1) * perHalaman,
    halaman * perHalaman
  )

  // ========================================
  // TAMBAH ANGGOTA
  // ========================================

  function bukaTambah() {
    setEditId(null)
    setForm({ ...formKosong })
    setModal(true)
  }

  // ========================================
  // EDIT ANGGOTA
  // ========================================

  function bukaEdit(item) {
    setEditId(item.id)

    setForm({
      nama: item.nama,
      jabatan: item.jabatan,
      divisi: item.divisi,
      angkatan: item.angkatan,
      status: item.status,
      foto: item.foto,
      deskripsi: item.deskripsi,
      sosial_publik: item.sosial_publik,
      is_public: item.is_public,
    })

    setModal(true)
  }

  // ========================================
  // SIMPAN ANGGOTA
  // ========================================

  async function simpanAnggota(e) {
    e.preventDefault()

    try {
      setMenyimpan(true)

      const dataAnggota = {
        nama_lengkap: form.nama.trim(),
        foto_url: form.foto.trim() || null,
        jabatan: form.jabatan,
        divisi: form.divisi,
        angkatan: form.angkatan,
        status: form.status,
        deskripsi: form.deskripsi.trim() || null,
        sosial_publik: form.sosial_publik.trim() || null,
        is_public: form.is_public,
      }

      if (editId !== null) {
        await updateAnggota(editId, dataAnggota)

        // CATAT AKTIVITAS EDIT
        catatAktivitas({
          icon: 'edit',
          title: 'Memperbarui data anggota',
          description: 'Data anggota berhasil diperbarui.',
          data: form.nama.trim(),
        })

        alert('Data anggota berhasil diperbarui.')
      } else {
        await createAnggota(dataAnggota)

        // CATAT AKTIVITAS TAMBAH
        catatAktivitas({
          icon: 'user',
          title: 'Menambahkan anggota baru',
          description: 'Anggota baru berhasil ditambahkan.',
          data: form.nama.trim(),
        })

        alert('Anggota berhasil ditambahkan.')
      }

      setModal(false)
      setForm({ ...formKosong })
      setEditId(null)
      setHalaman(1)

      await muatAnggota()
    } catch (error) {
      console.error('Gagal menyimpan anggota:', error)

      alert(
        error.message || 'Gagal menyimpan data anggota.'
      )
    } finally {
      setMenyimpan(false)
    }
  }

  // ========================================
  // HAPUS ANGGOTA
  // ========================================

  async function hapusAnggota(id) {
    if (!id) {
      alert('ID anggota tidak ditemukan.')
      return
    }

    const yakin = window.confirm(
      'Yakin ingin menghapus anggota ini?'
    )

    if (!yakin) return

    // Ambil nama anggota sebelum dihapus
    const anggotaDihapus = anggota.find(
      (item) => String(item.id) === String(id)
    )

    try {
      setMenghapusId(id)

      await deleteAnggota(id)

      setAnggota((prev) =>
        prev.filter(
          (item) => String(item.id) !== String(id)
        )
      )

      // CATAT AKTIVITAS HAPUS
      catatAktivitas({
        icon: 'delete',
        title: 'Menghapus anggota',
        description: 'Data anggota berhasil dihapus.',
        data: anggotaDihapus?.nama || 'Anggota',
      })

      alert('Anggota berhasil dihapus.')

    } catch (error) {
      console.error('Gagal menghapus anggota:', error)

      alert(
        error.message || 'Gagal menghapus anggota.'
      )

    } finally {
      setMenghapusId(null)
    }
  }

  // ========================================
  // FILTER STATUS
  // ========================================

  function ubahFilter(value) {
    setFilterStatus(value)
    setHalaman(1)
  }

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <div className="anggota-admin">
      <aside className="anggota-sidebar">
        <div className="anggota-brand">
          <div className="brand-logo">
            <img
              src="/images/logo.png"
              alt="Logo SATUASA"
          />
          </div>
          <div>
            <h3>SATUASA</h3>
            <small>BERSAMA · BERGERAK · BERDAMPAK</small>
          </div>
        </div>

        <nav className="anggota-nav">
          <Link to="/admin" className="anggota-nav-link">
            <span>⌂</span> Dashboard
          </Link>

          <Link
            to="/admin/anggota"
            className="anggota-nav-link active"
          >
            <span>♙</span> Kelola Anggota
          </Link>

          <Link
            to="/admin/kegiatan"
            className="anggota-nav-link"
          >
            <span>▣</span> Kelola Kegiatan
          </Link>

          <Link
            to="/admin/kontak"
            className="anggota-nav-link"
          >
            <span>♧</span> Kelola Kontak
          </Link>

          <Link
            to="/admin/pengaturan"
            className="anggota-nav-link"
          >
            <span>⚙</span> Pengaturan
          </Link>
        </nav>
      </aside>

      <div className="anggota-area">
        <header className="anggota-topbar">
          <div className="topbar-search">
            <span>⌕</span>
            <input placeholder="Cari menu atau data..." />
          </div>

          <div className="topbar-profile">
            <span className="topbar-bell">♧</span>

            <img
              src="https://i.pravatar.cc/100?img=12"
              alt="Admin"
            />

            <div>
              <strong>Andi Pratama</strong>
              <small>Admin</small>
            </div>

            <span className="profile-arrow">⌄</span>
          </div>
        </header>

        <main className="anggota-content">
          <section className="anggota-heading">
            <div className="heading-text">
              <div className="breadcrumb">
                Dashboard　/　Kelola Anggota
              </div>

              <h1>
                Kelola <span>Anggota</span>
              </h1>

              <p>
                Tambah, ubah, dan kelola data anggota organisasi.
              </p>
            </div>

            <div className="anggota-banner" />
          </section>

          <section className="anggota-toolbar">
            <div className="anggota-search">
              <span>⌕</span>

              <input
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value)
                  setHalaman(1)
                }}
                placeholder="Cari nama anggota..."
              />
            </div>

            <select
              className="anggota-select"
              value={filterStatus}
              onChange={(e) => ubahFilter(e.target.value)}
            >
              <option value="Semua">Semua Anggota</option>
              <option value="Aktif">Anggota Aktif</option>
              <option value="Tidak Aktif">
                Anggota Tidak Aktif
              </option>
            </select>

            <button
              className="filter-chip aktif-chip"
              onClick={() => ubahFilter('Aktif')}
            >
              <span /> Aktif
            </button>

            <button
              className="filter-chip nonaktif-chip"
              onClick={() => ubahFilter('Tidak Aktif')}
            >
              <span /> Tidak Aktif
            </button>

            <button
              className="tambah-anggota"
              onClick={bukaTambah}
            >
              <span>＋</span> Tambah Anggota
            </button>
          </section>

          <section className="anggota-table-wrap">
            <table className="anggota-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Foto</th>
                  <th>Nama Lengkap</th>
                  <th>Jabatan</th>
                  <th>Divisi</th>
                  <th>Angkatan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="anggota-kosong">
                      Memuat data anggota...
                    </td>
                  </tr>
                ) : dataTampil.length > 0 ? (
                  dataTampil.map((item, index) => (
                    <tr key={item.id}>
                      <td>
                        {(halaman - 1) * perHalaman + index + 1}
                      </td>

                      <td>
                        <img
                          className="foto-anggota"
                          src={
                            item.foto ||
                            'https://i.pravatar.cc/100'
                          }
                          alt={item.nama}
                        />
                      </td>

                      <td>
                        <strong>{item.nama}</strong>
                      </td>

                      <td>{item.jabatan}</td>
                      <td>{item.divisi}</td>
                      <td>{item.angkatan}</td>

                      <td>
                        <span
                          className={`status-anggota ${
                            item.status === 'Aktif'
                              ? 'status-aktif'
                              : 'status-tidak-aktif'
                          }`}
                        >
                          <i /> {item.status}
                        </span>
                      </td>

                      <td>
                        <div className="aksi-anggota">
                          <button
                            title="Edit anggota"
                            onClick={() => bukaEdit(item)}
                          >
                            ✎
                          </button>

                          <button
                            title="Hapus anggota"
                            disabled={menghapusId === item.id}
                            onClick={() => hapusAnggota(item.id)}
                          >
                            {menghapusId === item.id
                              ? '...'
                              : '♧'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="anggota-kosong">
                      Data anggota tidak ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          <div className="anggota-table-bottom">
            <p>
              Menampilkan{' '}
              {hasilFilter.length === 0
                ? 0
                : (halaman - 1) * perHalaman + 1}
              {' - '}
              {Math.min(
                halaman * perHalaman,
                hasilFilter.length
              )}
              {' dari '}
              {hasilFilter.length} anggota
            </p>

            <div className="anggota-pagination">
              <button
                disabled={halaman === 1}
                onClick={() => setHalaman(halaman - 1)}
              >
                ‹
              </button>

              <span>{halaman}</span>

              <button
                disabled={halaman === totalHalaman}
                onClick={() => setHalaman(halaman + 1)}
              >
                ›
              </button>
            </div>
          </div>
        </main>

        <footer className="anggota-footer">
          <div className="footer-brand">
            <div className="brand-logo">A</div>

            <div>
              <strong>SATUASA</strong>
              <small>BERSAMA · BERGERAK · BERDAMPAK</small>
            </div>
          </div>

          <div className="footer-links">
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/anggota">Anggota</Link>
            <Link to="/admin/kegiatan">Kegiatan</Link>
            <Link to="/">Organisasi</Link>
            <Link to="/admin/kontak">Kontak</Link>
            <Link to="/admin/pengaturan">Pengaturan</Link>
          </div>

          <small>© 2025 SATUASA. All rights reserved.</small>
        </footer>
      </div>

      {modal && (
        <div
          className="anggota-modal-overlay"
          onClick={() => setModal(false)}
        >
          <form
            className="anggota-modal"
            onSubmit={simpanAnggota}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>
                  {editId !== null
                    ? 'Edit Anggota'
                    : 'Tambah Anggota'}
                </h2>

                <p>
                  Lengkapi informasi anggota organisasi.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModal(false)}
              >
                ×
              </button>
            </div>

            <label>Nama Lengkap</label>
            <input
              required
              value={form.nama}
              onChange={(e) =>
                setForm({ ...form, nama: e.target.value })
              }
              placeholder="Masukkan nama lengkap"
            />

            <label>Jabatan</label>
            <select
              value={form.jabatan}
              onChange={(e) =>
                setForm({ ...form, jabatan: e.target.value })
              }
            >
              <option>Ketua</option>
              <option>Wakil Ketua</option>
              <option>Sekretaris</option>
              <option>Bendahara</option>
              <option>Anggota</option>
            </select>

            <label>Divisi</label>
            <select
              value={form.divisi}
              onChange={(e) =>
                setForm({ ...form, divisi: e.target.value })
              }
            >
              <option>Umum</option>
              <option>Humas</option>
              <option>Keuangan</option>
              <option>Acara</option>
              <option>Media & Kreatif</option>
              <option>PSD</option>
            </select>

            <label>Angkatan</label>
            <input
              required
              value={form.angkatan}
              onChange={(e) =>
                setForm({ ...form, angkatan: e.target.value })
              }
              placeholder="Contoh: 2025"
            />

            <label>Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
            >
              <option>Aktif</option>
              <option>Tidak Aktif</option>
            </select>

            <label>URL Foto (opsional)</label>
            <input
              value={form.foto}
              onChange={(e) =>
                setForm({ ...form, foto: e.target.value })
              }
              placeholder="https://..."
            />

            <label>Deskripsi (opsional)</label>
            <textarea
              value={form.deskripsi}
              onChange={(e) =>
                setForm({
                  ...form,
                  deskripsi: e.target.value,
                })
              }
              placeholder="Deskripsi singkat anggota"
            />

            <label>Sosial Publik (opsional)</label>
            <input
              value={form.sosial_publik}
              onChange={(e) =>
                setForm({
                  ...form,
                  sosial_publik: e.target.value,
                })
              }
              placeholder="Link Instagram atau media sosial"
            />

            <label>
              <input
                type="checkbox"
                checked={form.is_public}
                onChange={(e) =>
                  setForm({
                    ...form,
                    is_public: e.target.checked,
                  })
                }
              />
              Tampilkan di halaman umum
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-batal"
                onClick={() => setModal(false)}
                disabled={menyimpan}
              >
                Batal
              </button>

              <button
                type="submit"
                className="btn-simpan"
                disabled={menyimpan}
              >
                {menyimpan
                  ? 'Menyimpan...'
                  : 'Simpan Anggota'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default KelolaAnggota
