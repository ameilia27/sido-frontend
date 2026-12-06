
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getKontak, updateKontak } from '../api/api'
import { catatAktivitas } from '../utils/aktivitas'
import './KelolaKontak.css'

const dataKontakAwal = {
  alamat: 'Kampus Utama\nJl. Pendidikan No. 123, Magelang, Jawa Tengah 56123',
  email: 'satuasa.or.id@gmail.com',
  whatsapp: '+62 812 3456 7890',
  instagram: 'https://instagram.com/satuasa',
  tiktok: 'https://tiktok.com/@satuasa',
  youtube: 'https://youtube.com/@SATUASAOfficial',
  maps: ''
}

function KelolaKontak() {
  const [kontak, setKontak] = useState(dataKontakAwal)
  const [kontakTersimpan, setKontakTersimpan] = useState(dataKontakAwal)
  const [pesan, setPesan] = useState('')
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false)
  const [sedangMemuat, setSedangMemuat] = useState(true)

  // ========================================
  // MENGAMBIL DATA KONTAK DARI BACKEND
  // ========================================
  useEffect(() => {
    const ambilKontak = async () => {
      try {
        setSedangMemuat(true)

        const data = await getKontak()

        const dataKontak = {
          alamat: data.alamat || '',
          email: data.email || '',
          whatsapp: data.whatsapp || '',
          instagram: data.instagram || '',
          tiktok: data.tiktok || '',
          youtube: data.youtube || '',
          maps: data.maps || ''
        }

        setKontak(dataKontak)
        setKontakTersimpan(dataKontak)
        setPesan('')
      } catch (error) {
        console.error('Gagal mengambil data kontak:', error)
        setPesan(
          error.message || 'Gagal mengambil data kontak dari server.'
        )
      } finally {
        setSedangMemuat(false)
      }
    }

    ambilKontak()
  }, [])

  // ========================================
  // MENGUBAH DATA KONTAK
  // ========================================
  const ubahKontak = (e) => {
    const { name, value } = e.target

    setKontak((sebelumnya) => ({
      ...sebelumnya,
      [name]: value
    }))

    setPesan('')
  }

  // ========================================
  // MENYIMPAN PERUBAHAN KE BACKEND
  // ========================================
  const simpanPerubahan = async (e) => {
    e.preventDefault()

    if (sedangMenyimpan) return

    try {
      setSedangMenyimpan(true)
      setPesan('')

      const dataBerhasil = await updateKontak(kontak)

      const dataKontak = {
        alamat: dataBerhasil.alamat || '',
        email: dataBerhasil.email || '',
        whatsapp: dataBerhasil.whatsapp || '',
        instagram: dataBerhasil.instagram || '',
        tiktok: dataBerhasil.tiktok || '',
        youtube: dataBerhasil.youtube || '',
        maps: dataBerhasil.maps || ''
      }

      setKontak(dataKontak)
      setKontakTersimpan(dataKontak)

      // ========================================
      // MENCATAT AKTIVITAS ADMIN
      // ========================================
      catatAktivitas({
        icon: 'edit',
        title: 'Memperbarui informasi kontak',
        description: 'Informasi kontak organisasi berhasil diperbarui.',
        data: dataKontak.email || dataKontak.whatsapp || 'Informasi Kontak'
      })

      setPesan('Perubahan informasi kontak berhasil disimpan.')
    } catch (error) {
      console.error('Gagal menyimpan data kontak:', error)

      setPesan(
        error.message || 'Gagal menyimpan perubahan kontak.'
      )
    } finally {
      setSedangMenyimpan(false)
    }
  }

  // ========================================
  // MEMBATALKAN PERUBAHAN
  // ========================================
  const batalPerubahan = () => {
    setKontak({ ...kontakTersimpan })
    setPesan('')
  }

  // ========================================
  // MEMBUKA LINK
  // ========================================
  const bukaLink = (url) => {
    if (!url) return

    const alamat = url.startsWith('http')
      ? url
      : `https://${url}`

    window.open(alamat, '_blank', 'noopener,noreferrer')
  }

  // ========================================
  // GOOGLE MAPS
  // ========================================
  const alamatMaps = (kontak.maps || '').trim()

  const mapsEmbed = alamatMaps
    ? alamatMaps.includes('<iframe')
      ? alamatMaps.match(/src=["']([^"']+)["']/i)?.[1] || ''
      : alamatMaps
    : ''

  const linkMapsValid =
    mapsEmbed.startsWith('https://') ||
    mapsEmbed.startsWith('http://')

  // ========================================
  // TAMPILAN
  // ========================================
  return (
    <div className="kontak-admin-layout">

      {/* SIDEBAR */}
      <aside className="kontak-sidebar">
        <div className="kontak-brand">
          <div className="kontak-logo">
            <img
              src="/images/logo.png"
              alt="Logo SATUASA"
          />
          </div>

          <div className="kontak-brand-text">
            <h2>SATUASA</h2>
            <span>BERSAMA • BERGERAK • BERDAMPAK</span>
          </div>
        </div>

        <nav className="kontak-sidebar-menu">
          <Link to="/admin" className="kontak-nav-link">
            <span className="kontak-nav-icon">⌂</span>
            <span>Dashboard</span>
          </Link>

          <Link to="/admin/anggota" className="kontak-nav-link">
            <span className="kontak-nav-icon">♧</span>
            <span>Kelola Anggota</span>
          </Link>

          <Link to="/admin/kegiatan" className="kontak-nav-link">
            <span className="kontak-nav-icon">▣</span>
            <span>Kelola Kegiatan</span>
          </Link>

          <Link to="/admin/kontak" className="kontak-nav-link active">
            <span className="kontak-nav-icon">♙</span>
            <span>Kelola Kontak</span>
          </Link>

          <Link to="/admin/pengaturan" className="kontak-nav-link">
            <span className="kontak-nav-icon">⚙</span>
            <span>Pengaturan</span>
          </Link>
        </nav>
      </aside>

      {/* AREA UTAMA */}
      <div className="kontak-main">

        {/* TOPBAR */}
        <header className="kontak-topbar">
          <div className="kontak-top-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Cari menu atau data..."
            />
          </div>

          <div className="kontak-admin-info">
            <button
              type="button"
              className="kontak-bell"
              aria-label="Notifikasi"
            >
              ♧<i></i>
            </button>

            <img
              src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100"
              alt="Foto Admin"
            />

            <div className="kontak-admin-name">
              <strong>Andi Pratama</strong>
              <span>Admin</span>
            </div>

            <button
              type="button"
              className="kontak-profile-arrow"
              aria-label="Profil"
            >
              ﹀
            </button>
          </div>
        </header>

        {/* KONTEN */}
        <main className="kontak-content">

          {/* HEADER HALAMAN */}
          <section className="kontak-page-heading">
            <div className="kontak-heading-text">
              <div className="kontak-breadcrumb">
                Dashboard <span>/</span> Kelola Kontak
              </div>

              <h1>
                Kelola <span>Kontak</span>
              </h1>

              <p>
                Perbarui informasi kontak organisasi yang akan ditampilkan
                di website publik.
              </p>
            </div>

            <div className="kontak-banner">
              <img
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200"
                alt="Kegiatan anggota SATUASA"
              />
            </div>
          </section>

          {/* GRID FORM DAN PREVIEW */}
          <section className="kontak-main-grid">

            {/* FORM INFORMASI KONTAK */}
            <div className="kontak-card kontak-form-card">
              <h3 className="kontak-section-title">
                Informasi Kontak
              </h3>

              <form onSubmit={simpanPerubahan}>
                <div className="kontak-form-list">

                  {/* ALAMAT */}
                  <div className="kontak-form-row">
                    <div className="kontak-field-icon">⌖</div>

                    <label htmlFor="alamat">
                      Alamat Sekretariat
                    </label>

                    <div className="kontak-input-wrap">
                      <textarea
                        id="alamat"
                        name="alamat"
                        value={kontak.alamat}
                        onChange={ubahKontak}
                        maxLength="300"
                        rows="3"
                        disabled={sedangMemuat || sedangMenyimpan}
                      />

                      <small>
                        {kontak.alamat.length}/300
                      </small>
                    </div>
                  </div>

                  {/* EMAIL */}
                  <div className="kontak-form-row">
                    <div className="kontak-field-icon">✉</div>

                    <label htmlFor="email">
                      Email Organisasi
                    </label>

                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={kontak.email}
                      onChange={ubahKontak}
                      disabled={sedangMemuat || sedangMenyimpan}
                    />
                  </div>

                  {/* WHATSAPP */}
                  <div className="kontak-form-row">
                    <div className="kontak-field-icon">♧</div>

                    <label htmlFor="whatsapp">
                      Nomor WhatsApp Resmi
                    </label>

                    <input
                      id="whatsapp"
                      type="text"
                      name="whatsapp"
                      value={kontak.whatsapp}
                      onChange={ubahKontak}
                      disabled={sedangMemuat || sedangMenyimpan}
                    />
                  </div>

                  {/* INSTAGRAM */}
                  <div className="kontak-form-row">
                    <div className="kontak-field-icon">◎</div>

                    <label htmlFor="instagram">
                      Instagram
                    </label>

                    <input
                      id="instagram"
                      type="url"
                      name="instagram"
                      value={kontak.instagram}
                      onChange={ubahKontak}
                      disabled={sedangMemuat || sedangMenyimpan}
                    />
                  </div>

                  {/* TIKTOK */}
                  <div className="kontak-form-row">
                    <div className="kontak-field-icon">♪</div>

                    <label htmlFor="tiktok">
                      TikTok
                    </label>

                    <input
                      id="tiktok"
                      type="url"
                      name="tiktok"
                      value={kontak.tiktok}
                      onChange={ubahKontak}
                      disabled={sedangMemuat || sedangMenyimpan}
                    />
                  </div>

                  {/* YOUTUBE */}
                  <div className="kontak-form-row">
                    <div className="kontak-field-icon">▷</div>

                    <label htmlFor="youtube">
                      YouTube
                    </label>

                    <input
                      id="youtube"
                      type="url"
                      name="youtube"
                      value={kontak.youtube}
                      onChange={ubahKontak}
                      disabled={sedangMemuat || sedangMenyimpan}
                    />
                  </div>

                  {/* GOOGLE MAPS */}
                  <div className="kontak-maps-form">
                    <div className="kontak-maps-label">
                      <span className="kontak-field-icon">⌖</span>

                      <label htmlFor="maps">
                        Lokasi Google Maps
                      </label>
                    </div>

                    <textarea
                      id="maps"
                      name="maps"
                      value={kontak.maps}
                      onChange={ubahKontak}
                      maxLength="1000"
                      rows="3"
                      placeholder="Masukkan URL Google Maps atau kode embed iframe..."
                      disabled={sedangMemuat || sedangMenyimpan}
                    />

                    <div className="kontak-maps-counter">
                      {kontak.maps.length}/1000
                    </div>

                    <small className="kontak-helper">
                      Gunakan embed dari Google Maps atau tautan lokasi.
                    </small>
                  </div>

                </div>

                {/* TOMBOL */}
                <div className="kontak-form-actions">
                  <button
                    type="submit"
                    className="btn-kontak-save"
                    disabled={sedangMemuat || sedangMenyimpan}
                  >
                    <span>▣</span>
                    {sedangMenyimpan
                      ? 'Menyimpan...'
                      : 'Simpan Perubahan'}
                  </button>

                  <button
                    type="button"
                    className="btn-kontak-cancel"
                    onClick={batalPerubahan}
                    disabled={sedangMemuat || sedangMenyimpan}
                  >
                    <span>↶</span> Batal
                  </button>
                </div>

                {pesan && (
                  <div className="kontak-success-message">
                    {pesan}
                  </div>
                )}

                {sedangMemuat && (
                  <div className="kontak-success-message">
                    Memuat data kontak dari server...
                  </div>
                )}
              </form>
            </div>

            {/* KOLOM KANAN */}
            <div className="kontak-right-column">

              {/* PREVIEW KONTAK */}
              <div className="kontak-card kontak-preview-card">
                <div className="kontak-preview-heading">
                  <h3 className="kontak-section-title">
                    Preview Informasi Kontak (Tampilan Publik)
                  </h3>

                  <Link
                    to="/kontak"
                    className="kontak-public-link"
                  >
                    Lihat di Website ↗
                  </Link>
                </div>

                <div className="kontak-preview-grid">

                  <div className="kontak-preview-item alamat-preview">
                    <span className="preview-icon">⌖</span>

                    <div>
                      <strong>Alamat Sekretariat</strong>
                      <p>{kontak.alamat || '-'}</p>
                    </div>
                  </div>

                  <div className="kontak-preview-item">
                    <span className="preview-icon">✉</span>

                    <div>
                      <strong>Email Resmi</strong>
                      <p>{kontak.email || '-'}</p>
                    </div>
                  </div>

                  <div className="kontak-preview-item">
                    <span className="preview-icon">♧</span>

                    <div>
                      <strong>WhatsApp</strong>
                      <p>{kontak.whatsapp || '-'}</p>
                    </div>
                  </div>

                  <div
                    className="kontak-preview-item"
                    onClick={() => bukaLink(kontak.instagram)}
                    role="button"
                    tabIndex="0"
                    onKeyDown={(e) =>
                      e.key === 'Enter' && bukaLink(kontak.instagram)
                    }
                  >
                    <span className="preview-icon">◎</span>

                    <div>
                      <strong>Instagram</strong>
                      <p>
                        @{kontak.instagram.split('/').filter(Boolean).pop() || 'satuasa'}
                      </p>
                    </div>
                  </div>

                  <div
                    className="kontak-preview-item"
                    onClick={() => bukaLink(kontak.tiktok)}
                    role="button"
                    tabIndex="0"
                    onKeyDown={(e) =>
                      e.key === 'Enter' && bukaLink(kontak.tiktok)
                    }
                  >
                    <span className="preview-icon">♪</span>

                    <div>
                      <strong>TikTok</strong>
                      <p>
                        @{kontak.tiktok.split('/').filter(Boolean).pop() || 'satuasa'}
                      </p>
                    </div>
                  </div>

                  <div
                    className="kontak-preview-item"
                    onClick={() => bukaLink(kontak.youtube)}
                    role="button"
                    tabIndex="0"
                    onKeyDown={(e) =>
                      e.key === 'Enter' && bukaLink(kontak.youtube)
                    }
                  >
                    <span className="preview-icon">▷</span>

                    <div>
                      <strong>YouTube</strong>
                      <p>
                        {kontak.youtube.split('/').filter(Boolean).pop() || 'SATUASA Official'}
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* PETA LOKASI */}
              <div className="kontak-card kontak-map-card">
                <h3 className="kontak-section-title">
                  Peta Lokasi
                </h3>

                <div className="kontak-map-container">
                  {linkMapsValid ? (
                    <iframe
                      src={mapsEmbed}
                      title="Peta Lokasi SATUASA"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  ) : (
                    <div className="kontak-map-placeholder">
                      <span>⌖</span>

                      <strong>Peta Lokasi SATUASA</strong>

                      <p>
                        Masukkan URL embed Google Maps pada formulir di sebelah kiri.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* CATATAN */}
              <div className="kontak-note-card">
                <div className="kontak-note-icon">ⓘ</div>

                <div>
                  <h3>Catatan</h3>

                  <p>
                    Informasi kontak akan ditampilkan pada halaman Kontak di
                    website publik.
                  </p>

                  <p>
                    Pastikan semua data yang dimasukkan sudah benar dan aktif.
                  </p>
                </div>
              </div>

            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="kontak-footer">
          <div className="kontak-footer-brand">
            <div className="kontak-logo">A</div>

            <div>
              <strong>SATUASA</strong>
              <small>BERSAMA • BERGERAK • BERDAMPAK</small>
            </div>
          </div>

          <div className="kontak-footer-links">
            <Link to="/admin">Dashboard</Link>
            <Link to="/anggota">Anggota</Link>
            <Link to="/kegiatan">Kegiatan</Link>
            <Link to="/tentang">Organisasi</Link>
            <Link to="/kontak">Kontak</Link>
            <Link to="/admin/pengaturan">Pengaturan</Link>
          </div>

          <span className="kontak-copyright">
            © 2025 SATUASA. All rights reserved.
          </span>
        </footer>

      </div>
    </div>
  )
}

export default KelolaKontak
