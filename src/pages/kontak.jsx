
import { useEffect, useState } from 'react'
import { getKontak } from '../api/api'
import './kontak.css'

function Kontak() {
  const [kontakData, setKontakData] = useState({
    alamat: '',
    email: '',
    whatsapp: '',
    instagram: '',
    tiktok: '',
    youtube: '',
    maps: ''
  })

  const [loadingKontak, setLoadingKontak] = useState(true)

  // ========================================
  // MENGAMBIL DATA KONTAK DARI BACKEND
  // ========================================

  useEffect(() => {
    const ambilKontak = async () => {
      try {
        const data = await getKontak()

        setKontakData({
          alamat: data.alamat || '',
          email: data.email || '',
          whatsapp: data.whatsapp || '',
          instagram: data.instagram || '',
          tiktok: data.tiktok || '',
          youtube: data.youtube || '',
          maps: data.maps || ''
        })
      } catch (error) {
        console.error('Gagal mengambil kontak publik:', error)
      } finally {
        setLoadingKontak(false)
      }
    }

    ambilKontak()
  }, [])

  // ========================================
  // LINK WHATSAPP
  // ========================================

  let nomorWhatsapp = (kontakData.whatsapp || '').replace(/\D/g, '')

  if (nomorWhatsapp.startsWith('0')) {
    nomorWhatsapp = '62' + nomorWhatsapp.slice(1)
  }

  const linkWhatsapp = nomorWhatsapp
    ? `https://wa.me/${nomorWhatsapp}`
    : ''

  // ========================================
  // GOOGLE MAPS
  // ========================================

  const alamatMaps = (kontakData.maps || '').trim()

  // Mengambil URL jika admin menyimpan kode iframe
  const mapsEmbed = alamatMaps.includes('<iframe')
    ? alamatMaps.match(/src=["']([^"']+)["']/i)?.[1] || ''
    : alamatMaps

  // Link untuk membuka Google Maps
  const linkMaps =
    mapsEmbed.startsWith('https://') ||
    mapsEmbed.startsWith('http://')
      ? mapsEmbed
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          kontakData.alamat || 'Kampus Utama Magelang'
        )}`

  // URL untuk menampilkan peta di halaman
  // Gunakan URL iframe jika admin memasukkan URL embed yang benar.
  // Jika bukan URL embed, gunakan alamat sekretariat.
  const mapsIframe =
    mapsEmbed.includes('/maps/embed') ||
    mapsEmbed.includes('output=embed')
      ? mapsEmbed
      : `https://maps.google.com/maps?q=${encodeURIComponent(
          kontakData.alamat || 'Kampus Utama Magelang'
        )}&output=embed`

  // ========================================
  // MENGAMBIL USERNAME MEDIA SOSIAL
  // ========================================

  const ambilUsername = (url, fallback) => {
    if (!url) return fallback

    const bagian = url.split('/').filter(Boolean)
    return bagian[bagian.length - 1] || fallback
  }

  // ========================================
  // DATA KARTU KONTAK
  // ========================================

  const kontakItems = [
    {
      icon: '⌖',
      title: 'Alamat Sekretariat',
      text: kontakData.alamat || 'Alamat belum tersedia',
      link: linkMaps,
      type: 'alamat'
    },
    {
      icon: '✉',
      title: 'Email Resmi',
      text: kontakData.email || 'Email belum tersedia',
      link: kontakData.email
        ? `mailto:${kontakData.email}`
        : ''
    },
    {
      icon: '♧',
      title: 'Nomor Kontak',
      text: kontakData.whatsapp || 'Nomor kontak belum tersedia',
      link: linkWhatsapp
    },
    {
      icon: '◎',
      title: 'Instagram',
      text: ambilUsername(
        kontakData.instagram,
        'Instagram belum tersedia'
      ),
      link: kontakData.instagram
    },
    {
      icon: '♪',
      title: 'TikTok',
      text: ambilUsername(
        kontakData.tiktok,
        'TikTok belum tersedia'
      ),
      link: kontakData.tiktok
    },
    {
      icon: '▷',
      title: 'YouTube',
      text: ambilUsername(
        kontakData.youtube,
        'YouTube belum tersedia'
      ),
      link: kontakData.youtube
    }
  ]

  return (
    <main className="kontak-page">

      {/* ========================================
          HERO
      ======================================== */}

      <section className="kontak-hero">

        <div className="kontak-hero-left">

          <div className="kontak-breadcrumb">
            <span>Beranda</span>
            <b>/</b>
            <span>Kontak</span>
          </div>

          <div className="kontak-hero-text">

            <h1>PUNYA IDE?</h1>

            <h2>MARI BERKOLABORASI.</h2>

            <p>
              Setiap kolaborasi besar dimulai dari sebuah percakapan.
            </p>

          </div>

        </div>

        <div className="kontak-hero-image">

          <img
            src="/images/profil.jpg"
            alt="Kegiatan organisasi SATUASA"
          />

        </div>

      </section>

      {/* ========================================
          INFORMASI KONTAK
      ======================================== */}

      <section className="kontak-main">

        <div className="kontak-main-container">

          <div className="kontak-section-heading">

            <h2>
              INFORMASI <span>KONTAK</span>
            </h2>

            <p>
              Hubungi kami melalui berbagai kanal resmi berikut.
            </p>

          </div>

          {loadingKontak && (
            <p className="kontak-loading">
              Memuat informasi kontak...
            </p>
          )}

          <div className="kontak-card-grid">

            {kontakItems.map((item, index) => {

              const isiKartu = (
                <>
                  <div className="kontak-info-icon">
                    {item.icon}
                  </div>

                  <div className="kontak-info-content">

                    <h3>{item.title}</h3>

                    <p>{item.text}</p>

                  </div>

                  <span className="kontak-card-arrow">
                    ›
                  </span>
                </>
              )

              return item.link ? (
                <a
                  className={`kontak-info-card ${item.type || ''}`}
                  key={index}
                  href={item.link}
                  target={
                    item.link.startsWith('mailto:')
                      ? undefined
                      : '_blank'
                  }
                  rel="noreferrer"
                >
                  {isiKartu}
                </a>
              ) : (
                <div
                  className={`kontak-info-card ${item.type || ''}`}
                  key={index}
                >
                  {isiKartu}
                </div>
              )
            })}

          </div>

        </div>

      </section>

      {/* ========================================
          LOKASI SEKRETARIAT
      ======================================== */}

      <section className="lokasi-section">

        <div className="lokasi-container">

          <div className="lokasi-content">

            <div className="lokasi-heading">

              <h2>
                LOKASI
                <br />
                <span>SEKRETARIAT</span>
              </h2>

              <p>
                Ruang berkumpul dan bertukar gagasan bersama komunitas
                Satuasa.
              </p>

            </div>

            {/* KARTU ALAMAT MENUJU GOOGLE MAPS */}

            <a
              href={linkMaps}
              target="_blank"
              rel="noreferrer"
              className="lokasi-card"
            >

              <div className="lokasi-icon">
                ⌖
              </div>

              <div className="lokasi-info">

                <strong>
                  Basecamp Utama
                </strong>

                <span>
                  {kontakData.alamat || 'Alamat belum tersedia'}
                </span>

              </div>

              <span className="lokasi-arrow">
                ›
              </span>

            </a>

          </div>

          {/* PETA GOOGLE MAPS LANGSUNG */}

          <div className="lokasi-map">

            <iframe
              src={mapsIframe}
              title="Peta Lokasi Sekretariat SATUASA"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />

            {/* TOMBOL MEMBUKA GOOGLE MAPS */}

            <a
              href={linkMaps}
              target="_blank"
              rel="noreferrer"
              className="lokasi-map-overlay"
            >
              📍 Buka di Google Maps ↗
            </a>

          </div>

        </div>

      </section>

      {/* ========================================
          CTA
      ======================================== */}

      <section className="kontak-cta">

        <div className="kontak-cta-container">

          <div className="kontak-cta-title">

            SATU PESAN BISA

            <br />

            MEMULAI <span>PERUBAHAN.</span>

          </div>

          <div className="kontak-cta-right">

            <p>
              Kami selalu terbuka untuk ide, kolaborasi, dan semangat
              baru. Mari bergerak bersama untuk Indonesia.
            </p>

            <a
              href={linkWhatsapp || '#'}
              className="kontak-cta-button"
              target={linkWhatsapp ? '_blank' : undefined}
              rel="noreferrer"
            >

              Hubungi Kami Sekarang

              <span>→</span>

            </a>

          </div>

        </div>

      </section>

    </main>
  )
}

export default Kontak
