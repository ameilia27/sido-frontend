
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Anggota.css'
import { getPublicAnggota } from '../api/api'

function Anggota() {
  const navigate = useNavigate()

  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ========================================
  // AMBIL DATA ANGGOTA DARI BACKEND PUBLIK
  // ========================================

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getPublicAnggota()

        const memberData = Array.isArray(data)
          ? data
          : data.anggota || data.data || []

        setMembers(memberData)
      } catch (err) {
        setError(err.message || 'Gagal mengambil data anggota')
      } finally {
        setLoading(false)
      }
    }

    fetchMembers()
  }, [])

  // ========================================
  // FILTER PENCARIAN ANGGOTA
  // ========================================

  const filteredMembers = members.filter((member) => {
    const nama = member.nama_lengkap || member.nama || member.name || ''

    return nama.toLowerCase().includes(search.toLowerCase())
  })

  // ========================================
  // BUKA PROFIL ANGGOTA
  // ========================================

  const bukaProfil = (member) => {
    if (!member.id) {
      alert('ID anggota tidak ditemukan.')
      return
    }

    navigate(`/anggota/${member.id}`)
  }

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <main className="anggota-page">

      {/* HERO */}

      <section className="anggota-hero">

        <div className="anggota-breadcrumb">
          <span>Beranda</span>
          <b>/</b>
          <span>Anggota</span>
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

      {/* SEARCH */}

      <section className="anggota-search-section">

        <div className="anggota-search-container">

          <div className="anggota-search-box">

            <span className="search-icon">
              ⌕
            </span>

            <input
              type="text"
              placeholder="Cari nama anggota organisasi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

          <button
            className="anggota-search-button"
            onClick={() => setSearch(search.trim())}
          >
            CARI ANGGOTA
            <span>→</span>
          </button>

        </div>

      </section>

      {/* MEMBER LIST */}

      <section className="anggota-list-section">

        <div className="anggota-list-container">

          {/* LOADING */}

          {loading && (
            <p className="anggota-message">
              Memuat data anggota...
            </p>
          )}

          {/* ERROR */}

          {!loading && error && (
            <p className="anggota-message">
              {error}
            </p>
          )}

          {/* DATA ANGGOTA */}

          {!loading && !error && (

            <div className="anggota-grid">

              {filteredMembers.map((member, index) => {

                const nama =
                  member.nama_lengkap ||
                  member.nama ||
                  member.name ||
                  'Nama Anggota'

                const foto =
                  member.foto_url ||
                  member.foto ||
                  member.image ||
                  `/images/anggota${(index % 6) + 1}.jpg`

                const jabatan =
                  member.jabatan ||
                  member.role ||
                  'Anggota'

                const divisi =
                  member.divisi ||
                  member.division ||
                  'Divisi Umum'

                const angkatan =
                  member.angkatan ||
                  member.year ||
                  ''

                const status =
                  member.status ||
                  'Aktif'

                return (

                  <div
                    className="anggota-card"
                    key={member.id || index}
                  >

                    {/* FOTO */}

                    <div className="anggota-card-image">

                      <img
                        src={foto}
                        alt={nama}
                      />

                    </div>

                    {/* DETAIL */}

                    <div className="anggota-card-content">

                      <h3>
                        {nama}
                      </h3>

                      <p className="anggota-role">
                        {jabatan}
                      </p>

                      <div className="anggota-detail">

                        <span>
                          ♧
                        </span>

                        <p>
                          {divisi}
                        </p>

                      </div>

                      <div className="anggota-detail">

                        <span>
                          ▣
                        </span>

                        <p>
                          {angkatan}
                        </p>

                      </div>

                      <div
                        className={
                          status === 'Aktif'
                            ? 'anggota-status aktif'
                            : 'anggota-status nonaktif'
                        }
                      >

                        <span>●</span>

                        {status}

                      </div>

                      {/* TOMBOL LIHAT PROFIL */}

                      <button
                        className="anggota-profile-button"
                        onClick={() => bukaProfil(member)}
                      >

                        Lihat Profil

                        <span>
                          →
                        </span>

                      </button>

                    </div>

                  </div>

                )

              })}

            </div>

          )}

          {/* DATA KOSONG */}

          {!loading && !error && filteredMembers.length === 0 && (

            <p className="anggota-message">
              {search
                ? 'Anggota yang kamu cari tidak ditemukan.'
                : 'Belum ada data anggota.'}
            </p>

          )}

        </div>

      </section>

      {/* BOTTOM DECORATION */}

      <section className="anggota-bottom-image">

        <img
          src="/images/anggota-bottom.jpg"
          alt=""
        />

      </section>

    </main>
  )
}

export default Anggota
