
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getAnggota,
  getKegiatan
} from '../api/api'
import { getAktivitas } from '../utils/aktivitas'
import './Dashboard.css'

function Dashboard() {
  // ========================================
  // DATA STATISTIK
  // ========================================

  const [stats, setStats] = useState({
    totalAnggota: 0,
    totalKegiatan: 0,
    kegiatanMendatang: 0
  })

  const [loadingStats, setLoadingStats] = useState(true)

  // ========================================
  // DATA AKTIVITAS TERBARU
  // ========================================

  const [activities, setActivities] = useState([])

  // ========================================
  // MEMBACA DATA ANGGOTA DAN KEGIATAN
  // ========================================

  const ambilArray = (response, namaProperti) => {
    if (Array.isArray(response)) {
      return response
    }

    if (Array.isArray(response?.[namaProperti])) {
      return response[namaProperti]
    }

    if (Array.isArray(response?.data)) {
      return response.data
    }

    return []
  }

  // ========================================
  // MEMUAT STATISTIK DASHBOARD
  // ========================================

  const muatStatistik = async () => {
    try {
      setLoadingStats(true)

      const [responseAnggota, responseKegiatan] =
        await Promise.all([
          getAnggota(),
          getKegiatan()
        ])

      const daftarAnggota = ambilArray(
        responseAnggota,
        'anggota'
      )

      const daftarKegiatan = ambilArray(
        responseKegiatan,
        'kegiatan'
      )

      // Mengambil tanggal hari ini
      const hariIni = new Date()
      hariIni.setHours(0, 0, 0, 0)

      // Menghitung seluruh kegiatan mendatang
      const jumlahKegiatanMendatang =
        daftarKegiatan.filter((kegiatan) => {
          if (!kegiatan.tanggal) return false

          const tanggalKegiatan = new Date(
            `${String(kegiatan.tanggal).slice(0, 10)}T00:00:00`
          )

          if (Number.isNaN(tanggalKegiatan.getTime())) {
            return false
          }

          const status = String(
            kegiatan.status || ''
          ).toLowerCase()

          const sudahSelesai = status === 'selesai'

          return (
            !sudahSelesai &&
            tanggalKegiatan >= hariIni
          )
        }).length

      setStats({
        totalAnggota: daftarAnggota.length,
        totalKegiatan: daftarKegiatan.length,
        kegiatanMendatang: jumlahKegiatanMendatang
      })

    } catch (error) {
      console.error(
        'Gagal mengambil statistik dashboard:',
        error
      )
    } finally {
      setLoadingStats(false)
    }
  }

  useEffect(() => {
    muatStatistik()
  }, [])

  // ========================================
  // MEMUAT AKTIVITAS TERBARU
  // ========================================

  useEffect(() => {
    const muatAktivitas = () => {
      setActivities(getAktivitas())
    }

    muatAktivitas()

    window.addEventListener(
      'satuasa-aktivitas-berubah',
      muatAktivitas
    )

    window.addEventListener('storage', muatAktivitas)

    return () => {
      window.removeEventListener(
        'satuasa-aktivitas-berubah',
        muatAktivitas
      )

      window.removeEventListener(
        'storage',
        muatAktivitas
      )
    }
  }, [])

  // ========================================
  // MENU SIDEBAR
  // ========================================

  const menuItems = [
    { icon: '⌂', label: 'Dashboard', path: '/admin' },
    { icon: '♙', label: 'Kelola Anggota', path: '/admin/anggota' },
    { icon: '▣', label: 'Kelola Kegiatan', path: '/admin/kegiatan' },
    { icon: '▧', label: 'Kelola Kontak', path: '/admin/kontak' },
    { icon: '⚙', label: 'Pengaturan', path: '/admin/pengaturan' }
  ]

  // ========================================
  // FORMAT TANGGAL DAN WAKTU
  // ========================================

  const formatTanggal = (timestamp) => {
    const tanggal = new Date(timestamp)

    if (Number.isNaN(tanggal.getTime())) {
      return '-'
    }

    return tanggal.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatJam = (timestamp) => {
    const tanggal = new Date(timestamp)

    if (Number.isNaN(tanggal.getTime())) {
      return '-'
    }

    return tanggal.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
  }

  // ========================================
  // ICON AKTIVITAS
  // ========================================

  const tampilkanIcon = (icon) => {
    switch (icon) {
      case 'user':
        return '♙'

      case 'calendar':
        return '▣'

      case 'edit':
        return '✎'

      case 'mail':
        return '✉'

      case 'delete':
        return '⌫'

      default:
        return '✎'
    }
  }

  // ========================================
  // TAMPILAN DASHBOARD
  // ========================================

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">

        <Link to="/" className="admin-sidebar-brand">
          <img src="/images/logo.png" alt="Logo SATUASA" />

          <div>
            <strong>SATUASA</strong>
            <span>BERSAMA • BERGERAK • BERDAMPAK</span>
          </div>
        </Link>

        <nav className="admin-sidebar-menu">
          {menuItems.map((item, index) => (
            <Link
              to={item.path}
              key={index}
              className={
                index === 0
                  ? 'admin-menu-link active'
                  : 'admin-menu-link'
              }
            >
              <span className="admin-menu-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <Link to="/" className="admin-logout">
            <span>↪</span>
            Kembali ke Website
          </Link>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <div className="admin-main">

        {/* TOPBAR */}
        <header className="admin-topbar">

          <div className="admin-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Cari menu atau data..."
            />
          </div>

          <div className="admin-topbar-right">

            <button
              type="button"
              className="admin-notification"
              aria-label="Notifikasi"
            >
              ♧
              <span></span>
            </button>

            <div className="admin-profile">
              <img
                src="/images/p.jpg"
                alt="Foto Admin"
              />

              <div>
                <strong>Andi Pratama</strong>
                <span>Admin</span>
              </div>
            </div>

          </div>

        </header>

        {/* DASHBOARD CONTENT */}
        <main className="admin-content">

          {/* PAGE HEADING + BANNER */}
          <section className="admin-welcome">

            <div className="admin-welcome-text">
              <h1>Dashboard Admin</h1>

              <p>
                Kelola seluruh informasi dan aktivitas organisasi
                dalam satu tempat.
              </p>
            </div>

            <div className="admin-banner">
              <img
                src="/images/bgawal.jpg"
                alt="Kegiatan organisasi SATUASA"
              />
            </div>

          </section>

          {/* STATISTICS */}
          <section className="admin-stats">

            {/* TOTAL ANGGOTA */}
            <Link
              to="/admin/anggota"
              className="admin-stat-card"
              style={{
                textDecoration: 'none',
                color: 'inherit'
              }}
            >
              <div className="admin-stat-icon">♙</div>

              <div className="admin-stat-info">
                <span>Total Anggota</span>

                <strong>
                  {loadingStats
                    ? '...'
                    : stats.totalAnggota.toLocaleString('id-ID')}
                </strong>

                <small className="stat-positive">
                  Jumlah seluruh anggota
                </small>
              </div>

              <span className="admin-stat-arrow">›</span>
            </Link>

            {/* TOTAL KEGIATAN */}
            <Link
              to="/admin/kegiatan"
              className="admin-stat-card"
              style={{
                textDecoration: 'none',
                color: 'inherit'
              }}
            >
              <div className="admin-stat-icon">▦</div>

              <div className="admin-stat-info">
                <span>Total Kegiatan</span>

                <strong>
                  {loadingStats
                    ? '...'
                    : stats.totalKegiatan.toLocaleString('id-ID')}
                </strong>

                <small className="stat-positive">
                  Jumlah seluruh kegiatan
                </small>
              </div>

              <span className="admin-stat-arrow">›</span>
            </Link>

            {/* KEGIATAN MENDATANG */}
            <Link
              to="/admin/kegiatan"
              className="admin-stat-card"
              style={{
                textDecoration: 'none',
                color: 'inherit'
              }}
            >
              <div className="admin-stat-icon">▣</div>

              <div className="admin-stat-info">
                <span>Kegiatan Mendatang</span>

                <strong>
                  {loadingStats
                    ? '...'
                    : stats.kegiatanMendatang.toLocaleString('id-ID')}
                </strong>

                <small>
                  ▣ Seluruh kegiatan yang akan datang
                </small>
              </div>

              <span className="admin-stat-arrow">›</span>
            </Link>

            {/* TOTAL PENGUNJUNG */}
            <div className="admin-stat-card">
              <div className="admin-stat-icon">◎</div>

              <div className="admin-stat-info">
                <span>Total Pengunjung</span>

                <strong>—</strong>

                <small>
                  Pencatatan kunjungan belum dipasang
                </small>
              </div>

              <span className="admin-stat-arrow">›</span>
            </div>

          </section>

          {/* RECENT ACTIVITIES */}
          <section className="admin-activity-section">

            <div className="admin-activity-heading">
              <h2>Aktivitas TERBARU</h2>

              <button
                type="button"
                onClick={() => {
                  setActivities(getAktivitas())
                  muatStatistik()
                }}
              >
                Muat Ulang
              </button>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-activity-table">

                <thead>
                  <tr>
                    <th>No</th>
                    <th>Aktivitas</th>
                    <th>Data Terkait</th>
                    <th>Admin</th>
                    <th>Waktu</th>
                  </tr>
                </thead>

                <tbody>
                  {activities.length > 0 ? (

                    activities.map((activity, index) => (

                      <tr key={activity.id || index}>

                        <td className="activity-number">
                          {index + 1}
                        </td>

                        <td>
                          <div className="activity-title-cell">

                            <span className="activity-icon">
                              {tampilkanIcon(activity.icon)}
                            </span>

                            <div>
                              <strong>
                                {activity.title}
                              </strong>

                              <small>
                                {activity.description}
                              </small>
                            </div>

                          </div>
                        </td>

                        <td>
                          {activity.data || '-'}
                        </td>

                        <td>
                          <div className="activity-admin">

                            <img
                              src="/images/admin.jpg"
                              alt="Admin"
                            />

                            <span>
                              {activity.admin || 'Andi Pratama'}
                            </span>

                          </div>
                        </td>

                        <td>
                          <div className="activity-time">

                            <span>
                              {formatTanggal(activity.timestamp)}
                            </span>

                            <span>
                              {formatJam(activity.timestamp)}
                            </span>

                          </div>
                        </td>

                      </tr>

                    ))

                  ) : (

                    <tr>
                      <td
                        colSpan="5"
                        style={{
                          textAlign: 'center',
                          padding: '30px'
                        }}
                      >
                        Belum ada aktivitas terbaru.
                      </td>
                    </tr>

                  )}
                </tbody>

              </table>
            </div>

          </section>

        </main>

        {/* FOOTER */}
        <footer className="admin-footer">

          <Link to="/" className="admin-footer-brand">
            <img src="/images/logo.png" alt="SATUASA" />

            <div>
              <strong>SATUASA</strong>
              <small>
                BERSAMA • BERGERAK • BERDAMPAK
              </small>
            </div>
          </Link>

          <div className="admin-footer-links">
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/anggota">Anggota</Link>
            <Link to="/admin/kegiatan">Kegiatan</Link>
            <Link to="/tentang">Organisasi</Link>
            <Link to="/admin/kontak">Kontak</Link>
          </div>

          <p>
            © 2026 SATUASA. All rights reserved.
          </p>

        </footer>

      </div>

    </div>
  )
}

export default Dashboard
