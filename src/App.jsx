
import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import './App.css'
import { getPublicAnggota, getKegiatan } from './api/api'

import Anggota from './pages/Anggota'
import Kegiatan from './pages/Kegiatan'
import Tentang from './pages/tentang'
import Kontak from './pages/kontak'
import Login from './pages/login'

// ========================================
// IMPORT HALAMAN ADMIN
// ========================================

import Dashboard from './admin/Dashboard'
import KelolaAnggota from './admin/KelolaAnggota'
import KelolaKegiatan from './admin/KelolaKegiatan'
import KelolaKontak from './admin/KelolaKontak'
import Pengaturan from './admin/Pengaturan'
import ProfilAnggota from './pages/ProfilAnggota'
import DetailKegiatan from './pages/DetailKegiatan'


// ========================================
// NAVBAR
// ========================================

function Navbar() {
  return (
    <nav className="navbar">

      <div className="nav-container">

        {/* LOGO */}

        <Link to="/" className="brand">

          <div className="brand-logo">
          <img
            src="/images/logo.png"
            alt="Logo SATUASA"
          />
          </div>

          <div className="brand-text">

            <strong>
              SATUASA
            </strong>

            <small>
              BERSAMA • BERGERAK • BERDAMPAK
            </small>

          </div>

        </Link>


        {/* MENU */}

        <div className="nav-menu">

          <Link to="/">
            Beranda
          </Link>

          <Link to="/tentang">
            Tentang
          </Link>

          <Link to="/kegiatan">
            Kegiatan
          </Link>

          <Link to="/anggota">
            Anggota
          </Link>

          <Link to="/kontak">
            Kontak
          </Link>

        </div>


        {/* LOGIN */}

        <Link
          to="/login"
          className="login-button"
        >
          Login Admin
          <span>→</span>
        </Link>

      </div>

    </nav>
  )
}


// ========================================
// HERO
// ========================================

function Hero() {
  return (

    <section className="hero-section">

      <div className="hero-container">


        {/* HERO TEXT */}

        <div className="hero-content">

          <div className="hero-label">
            ORGANISASI MAHASISWA
          </div>


          <h1>

            <span>
              KARENA
            </span>

            <span>
              ORGANISASI
            </span>

            <span className="dark-text">
              BUKAN SEKEDAR
            </span>

            <span className="dark-text">
              NAMA
            </span>

          </h1>


          <p className="hero-description">

            Kami adalah wadah bagi mahasiswa yang ingin
            berproses, berkolaborasi, dan memberikan dampak
            nyata untuk lingkungan sekitar.

          </p>


          <div className="hero-buttons">

            <Link
              to="/kontak"
              className="button-primary"
            >
              Gabung Sekarang
              <span>→</span>
            </Link>


            <Link
              to="/tentang"
              className="button-outline"
            >
              Kenali Kami
              <span>›</span>
            </Link>

          </div>

        </div>


        {/* HERO IMAGE */}

        <div className="hero-image-wrapper">

          <img
            src="/images/bgawal.jpg"
            alt="Kegiatan organisasi SATUASA"
            className="hero-image"
          />

        </div>

      </div>

    </section>

  )
}


// ========================================
// STATISTIK
// ========================================

function Stats() {

  return (

    <section className="stats-section">


      {/* STAT 1 */}

      <div className="stat-box">

        <div className="stat-icon">
          ♧
        </div>

        <div>

          <strong>
            6+
          </strong>

          <span>
            Anggota Aktif
          </span>

        </div>

      </div>


      {/* STAT 2 */}

      <div className="stat-box">

        <div className="stat-icon">
          ▦
        </div>

        <div>

          <strong>
            6
          </strong>

          <span>
            Divisi
          </span>

        </div>

      </div>


      {/* STAT 3 */}

      <div className="stat-box">

        <div className="stat-icon">
          □
        </div>

        <div>

          <strong>
            6
          </strong>

          <span>
            Kegiatan per Tahun
          </span>

        </div>

      </div>


      {/* STAT 4 */}

      <div className="stat-box">

        <div className="stat-icon">
          ☆
        </div>

        <div>

          <strong>
            5
          </strong>

          <span>
            Tahun Berkarya
          </span>

        </div>

      </div>

    </section>

  )
}


// ========================================
// ABOUT / DARI IDE JADI AKSI
// ========================================

function AboutSection() {

  return (

    <section className="about-home-section">

      <div className="about-home-container">


        {/* TEXT */}

        <div className="about-home-text">

          <div className="section-label">
            TENTANG KAMI
          </div>


          <h2>

            DARI IDE
            <br />

            <span>
              JADI AKSI
            </span>

          </h2>


          <p>

            Kami adalah organisasi mahasiswa yang hadir
            untuk menjadi ruang tumbuh, tempat belajar,
            berkembang, dan berkontribusi bersama.

          </p>


          <Link
            to="/tentang"
            className="button-primary"
          >
            Selengkapnya
            <span>→</span>
          </Link>

        </div>


        {/* IMAGE */}

        <div className="about-home-image">

          <img
            src="/images/keg.jpg"
            alt="Kegiatan mahasiswa"
          />

        </div>

      </div>

    </section>

  )

}


// ========================================
// KEGIATAN TERBARU
// ========================================

function LatestActivities() {

  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {

    async function ambilKegiatan() {

      try {

        setLoading(true)

        const data = await getKegiatan()

        // Mengambil kegiatan yang ditampilkan untuk publik
        const kegiatanTerbaru = data
          .filter(item => item.is_public !== false)
          .sort((a, b) => {
            return new Date(b.tanggal || 0) - new Date(a.tanggal || 0)
          })
          .slice(0, 4)

        setActivities(kegiatanTerbaru)

      } catch (error) {

        console.error('Gagal mengambil kegiatan:', error)
        setActivities([])

      } finally {

        setLoading(false)

      }

    }

    ambilKegiatan()

  }, [])


  // Mengubah format tanggal menjadi tanggal dan bulan
  function formatTanggal(tanggal) {

    if (!tanggal) {
      return {
        date: '',
        month: ''
      }
    }

    const bagianTanggal = String(tanggal).slice(0, 10).split('-')

    const date = bagianTanggal[2]

    const namaBulan = [
      'Jan', 'Feb', 'Mar', 'Apr',
      'Mei', 'Jun', 'Jul', 'Agu',
      'Sep', 'Okt', 'Nov', 'Des'
    ]

    const month = namaBulan[Number(bagianTanggal[1]) - 1] || ''

    return {
      date,
      month
    }

  }


  return (

    <section className="activities-section">

      <div className="activities-container">


        {/* JUDUL */}

        <div className="activities-intro">

          <div className="section-label">
            KEGIATAN TERBARU
          </div>


          <h2>

            JANGAN SAMPAI
            <br />
            KETINGGALAN!

          </h2>


          <p>

            Ikuti berbagai kegiatan seru dan
            bermanfaat yang kami adakan sepanjang tahun.

          </p>


          <Link
            to="/kegiatan"
            className="small-blue-button"
          >
            Lihat Semua Kegiatan
            <span>→</span>
          </Link>

        </div>


        {/* CARD KEGIATAN */}

        <div className="activity-grid">

          {loading ? (

            <p>Memuat data kegiatan...</p>

          ) : activities.length > 0 ? (

            activities.map((activity, index) => {

              const tanggal = formatTanggal(activity.tanggal)

              return (

                <div
                  className="activity-card"
                  key={activity.id || index}
                >


                  {/* IMAGE */}

                  <div className="activity-image">

                    <img
                      src={
                        activity.foto ||
                        '/images/kegiatan1.jpg'
                      }
                      alt={activity.nama || 'Kegiatan SATUASA'}
                      onError={(e) => {
                        e.currentTarget.src = '/images/kegiatan1.jpg'
                      }}
                    />


                    {tanggal.date && (

                      <div className="activity-date">

                        <strong>
                          {tanggal.date}
                        </strong>

                        <span>
                          {tanggal.month}
                        </span>

                      </div>

                    )}

                  </div>


                  {/* CONTENT */}

                  <div className="activity-content">

                    <h3>
                      {activity.nama}
                    </h3>


                    <p>
                      {activity.deskripsi}
                    </p>


                    <small>
                      ◉ {activity.lokasi || '-'}
                    </small>

                  </div>

                </div>

              )

            })

          ) : (

            <p>Belum ada kegiatan yang ditampilkan.</p>

          )}

        </div>

      </div>

    </section>

  )

}


// ========================================
// ANGGOTA
// ========================================

function MembersSection() {

  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {

    async function ambilAnggota() {

      try {

        setLoading(true)

        const response = await getPublicAnggota()

        // ========================================
        // MEMBACA DATA DARI API
        // ========================================

        let data = []

        if (Array.isArray(response)) {

          data = response

        } else if (Array.isArray(response?.anggota)) {

          data = response.anggota

        } else if (Array.isArray(response?.data)) {

          data = response.data

        } else if (Array.isArray(response?.data?.anggota)) {

          data = response.data.anggota

        }

        // ========================================
        // MENAMPILKAN 6 ANGGOTA PERTAMA
        // TIDAK MENGGUNAKAN FILTER is_public
        // ========================================

        setMembers(data.slice(0, 6))

      } catch (error) {

        console.error('Gagal mengambil anggota:', error)
        setMembers([])

      } finally {

        setLoading(false)

      }

    }

    ambilAnggota()

  }, [])


  return (

    <section className="members-section">

      <div className="members-container">


        {/* JUDUL */}

        <div className="members-title">

          <div className="section-label">
            ANGGOTA
          </div>


          <h2>

            ORANG-ORANG
            <br />

            HEBAT DI BALIK
            <br />

            CERITA INI

          </h2>


          <Link
            to="/anggota"
            className="small-blue-button"
          >
            Lihat Anggota
            <span>→</span>
          </Link>

        </div>


        {/* CARD ANGGOTA */}

        <div className="members-grid">

          {loading ? (

            <p>Memuat data anggota...</p>

          ) : members.length > 0 ? (

            members.map((member, index) => (

              <div
                className="member-card"
                key={member.id || index}
              >

                <Link to={`/anggota/${member.id}`}>

                  <img
                    src={
                      member.foto_url ||
                      member.foto ||
                      '/images/default-avatar.png'
                    }
                    alt={member.nama_lengkap || member.nama || 'Anggota SATUASA'}
                    onError={(e) => {
                      e.currentTarget.src =
                        '/images/default-avatar.png'
                    }}
                  />

                </Link>


                <div className="member-info">

                  <strong>
                    {member.nama_lengkap || member.nama}
                  </strong>

                  <span>
                    {member.jabatan || member.divisi || 'Anggota'}
                  </span>

                </div>

              </div>

            ))

          ) : (

            <p>Belum ada anggota yang ditampilkan.</p>

          )}

        </div>


        {/* QUOTE */}

        <div className="members-quote">

          <span>

            “Organisasi bukan
            tentang siapa yang
            paling hebat, tapi
            tentang apa yang bisa
            kita bangun bareng.”

          </span>

        </div>

      </div>

    </section>

  )

}


// ========================================
// CTA
// ========================================

function CTASection() {

  return (

    <section className="cta-section">

      <Link
        to="/kontak"
        className="cta-text"
      >

        SIAP JADI BAGIAN DARI CERITA INI?

      </Link>

    </section>

  )

}


// ========================================
// FOOTER
// ========================================

function Footer() {

  return (

    <footer className="footer">

      <div className="footer-container">


        {/* LOGO */}

        <Link
          to="/"
          className="footer-brand"
        >

          <div className="footer-logo">
            <img
              src="/images/logo.png"
              alt="Logo SATUASA"
          />
          </div>

          <div>

            <strong>
              SATUASA
            </strong>

            <small>
              BERSAMA • BERGERAK • BERDAMPAK
            </small>

          </div>

        </Link>


        {/* FOOTER MENU */}

        <div className="footer-menu">

          <Link to="/">
            Beranda
          </Link>

          <Link to="/tentang">
            Tentang
          </Link>

          <Link to="/kegiatan">
            Kegiatan
          </Link>

          <Link to="/anggota">
            Anggota
          </Link>

          <Link to="/kontak">
            Kontak
          </Link>

        </div>


        <p>
          © 2026 SATUASA. All rights reserved.
        </p>

      </div>

    </footer>

  )

}


// ========================================
// BERANDA
// ========================================

function Beranda() {

  return (

    <>

      <Navbar />

      <main>

        <Hero />

        <Stats />

        <AboutSection />

        <LatestActivities />

        <MembersSection />

        <CTASection />

      </main>

      <Footer />

    </>

  )

}


// ========================================
// APP CONTENT / ROUTER
// ========================================

function AppContent() {

  const location = useLocation()

  const [judul, setJudul] = useState('SATUASA')

  useEffect(() => {

    const halaman = {
      '/': 'Beranda',
      '/anggota': 'Anggota',
      '/kegiatan': 'Kegiatan',
      '/tentang': 'Tentang',
      '/kontak': 'Kontak',
      '/login': 'Login Admin',
      '/admin': 'Dashboard Admin',
      '/admin/anggota': 'Kelola Anggota',
      '/admin/kegiatan': 'Kelola Kegiatan',
      '/admin/kontak': 'Kelola Kontak',
      '/admin/pengaturan': 'Pengaturan'
    }

    const namaHalaman = halaman[location.pathname] || 'SATUASA'

    setJudul(namaHalaman)

    document.title = `${namaHalaman} | SATUASA`

  }, [location.pathname])


  return (

    <Routes>


      {/* BERANDA */}

      <Route
        path="/"
        element={<Beranda />}
      />


      {/* ANGGOTA */}

      <Route
        path="/anggota"
        element={
          <>
            <Navbar />
            <Anggota />
            <Footer />
          </>
        }
      />

      <Route
        path="/anggota/:id"
        element={<ProfilAnggota />}
      />


      {/* KEGIATAN */}

      <Route
        path="/kegiatan"
        element={
          <>
            <Navbar />
            <Kegiatan />
            <Footer />
          </>
        }
      />

      <Route
        path="/kegiatan/:id"
        element={<DetailKegiatan />}
      />


      {/* TENTANG */}

      <Route
        path="/tentang"
        element={
          <>
            <Navbar />
            <Tentang />
            <Footer />
          </>
        }
      />


      {/* KONTAK */}

      <Route
        path="/kontak"
        element={
          <>
            <Navbar />
            <Kontak />
            <Footer />
          </>
        }
      />


      {/* LOGIN */}

      <Route
        path="/login"
        element={<Login />}
      />

      {/* ======================================== */}
      {/* HALAMAN ADMIN */}
      {/* ======================================== */}

      {/* DASHBOARD ADMIN */}

      <Route
        path="/admin"
        element={<Dashboard />}
      />


      {/* KELOLA ANGGOTA */}

      <Route
        path="/admin/anggota"
        element={<KelolaAnggota />}
      />


      {/* KELOLA KEGIATAN */}

      <Route
        path="/admin/kegiatan"
        element={<KelolaKegiatan />}
      />


      {/* KELOLA KONTAK */}

      <Route
        path="/admin/kontak"
        element={<KelolaKontak />}
      />


      {/* PENGATURAN */}

      <Route
        path="/admin/pengaturan"
        element={<Pengaturan />}
      />

    </Routes>

  )

}


// ========================================
// APP / ROUTER
// ========================================

function App() {

  return (

    <BrowserRouter>

      <AppContent />

    </BrowserRouter>

  )

}


export default App
