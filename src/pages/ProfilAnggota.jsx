
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import './Anggota.css'
import './ProfilAnggota.css'
import { getAnggotaById } from '../api/api'

function ProfilAnggota() {
  const { id } = useParams()

  const [anggota, setAnggota] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ========================================
  // AMBIL DATA PROFIL ANGGOTA
  // ========================================

  useEffect(() => {
    const fetchProfil = async () => {
      try {
        setLoading(true)
        setError('')
        setAnggota(null)

        const data = await getAnggotaById(id)

        // Menyesuaikan bentuk response backend
        const memberData = Array.isArray(data)
          ? data[0]
          : data.anggota || data.data || data

        if (!memberData || !memberData.id) {
          throw new Error('Profil anggota tidak ditemukan.')
        }

        setAnggota(memberData)
      } catch (err) {
        console.error('Gagal mengambil profil anggota:', err)

        setError(
          err.message || 'Gagal mengambil profil anggota.'
        )
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchProfil()
    } else {
      setError('ID anggota tidak ditemukan.')
      setLoading(false)
    }
  }, [id])

  // ========================================
  // DATA PROFIL
  // ========================================

  const nama =
    anggota?.nama_lengkap ||
    anggota?.nama ||
    anggota?.name ||
    'Nama Anggota'

  const foto =
    anggota?.foto_url ||
    anggota?.foto ||
    anggota?.image ||
    '/images/anggota1.jpg'

  const jabatan =
    anggota?.jabatan ||
    anggota?.role ||
    'Anggota'

  const divisi =
    anggota?.divisi ||
    anggota?.division ||
    'Umum'

  const angkatan =
    anggota?.angkatan ||
    anggota?.year ||
    '-'

  const status =
    anggota?.status ||
    'Aktif'

  const deskripsi =
    anggota?.deskripsi ||
    'Belum ada deskripsi anggota.'

  const sosialPublik =
    anggota?.sosial_publik ||
    ''

  // ========================================
  // LINK SOSIAL MEDIA
  // ========================================

  const linkSosial = sosialPublik
    ? sosialPublik.startsWith('http')
      ? sosialPublik
      : `https://${sosialPublik}`
    : ''

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <main className="profil-anggota-page">

      {/* ==================================
          HERO
      ================================== */}

      <section className="anggota-hero">

        <div className="anggota-breadcrumb">

          <Link to="/">
            Beranda
          </Link>

          <b>/</b>

          <Link to="/anggota">
            Anggota
          </Link>

          <b>/</b>

          <span>
            Profil Anggota
          </span>

        </div>

        <div className="anggota-hero-container">

          <div className="anggota-hero-content">

            <h1>
              TEMUKAN ORANG-ORANG
              <br />

              <span>
                DI BALIK GERAKAN.
              </span>
            </h1>

            <p>
              Kenali anggota yang menjadi bagian dari perjalanan
              organisasi kami.
            </p>

          </div>

          <div className="anggota-hero-image">

            <img
              src="/images/bgawal.jpg"
              alt="Anggota organisasi SATUASA"
            />

          </div>

        </div>

      </section>

      {/* ==================================
          DETAIL PROFIL
      ================================== */}

      <section className="profil-anggota-content">

        <div className="profil-anggota-container">

          {/* TOMBOL KEMBALI */}

          <Link
            to="/anggota"
            className="profil-kembali"
          >

            <span>
              ←
            </span>

            Kembali ke Anggota

          </Link>

          {/* ==================================
              LOADING
          ================================== */}

          {loading && (

            <div className="profil-anggota-message">

              Memuat profil anggota...

            </div>

          )}

          {/* ==================================
              ERROR
          ================================== */}

          {!loading && error && (

            <div className="profil-anggota-message">

              <h3>
                Profil tidak dapat ditampilkan
              </h3>

              <p>
                {error}
              </p>

              <Link to="/anggota">
                Kembali ke halaman anggota
              </Link>

            </div>

          )}

          {/* ==================================
              PROFIL ANGGOTA
          ================================== */}

          {!loading && !error && anggota && (

            <div className="profil-anggota-card">

              {/* FOTO ANGGOTA */}

              <div className="profil-anggota-photo">

                <img
                  src={foto}
                  alt={nama}
                  onError={(e) => {
                    e.currentTarget.src = '/images/anggota1.jpg'
                  }}
                />

              </div>

              {/* DETAIL ANGGOTA */}

              <div className="profil-anggota-detail">

                {/* HEADER PROFIL */}

                <div className="profil-anggota-heading">

                  <div>

                    <span className="profil-anggota-label">
                      PROFIL ANGGOTA
                    </span>

                    <h2>
                      {nama}
                    </h2>

                    <p className="profil-anggota-jabatan">
                      {jabatan} · {divisi}
                    </p>

                  </div>

                  {/* STATUS */}

                  <span
                    className={
                      String(status).toLowerCase() === 'aktif'
                        ? 'profil-anggota-badge aktif'
                        : 'profil-anggota-badge nonaktif'
                    }
                  >

                    <span>
                      ●
                    </span>

                    {status}

                  </span>

                </div>

                {/* ==================================
                    INFORMASI KEANGGOTAAN
                ================================== */}

                <div className="profil-anggota-information">

                  <h3>
                    Informasi Keanggotaan
                  </h3>

                  <div className="profil-anggota-information-grid">

                    {/* DIVISI */}

                    <div className="profil-anggota-info">

                      <div className="profil-anggota-icon">
                        ♧
                      </div>

                      <div>

                        <span>
                          Divisi
                        </span>

                        <strong>
                          {divisi}
                        </strong>

                      </div>

                    </div>

                    {/* ANGKATAN */}

                    <div className="profil-anggota-info">

                      <div className="profil-anggota-icon">
                        ▣
                      </div>

                      <div>

                        <span>
                          Angkatan
                        </span>

                        <strong>
                          {angkatan}
                        </strong>

                      </div>

                    </div>

                    {/* JABATAN */}

                    <div className="profil-anggota-info">

                      <div className="profil-anggota-icon">
                        ♙
                      </div>

                      <div>

                        <span>
                          Jabatan
                        </span>

                        <strong>
                          {jabatan}
                        </strong>

                      </div>

                    </div>

                    {/* STATUS */}

                    <div className="profil-anggota-info">

                      <div className="profil-anggota-icon">
                        ⊙
                      </div>

                      <div>

                        <span>
                          Status Keanggotaan
                        </span>

                        <strong>
                          {status}
                        </strong>

                      </div>

                    </div>

                  </div>

                </div>

                {/* ==================================
                    DESKRIPSI ANGGOTA
                ================================== */}

                <div className="profil-anggota-deskripsi">

                  <h3>
                    Tentang Anggota
                  </h3>

                  <p>
                    {deskripsi}
                  </p>

                </div>

                {/* ==================================
                    SOSIAL MEDIA
                ================================== */}

                {sosialPublik && (

                  <div className="profil-anggota-social">

                    <h3>
                      Sosial Media
                    </h3>

                    <a
                      href={linkSosial}
                      target="_blank"
                      rel="noopener noreferrer"
                    >

                      Lihat Media Sosial

                      <span>
                        →
                      </span>

                    </a>

                  </div>

                )}

              </div>

            </div>

          )}

        </div>

      </section>

      {/* ==================================
          BOTTOM IMAGE
      ================================== */}

      <section className="anggota-bottom-image">

        <img
          src="/images/anggota-bottom.jpg"
          alt=""
        />

      </section>

    </main>
  )
}

export default ProfilAnggota
