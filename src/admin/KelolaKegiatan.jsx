
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getKegiatan,
  createKegiatan,
  updateKegiatan,
  deleteKegiatan
} from '../api/api'
import { catatAktivitas } from '../utils/aktivitas'
import './KelolaKegiatan.css'

const formatTanggal = (tanggal) => {
  if (!tanggal) return '-'

  return new Date(`${String(tanggal).slice(0, 10)}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function KelolaKegiatan() {
  const [kegiatan, setKegiatan] = useState([])
  const [kataKunci, setKataKunci] = useState('')
  const [kategori, setKategori] = useState('Semua Kategori')
  const [filterStatus, setFilterStatus] = useState('Semua')
  const [halaman, setHalaman] = useState(1)
  const [modalTerbuka, setModalTerbuka] = useState(false)
  const [modeEdit, setModeEdit] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sedangSimpan, setSedangSimpan] = useState(false)
  const [error, setError] = useState('')

  const formAwal = {
    id: null,
    nama: '',
    deskripsi: '',
    tanggal: '',
    waktu: '',
    lokasi: '',
    status: 'Mendatang',
    kategori: 'Workshop',
    foto: '',
    is_public: true
  }

  const [form, setForm] = useState(formAwal)

  // ========================================
  // MENGAMBIL DATA KEGIATAN DARI BACKEND
  // ========================================

  const muatKegiatan = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getKegiatan()
      setKegiatan(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Gagal mengambil data kegiatan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muatKegiatan()
  }, [])

  const jumlahPerHalaman = 6

  const kegiatanTampil = useMemo(() => {
    return kegiatan.filter((item) => {
      const cocokNama = (item.nama || '')
        .toLowerCase()
        .includes(kataKunci.toLowerCase())

      const cocokKategori =
        kategori === 'Semua Kategori' ||
        item.kategori === kategori

      const cocokStatus =
        filterStatus === 'Semua' ||
        item.status === filterStatus

      return cocokNama && cocokKategori && cocokStatus
    })
  }, [kegiatan, kataKunci, kategori, filterStatus])

  const totalHalaman = Math.max(
    1,
    Math.ceil(kegiatanTampil.length / jumlahPerHalaman)
  )

  const dataHalaman = kegiatanTampil.slice(
    (halaman - 1) * jumlahPerHalaman,
    halaman * jumlahPerHalaman
  )

  // ========================================
  // TAMBAH KEGIATAN
  // ========================================

  const bukaTambah = () => {
    setModeEdit(false)
    setForm({ ...formAwal })
    setError('')
    setModalTerbuka(true)
  }

  // ========================================
  // EDIT KEGIATAN
  // ========================================

  const bukaEdit = (item) => {
    setModeEdit(true)

    setForm({
      ...formAwal,
      ...item,
      tanggal: item.tanggal
        ? String(item.tanggal).slice(0, 10)
        : '',
      foto: item.foto_url || item.foto || ''
    })

    setError('')
    setModalTerbuka(true)
  }

  // ========================================
  // SIMPAN TAMBAH / EDIT KEGIATAN
  // ========================================

  const simpanKegiatan = async (e) => {
    e.preventDefault()

    try {
      setSedangSimpan(true)
      setError('')

      const dataKegiatan = {
        nama: form.nama,
        deskripsi: form.deskripsi,
        tanggal: form.tanggal,
        waktu: form.waktu,
        lokasi: form.lokasi,
        status: form.status,
        foto_url: form.foto,
        is_public: form.is_public
      }

      if (modeEdit) {
        await updateKegiatan(form.id, dataKegiatan)

        // Catat aktivitas edit kegiatan
        catatAktivitas({
          icon: 'edit',
          title: 'Memperbarui kegiatan',
          description: 'Data kegiatan berhasil diperbarui.',
          data: form.nama.trim()
        })
      } else {
        await createKegiatan(dataKegiatan)

        // Catat aktivitas tambah kegiatan
        catatAktivitas({
          icon: 'calendar',
          title: 'Menambahkan kegiatan baru',
          description: 'Kegiatan baru berhasil ditambahkan.',
          data: form.nama.trim()
        })
      }

      setModalTerbuka(false)
      setForm({ ...formAwal })

      // Ambil ulang data terbaru dari database
      await muatKegiatan()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan kegiatan')
    } finally {
      setSedangSimpan(false)
    }
  }

  // ========================================
  // HAPUS KEGIATAN
  // ========================================

  const hapusKegiatan = async (id) => {
    const yakin = window.confirm(
      'Apakah kamu yakin ingin menghapus kegiatan ini?'
    )

    if (!yakin) return

    try {
      setError('')

      // Ambil nama kegiatan sebelum dihapus
      const kegiatanDihapus = kegiatan.find(
        (item) => String(item.id) === String(id)
      )

      await deleteKegiatan(id)

      // Catat aktivitas setelah berhasil dihapus
      catatAktivitas({
        icon: 'delete',
        title: 'Menghapus kegiatan',
        description: 'Data kegiatan berhasil dihapus.',
        data: kegiatanDihapus?.nama || 'Kegiatan'
      })

      setKegiatan((sebelumnya) =>
        sebelumnya.filter((item) => String(item.id) !== String(id))
      )

      setHalaman(1)
    } catch (err) {
      setError(err.message || 'Gagal menghapus kegiatan')
    }
  }

  // ========================================
  // MENGUBAH FORM
  // ========================================

  const ubahForm = (e) => {
    const { name, value } = e.target

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: value
    }))
  }

  const ubahFilterStatus = (status) => {
    setFilterStatus(status)
    setHalaman(1)
  }

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <div className="kegiatan-layout">

      {/* SIDEBAR */}
      <aside className="kegiatan-sidebar">
        <div className="kegiatan-brand">
          <div className="brand-logo">
            <img
              src="/images/logo.png"
              alt="Logo SATUASA"
          />
          </div>
          <div>
            <h2>SATUASA</h2>
            <span>BERSAMA • BERGERAK • BERDAMPAK</span>
          </div>
        </div>

        <nav className="kegiatan-menu">
          <Link to="/admin" className="kegiatan-menu-link">
            <span className="menu-icon">⌂</span>
            <span>Dashboard</span>
          </Link>

          <Link to="/admin/anggota" className="kegiatan-menu-link">
            <span className="menu-icon">♧</span>
            <span>Kelola Anggota</span>
          </Link>

          <Link to="/admin/kegiatan" className="kegiatan-menu-link active">
            <span className="menu-icon">▣</span>
            <span>Kelola Kegiatan</span>
          </Link>

          <Link to="/admin/kontak" className="kegiatan-menu-link">
            <span className="menu-icon">▤</span>
            <span>Kelola Kontak</span>
          </Link>

          <Link to="/admin/pengaturan" className="kegiatan-menu-link">
            <span className="menu-icon">⚙</span>
            <span>Pengaturan</span>
          </Link>
        </nav>
      </aside>

      {/* BAGIAN KANAN */}
      <div className="kegiatan-main">

        {/* TOPBAR */}
        <header className="kegiatan-topbar">
          <div className="kegiatan-global-search">
            <span>⌕</span>
            <input type="text" placeholder="Cari menu atau data..." />
          </div>

          <div className="kegiatan-admin-profile">
            <button
              className="kegiatan-notification"
              type="button"
              aria-label="Notifikasi"
            >
              ♧<span></span>
            </button>

            <img
              src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100"
              alt="Foto Admin"
            />

            <div>
              <strong>Andi Pratama</strong>
              <small>Admin</small>
            </div>
          </div>
        </header>

        {/* KONTEN */}
        <main className="kegiatan-content">

          {/* PESAN ERROR */}
          {error && (
            <div
              style={{
                padding: '12px 16px',
                marginBottom: '16px',
                borderRadius: '8px',
                background: '#ffe8e8',
                color: '#b42318'
              }}
            >
              {error}
            </div>
          )}

          {/* ========================================
              HALAMAN TAMBAH / EDIT KEGIATAN
          ======================================== */}

          {modalTerbuka ? (
            <div className="kegiatan-form-page">

              {/* JUDUL FORM */}
              <section className="kegiatan-form-heading">
                <div>
                  <div className="kegiatan-breadcrumb">
                    Dashboard / Kelola Kegiatan / {modeEdit ? 'Edit' : 'Tambah'}
                  </div>

                  <h1>{modeEdit ? 'Edit Kegiatan' : 'Tambah Kegiatan'}</h1>

                  <p>
                    Lengkapi informasi kegiatan organisasi SATUASA.
                  </p>
                </div>
              </section>

              {/* KEMBALI KE DAFTAR */}
              <button
                type="button"
                className="kegiatan-form-back"
                onClick={() => setModalTerbuka(false)}
              >
                ← Kembali ke Daftar Kegiatan
              </button>

              {/* FORM */}
              <form className="kegiatan-form" onSubmit={simpanKegiatan}>

                <div className="kegiatan-form-columns">

                  {/* INFORMASI KEGIATAN */}
                  <section className="kegiatan-form-information">

                    <div className="kegiatan-form-section-title">
                      <div className="kegiatan-form-title-icon">▤</div>

                      <div>
                        <h2>Informasi Kegiatan</h2>
                        <p>
                          Masukkan detail kegiatan yang akan diselenggarakan.
                        </p>
                      </div>
                    </div>

                    <div className="kegiatan-form-fields">

                      <label className="kegiatan-field-full">
                        Nama Kegiatan <span>*</span>

                        <input
                          name="nama"
                          value={form.nama}
                          onChange={ubahForm}
                          placeholder="Contoh: Workshop Kepemimpinan"
                          required
                        />
                      </label>

                      <label>
                        Kategori Kegiatan <span>*</span>

                        <select
                          name="kategori"
                          value={form.kategori}
                          onChange={ubahForm}
                          required
                        >
                          <option>Workshop</option>
                          <option>Sosial</option>
                          <option>Rapat</option>
                          <option>Olahraga</option>
                          <option>Pelatihan</option>
                          <option>Seminar</option>
                        </select>
                      </label>

                      <label>
                        Tanggal Kegiatan <span>*</span>

                        <input
                          type="date"
                          name="tanggal"
                          value={form.tanggal}
                          onChange={ubahForm}
                          required
                        />
                      </label>

                      <label>
                        Waktu Kegiatan

                        <input
                          type="time"
                          name="waktu"
                          value={form.waktu}
                          onChange={ubahForm}
                        />
                      </label>

                      <label className="kegiatan-field-full">
                        Lokasi Kegiatan <span>*</span>

                        <input
                          name="lokasi"
                          value={form.lokasi}
                          onChange={ubahForm}
                          placeholder="Masukkan lokasi kegiatan"
                          required
                        />
                      </label>

                      <label className="kegiatan-field-full">
                        Deskripsi Kegiatan

                        <textarea
                          name="deskripsi"
                          value={form.deskripsi}
                          onChange={ubahForm}
                          placeholder="Jelaskan kegiatan yang akan dilaksanakan..."
                          rows="6"
                        />
                      </label>

                    </div>
                  </section>

                  {/* PANEL KANAN */}
                  <aside className="kegiatan-form-side">

                    {/* FOTO KEGIATAN */}
                    <section className="kegiatan-form-photo-card">

                      <div className="kegiatan-form-section-title">
                        <div className="kegiatan-form-title-icon">▧</div>

                        <div>
                          <h2>Foto Kegiatan</h2>
                          <p>Tambahkan foto kegiatan.</p>
                        </div>
                      </div>

                      <div className="kegiatan-photo-preview">
                        {form.foto ? (
                          <img
                            src={form.foto}
                            alt="Preview foto kegiatan"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                            }}
                          />
                        ) : (
                          <div className="kegiatan-photo-placeholder">
                            <span>▧</span>
                            <strong>Preview Foto</strong>
                            <small>
                              Foto kegiatan akan tampil di sini
                            </small>
                          </div>
                        )}
                      </div>

                      <label className="kegiatan-photo-url-label">
                        URL Foto

                        <input
                          name="foto"
                          value={form.foto}
                          onChange={ubahForm}
                          placeholder="https://contoh.com/foto.jpg"
                        />
                      </label>

                      <small className="kegiatan-photo-hint">
                        Masukkan link foto yang dapat diakses secara publik.
                      </small>

                    </section>

                    {/* STATUS KEGIATAN */}
                    <section className="kegiatan-form-status-card">

                      <div className="kegiatan-form-section-title">
                        <div className="kegiatan-form-title-icon">◉</div>

                        <div>
                          <h2>Status Kegiatan</h2>
                          <p>Pilih status kegiatan.</p>
                        </div>
                      </div>

                      <label className="kegiatan-status-label">
                        Status

                        <select
                          name="status"
                          value={form.status}
                          onChange={ubahForm}
                        >
                          <option>Mendatang</option>
                          <option>Berlangsung</option>
                          <option>Selesai</option>
                        </select>
                      </label>

                      <div className="kegiatan-status-info">
                        <span
                          className={`status-kegiatan status-${form.status.toLowerCase()}`}
                        >
                          <i></i>
                          {form.status}
                        </span>

                        <p>
                          Status ini akan ditampilkan pada daftar kegiatan.
                        </p>
                      </div>

                    </section>

                  </aside>
                </div>

                {/* TOMBOL BAWAH */}
                <div className="kegiatan-form-bottom">

                  <button
                    type="button"
                    className="kegiatan-form-cancel"
                    onClick={() => setModalTerbuka(false)}
                    disabled={sedangSimpan}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="kegiatan-form-submit"
                    disabled={sedangSimpan}
                  >
                    {sedangSimpan
                      ? 'Menyimpan...'
                      : modeEdit
                        ? 'Simpan Perubahan'
                        : 'Simpan Kegiatan'}
                  </button>

                </div>
              </form>
            </div>

          ) : (

            /* ========================================
               HALAMAN DAFTAR KEGIATAN
            ======================================== */

            <>

              {/* HEADER */}
              <section className="kegiatan-heading">
                <div className="kegiatan-heading-text">
                  <div className="kegiatan-breadcrumb">
                    Dashboard / Kelola Kegiatan
                  </div>

                  <h1>Kelola Kegiatan</h1>

                  <p>
                    Tambah, ubah, dan kelola data kegiatan organisasi.
                  </p>
                </div>

                <div className="kegiatan-banner">
                  <img
                    src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200"
                    alt="Kegiatan organisasi"
                  />
                </div>
              </section>

              {/* TOOLBAR */}
              <section className="kegiatan-toolbar">

                <div className="kegiatan-search">
                  <span>⌕</span>

                  <input
                    type="text"
                    placeholder="Cari nama kegiatan..."
                    value={kataKunci}
                    onChange={(e) => {
                      setKataKunci(e.target.value)
                      setHalaman(1)
                    }}
                  />
                </div>

                <div className="kegiatan-category">
                  <span>▦</span>

                  <select
                    value={kategori}
                    onChange={(e) => {
                      setKategori(e.target.value)
                      setHalaman(1)
                    }}
                  >
                    <option>Semua Kategori</option>
                    <option>Workshop</option>
                    <option>Sosial</option>
                    <option>Rapat</option>
                    <option>Olahraga</option>
                    <option>Pelatihan</option>
                    <option>Seminar</option>
                  </select>
                </div>

                <div className="kegiatan-status-filter">
                  {['Semua', 'Mendatang', 'Berlangsung', 'Selesai'].map((status) => (
                    <button
                      type="button"
                      key={status}
                      className={filterStatus === status ? 'selected' : ''}
                      onClick={() => ubahFilterStatus(status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <button
                  className="btn-tambah-kegiatan"
                  type="button"
                  onClick={bukaTambah}
                >
                  <span>＋</span> Tambah Kegiatan
                </button>

              </section>

              {/* TABEL */}
              <section className="kegiatan-table-container">

                <div className="kegiatan-table-scroll">
                  <table className="kegiatan-table">

                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Foto</th>
                        <th>Nama Kegiatan</th>
                        <th>Tanggal</th>
                        <th>Lokasi</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="7" className="kegiatan-empty">
                            Memuat data kegiatan...
                          </td>
                        </tr>
                      ) : dataHalaman.length > 0 ? (
                        dataHalaman.map((item, index) => (
                          <tr key={item.id}>

                            <td>
                              {(halaman - 1) * jumlahPerHalaman + index + 1}
                            </td>

                            <td>
                              <img
                                className="kegiatan-foto"
                                src={
                                  item.foto ||
                                  item.foto_url ||
                                  'https://placehold.co/120x80?text=Foto'
                                }
                                alt={item.nama}
                              />
                            </td>

                            <td className="kegiatan-name-cell">
                              <strong>{item.nama}</strong>
                              <p>{item.deskripsi}</p>
                            </td>

                            <td>
                              <span className="kegiatan-date">
                                <span>▦</span> {formatTanggal(item.tanggal)}
                              </span>
                            </td>

                            <td>
                              <span className="kegiatan-location">
                                <span>♧</span> {item.lokasi || '-'}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`status-kegiatan status-${(
                                  item.status || 'mendatang'
                                ).toLowerCase()}`}
                              >
                                <i></i>
                                {item.status || 'Mendatang'}
                              </span>
                            </td>

                            <td>
                              <div className="kegiatan-actions">

                                <button
                                  type="button"
                                  className="btn-edit-kegiatan"
                                  title="Edit kegiatan"
                                  onClick={() => bukaEdit(item)}
                                >
                                  ✎
                                </button>

                                <button
                                  type="button"
                                  className="btn-hapus-kegiatan"
                                  title="Hapus kegiatan"
                                  onClick={() => hapusKegiatan(item.id)}
                                >
                                  ♜
                                </button>

                              </div>
                            </td>

                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="kegiatan-empty">
                            Tidak ada kegiatan yang ditemukan.
                          </td>
                        </tr>
                      )}
                    </tbody>

                  </table>
                </div>

              </section>

              {/* PAGINATION */}
              <section className="kegiatan-table-footer">

                <span>
                  Menampilkan{' '}
                  {kegiatanTampil.length === 0
                    ? 0
                    : (halaman - 1) * jumlahPerHalaman + 1}
                  {' - '}
                  {Math.min(
                    halaman * jumlahPerHalaman,
                    kegiatanTampil.length
                  )}
                  {' dari '}{kegiatanTampil.length} kegiatan
                </span>

                <div className="kegiatan-pagination">

                  <button
                    type="button"
                    disabled={halaman === 1}
                    onClick={() => setHalaman((h) => Math.max(1, h - 1))}
                  >
                    ‹
                  </button>

                  <button type="button" className="page-active">
                    {halaman}
                  </button>

                  <button
                    type="button"
                    disabled={halaman >= totalHalaman}
                    onClick={() =>
                      setHalaman((h) => Math.min(totalHalaman, h + 1))
                    }
                  >
                    ›
                  </button>

                </div>
              </section>

            </>
          )}

        </main>

        {/* FOOTER */}
        <footer className="kegiatan-footer">

          <div className="footer-brand">
            <div className="brand-logo">A</div>

            <div>
              <strong>SATUASA</strong>
              <small>BERSAMA • BERGERAK • BERDAMPAK</small>
            </div>
          </div>

          <div className="footer-links">
            <Link to="/admin">Dashboard</Link>
            <Link to="/anggota">Anggota</Link>
            <Link to="/kegiatan">Kegiatan</Link>
            <Link to="/tentang">Organisasi</Link>
            <Link to="/kontak">Kontak</Link>
          </div>

          <span className="footer-copyright">
            © 2025 SATUASA. All rights reserved.
          </span>

        </footer>

      </div>
    </div>
  )
}

export default KelolaKegiatan
