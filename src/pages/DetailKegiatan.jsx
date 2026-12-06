
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getKegiatan } from '../api/api'
import './Kegiatan.css'

function DetailKegiatan() {
  const { id } = useParams()

  const [kegiatan, setKegiatan] = useState(null)
  const [kegiatanLainnya, setKegiatanLainnya] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDetail() {
      try {
        setLoading(true)
        setError('')

        const data = await getKegiatan()
        const dataArray = Array.isArray(data) ? data : []

        const current = dataArray.find(
          item => String(item.id) === String(id)
        )

        if (!current) {
          setKegiatan(null)
          setError('Kegiatan yang kamu cari tidak ditemukan.')
          return
        }

        const formatItem = (item) => ({
          ...item,
          title: item.nama || item.title || item.judul || 'Kegiatan SATUASA',
          description: item.deskripsi || item.description || '',
          date: item.tanggal || item.date || '',
          location: item.lokasi || item.location || 'Lokasi belum ditentukan',
          status: item.status || 'Mendatang',
          image: item.foto || item.foto_url || item.image || '/images/kegiatan1.jpg',
          category: item.kategori || item.category || 'Organisasi'
        })

        setKegiatan(formatItem(current))

        setKegiatanLainnya(
          dataArray
            .filter(item => String(item.id) !== String(id))
            .slice(0, 3)
            .map(formatItem)
        )
      } catch (err) {
        console.error('Gagal mengambil detail kegiatan:', err)
        setError('Detail kegiatan belum dapat dimuat.')
      } finally {
        setLoading(false)
      }
    }

    loadDetail()
  }, [id])

  function formatTanggal(tanggal) {
    if (!tanggal) return 'Tanggal belum ditentukan'

    const date = new Date(tanggal)

    if (Number.isNaN(date.getTime())) {
      return tanggal
    }

    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <main className="kegiatan-page">
        <div className="kegiatan-detail-container">
          <p>Memuat detail kegiatan...</p>
        </div>
      </main>
    )
  }

  if (error || !kegiatan) {
    return (
      <main className="kegiatan-page">
        <div className="kegiatan-detail-container">
          <h1>Kegiatan tidak ditemukan</h1>
          <p>{error}</p>
          <Link to="/kegiatan">← Kembali ke Kegiatan</Link>
        </div>
      </main>
    )
  }

  const statusSelesai =
    String(kegiatan.status).toLowerCase().includes('selesai')

  const statusBerlangsung =
    String(kegiatan.status).toLowerCase().includes('berlangsung')

  return (
    <main className="kegiatan-page">

      {/* HERO DETAIL */}
      <section className="kegiatan-detail-hero">
        <div className="kegiatan-detail-container">

          <div className="kegiatan-breadcrumb">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <Link to="/kegiatan">Kegiatan</Link>
            <span>/</span>
            <strong>{kegiatan.title}</strong>

            <Link to="/kegiatan" className="back-kegiatan">
              ← &nbsp; Kembali ke Kegiatan
            </Link>
          </div>

          <div className="kegiatan-title-area">
            <div className="kegiatan-label-row">
              <span className="kegiatan-label">
                DOKUMENTASI KEGIATAN
              </span>

              <span className="status-badge">
                ◉ &nbsp; {kegiatan.status}
              </span>
            </div>

            <h1>{kegiatan.title}</h1>
            <p>{kegiatan.description}</p>
          </div>

          <div className="kegiatan-main-image">
            <img
              src={kegiatan.image}
              alt={kegiatan.title}
              onError={(e) => {
                e.currentTarget.src = '/images/kegiatan1.jpg'
              }}
            />
          </div>

          <div className="kegiatan-image-info">
            <span>Dokumentasi {kegiatan.title}</span>

            <span>
              {formatTanggal(kegiatan.date)}
              &nbsp; • &nbsp;
              {kegiatan.location}
            </span>
          </div>

        </div>
      </section>

      {/* INFORMASI DETAIL */}
      <section className="tentang-kegiatan-section">
        <div className="tentang-kegiatan-container">

          <div className="tentang-kegiatan-content">
            <h2>Tentang kegiatan</h2>

            <p>
              {kegiatan.description ||
                'Kegiatan SATUASA menjadi ruang untuk belajar, berkolaborasi, dan menciptakan dampak positif.'}
            </p>

            <p>
              Melalui kegiatan ini, SATUASA berkomitmen untuk
              mengembangkan potensi mahasiswa, memperkuat kebersamaan,
              dan memberikan manfaat bagi lingkungan sekitar.
            </p>

            <h2 className="materi-title">
              Informasi kegiatan
            </h2>

            <div className="materi-list">
              <div className="materi-item">
                <div className="materi-icon">◉</div>
                <div>
                  <h3>{kegiatan.category}</h3>
                  <p>
                    Kegiatan ini merupakan bagian dari program
                    dan aktivitas organisasi SATUASA.
                  </p>
                </div>
              </div>

              <div className="materi-item">
                <div className="materi-icon">▱</div>
                <div>
                  <h3>Kolaborasi dan kebersamaan</h3>
                  <p>
                    Mendorong mahasiswa untuk berpartisipasi,
                    bekerja sama, dan saling mendukung.
                  </p>
                </div>
              </div>

              <div className="materi-item">
                <div className="materi-icon">⚐</div>
                <div>
                  <h3>Dampak positif</h3>
                  <p>
                    Menjadikan kegiatan sebagai langkah nyata
                    untuk memberikan manfaat bagi lingkungan.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SIDEBAR */}
          <aside className="kegiatan-sidebar">

            <div className="informasi-card">
              <h3>Informasi kegiatan</h3>

              <div className="informasi-item">
                <span className="informasi-icon">▣</span>
                <div>
                  <small>Tanggal kegiatan</small>
                  <strong>{formatTanggal(kegiatan.date)}</strong>
                </div>
              </div>

              <div className="informasi-item">
                <span className="informasi-icon">⌖</span>
                <div>
                  <small>Lokasi</small>
                  <strong>{kegiatan.location}</strong>
                </div>
              </div>

              <div className="informasi-item">
                <span className="informasi-icon">▤</span>
                <div>
                  <small>Kategori</small>
                  <strong>{kegiatan.category}</strong>
                </div>
              </div>

              <div className="informasi-status">
                <span>Status kegiatan</span>

                <span className="status-badge">
                  ◉ &nbsp; {kegiatan.status}
                </span>
              </div>
            </div>

            <div className="selesai-card">
              <h3>
                ▤ &nbsp;
                {statusSelesai
                  ? 'Kegiatan telah selesai'
                  : statusBerlangsung
                    ? 'Kegiatan sedang berlangsung'
                    : 'Kegiatan mendatang'}
              </h3>

              <p>
                {statusSelesai
                  ? 'Halaman ini merupakan dokumentasi kegiatan SATUASA.'
                  : 'Ikuti informasi kegiatan dan perkembangan program SATUASA.'}
              </p>

              <Link to="/kegiatan">
                Jelajahi kegiatan lainnya &nbsp; →
              </Link>
            </div>

          </aside>
        </div>
      </section>

      {/* KEGIATAN LAINNYA */}
      {kegiatanLainnya.length > 0 && (
        <section className="kegiatan-lainnya-section">
          <div className="kegiatan-lainnya-container">

            <div className="kegiatan-lainnya-header">
              <div>
                <h2>
                  KEGIATAN <span>LAINNYA</span>
                </h2>

                <p>
                  Cerita lain tentang belajar, berkolaborasi,
                  dan berbagi bersama SATUASA.
                </p>
              </div>

              <Link to="/kegiatan">
                Lihat Semua Kegiatan &nbsp; →
              </Link>
            </div>

            <div className="kegiatan-lainnya-grid">
              {kegiatanLainnya.map(item => (
                <div
                  className="kegiatan-lainnya-card"
                  key={item.id}
                >
                  <Link
                    to={`/kegiatan/${item.id}`}
                    className="lainnya-image"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.src = '/images/kegiatan1.jpg'
                      }}
                    />

                    <span className="lainnya-status">
                      ◉ &nbsp; {item.status}
                    </span>
                  </Link>

                  <div className="lainnya-content">
                    <div className="lainnya-meta">
                      <span>▣ {formatTanggal(item.date)}</span>
                      <span>⌖ {item.location}</span>
                    </div>

                    <h3>{item.title}</h3>
                    <p>{item.description}</p>

                    <Link to={`/kegiatan/${item.id}`}>
                      Lihat Detail &nbsp; →
                    </Link>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>
      )}

      {/* CTA */}
      <section className="kegiatan-cta">
        <div className="kegiatan-cta-container">
          <h2>
            SETIAP KEGIATAN
            <br />
            ADALAH LANGKAH MENUJU
            <span> PERUBAHAN.</span>
          </h2>

          <div className="kegiatan-cta-right">
            <p>
              Ikuti terus kegiatan kami dan jadi bagian dari
              perjalanan untuk menciptakan dampak yang lebih besar.
            </p>

            <Link to="/kegiatan">
              Lihat Kegiatan Lainnya &nbsp; →
            </Link>
          </div>
        </div>
      </section>

    </main>
  )
}

export default DetailKegiatan
