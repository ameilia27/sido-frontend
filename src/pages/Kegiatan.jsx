
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getKegiatan } from '../api/api'
import './KegiatanList.css'

function Kegiatan() {
  const [kegiatan, setKegiatan] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [keyword, setKeyword] = useState('')
  const [filterStatus, setFilterStatus] = useState('Semua')
  const [halaman, setHalaman] = useState(1)

  const jumlahPerHalaman = 6

  useEffect(() => {
    async function loadKegiatan() {
      try {
        setLoading(true)
        setError('')

        const data = await getKegiatan()
        const dataArray = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : []

        const hasil = dataArray.map((item) => ({
          ...item,
          id: item.id,
          title: item.nama || item.title || item.judul || 'Kegiatan SATUASA',
          description: item.deskripsi || item.description || '',
          date: item.tanggal || item.date || '',
          location: item.lokasi || item.location || 'Lokasi belum ditentukan',
          status: item.status || 'Mendatang',
          category: item.kategori || item.category || 'Organisasi',
          image: item.foto || item.foto_url || item.image || '/images/kegiatan1.jpg'
        }))

        setKegiatan(hasil)
      } catch (err) {
        console.error('Gagal mengambil kegiatan:', err)
        setError('Data kegiatan belum dapat dimuat. Silakan coba lagi.')
      } finally {
        setLoading(false)
      }
    }

    loadKegiatan()
  }, [])

  function formatTanggal(tanggal) {
    if (!tanggal) return 'Tanggal belum ditentukan'

    const date = new Date(`${String(tanggal).slice(0, 10)}T00:00:00`)

    if (Number.isNaN(date.getTime())) {
      return tanggal
    }

    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  function normalisasiStatus(status) {
    const value = String(status || '').toLowerCase()

    if (value.includes('selesai')) return 'Selesai'
    if (value.includes('berlangsung')) return 'Berlangsung'

    return 'Mendatang'
  }

  const kegiatanFilter = kegiatan.filter((item) => {
    const status = normalisasiStatus(item.status)

    const cocokStatus =
      filterStatus === 'Semua' || status === filterStatus

    const text = (
      item.title +
      ' ' +
      item.description +
      ' ' +
      item.location +
      ' ' +
      item.category
    ).toLowerCase()

    const cocokKeyword = text.includes(keyword.toLowerCase())

    return cocokStatus && cocokKeyword
  })

  const totalHalaman = Math.ceil(
    kegiatanFilter.length / jumlahPerHalaman
  )

  const kegiatanTampil = kegiatanFilter.slice(
    (halaman - 1) * jumlahPerHalaman,
    halaman * jumlahPerHalaman
  )

  function ubahFilter(status) {
    setFilterStatus(status)
    setHalaman(1)
  }

  function ubahKeyword(value) {
    setKeyword(value)
    setHalaman(1)
  }

  return (
    <main className="kegiatan-list-page">

      {/* ================= HERO ================= */}
      <section className="kegiatan-list-hero">
        <div className="kegiatan-list-hero-content">

          <div className="kegiatan-list-breadcrumb">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <span>Kegiatan</span>
          </div>

          <h1>
            AKSI NYATA.
            <br />
            <span>CERITA BERMAKNA.</span>
          </h1>

          <p>
            Jelajahi berbagai kegiatan, kolaborasi, dan kontribusi
            yang telah kami lakukan.
          </p>

        </div>

        <div className="kegiatan-list-hero-image">
          <img
            src="/images/kegiatan1.jpg"
            alt="Kegiatan organisasi SATUASA"
            onError={(e) => {
              e.currentTarget.src = '/images/bgawal.jpg'
            }}
          />
        </div>
      </section>


      {/* ================= DAFTAR KEGIATAN ================= */}
      <section
        className="kegiatan-list-section"
        id="daftar-kegiatan"
      >
        <div className="kegiatan-list-container">

          {/* SEARCH DAN FILTER */}
          <div className="kegiatan-list-tools">

            <div className="kegiatan-list-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Cari nama kegiatan..."
                value={keyword}
                onChange={(e) => ubahKeyword(e.target.value)}
              />

              {keyword && (
                <button
                  type="button"
                  onClick={() => ubahKeyword('')}
                  aria-label="Hapus pencarian"
                >
                  ×
                </button>
              )}
            </div>

            <div className="kegiatan-list-filters">
              {[
                { label: 'Semua Kegiatan', value: 'Semua', icon: '▦' },
                { label: 'Mendatang', value: 'Mendatang', icon: '▦' },
                { label: 'Berlangsung', value: 'Berlangsung', icon: '▷' },
                { label: 'Selesai', value: 'Selesai', icon: '✓' }
              ].map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className={
                    filterStatus === filter.value ? 'active' : ''
                  }
                  onClick={() => ubahFilter(filter.value)}
                >
                  <span>{filter.icon}</span>
                  {filter.label}
                </button>
              ))}
            </div>

          </div>


          {/* JUDUL DAFTAR */}
          <div className="kegiatan-list-heading">
            <h2>
              DAFTAR <span>KEGIATAN</span>
            </h2>

            <div className="kegiatan-list-total">
              <span className="kegiatan-list-total-line" />
              Menampilkan {kegiatanTampil.length} dari {kegiatanFilter.length} kegiatan
            </div>
          </div>


          {/* LOADING */}
          {loading && (
            <div className="kegiatan-list-message">
              <div className="kegiatan-list-loader" />
              <p>Memuat kegiatan SATUASA...</p>
            </div>
          )}


          {/* ERROR */}
          {!loading && error && (
            <div className="kegiatan-list-message">
              <h3>Belum dapat menampilkan kegiatan</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Coba Lagi
              </button>
            </div>
          )}


          {/* CARD KEGIATAN */}
          {!loading && !error && kegiatanTampil.length > 0 && (
            <div className="kegiatan-list-grid">
              {kegiatanTampil.map((item) => {
                const status = normalisasiStatus(item.status)

                return (
                  <article
                    className="kegiatan-list-card"
                    key={item.id}
                  >

                    <Link
                      to={`/kegiatan/${item.id}`}
                      className="kegiatan-list-card-image"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = '/images/kegiatan1.jpg'
                        }}
                      />

                      <span
                        className={`kegiatan-list-status status-${status.toLowerCase()}`}
                      >
                        <span className="kegiatan-list-status-icon">
                          {status === 'Selesai'
                            ? '✓'
                            : status === 'Berlangsung'
                              ? '▷'
                              : '▦'}
                        </span>
                        {status}
                      </span>
                    </Link>


                    <div className="kegiatan-list-card-content">

                      <div className="kegiatan-list-card-meta">
                        <span>
                          <span className="meta-icon">▦</span>
                          {formatTanggal(item.date)}
                        </span>

                        <span>
                          <span className="meta-icon">⌖</span>
                          {item.location}
                        </span>
                      </div>

                      <h3>
                        <Link to={`/kegiatan/${item.id}`}>
                          {item.title}
                        </Link>
                      </h3>

                      <div className="kegiatan-list-card-bottom">
                        <p>{item.description}</p>

                        <Link
                          to={`/kegiatan/${item.id}`}
                          className="kegiatan-list-detail-link"
                        >
                          Lihat Detail <span>›</span>
                        </Link>
                      </div>

                    </div>
                  </article>
                )
              })}
            </div>
          )}


          {/* EMPTY */}
          {!loading && !error && kegiatanTampil.length === 0 && (
            <div className="kegiatan-list-message">
              <h3>Kegiatan tidak ditemukan</h3>
              <p>
                Coba gunakan kata pencarian lain atau ubah filter status.
              </p>

              <button
                type="button"
                onClick={() => {
                  setKeyword('')
                  setFilterStatus('Semua')
                  setHalaman(1)
                }}
              >
                Reset Pencarian
              </button>
            </div>
          )}


          {/* PAGINATION */}
          {!loading && !error && totalHalaman > 1 && (
            <div className="kegiatan-list-pagination">

              <button
                type="button"
                disabled={halaman === 1}
                onClick={() => setHalaman(halaman - 1)}
                aria-label="Halaman sebelumnya"
              >
                ‹
              </button>

              {Array.from(
                { length: totalHalaman },
                (_, index) => index + 1
              ).map((nomor) => (
                <button
                  type="button"
                  key={nomor}
                  className={halaman === nomor ? 'active' : ''}
                  onClick={() => setHalaman(nomor)}
                >
                  {nomor}
                </button>
              ))}

              <button
                type="button"
                disabled={halaman === totalHalaman}
                onClick={() => setHalaman(halaman + 1)}
                aria-label="Halaman selanjutnya"
              >
                ›
              </button>

            </div>
          )}

        </div>
      </section>


      {/* ================= CTA ================= */}
      <section className="kegiatan-list-cta">
        <div className="kegiatan-list-cta-container">
          <h2>
            SETIAP KEGIATAN
            <br />
            ADALAH LANGKAH MENUJU PERUBAHAN.
          </h2>
        </div>
      </section>

    </main>
  )
}

export default Kegiatan
