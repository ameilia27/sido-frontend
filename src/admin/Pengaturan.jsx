
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { updateAccount } from '../api/api'
import { catatAktivitas } from '../utils/aktivitas'
import './Pengaturan.css'

function Pengaturan() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [profil, setProfil] = useState({
    nama: 'Andi Pratama',
    username: 'andipratama',
    email: 'andi.pratama@satuasa.or.id',
    role: 'Admin'
  })

  const [fotoProfil, setFotoProfil] = useState(
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300'
  )

  const [password, setPassword] = useState({
    lama: '',
    baru: '',
    konfirmasi: ''
  })

  const [lihatPassword, setLihatPassword] = useState({
    lama: false,
    baru: false,
    konfirmasi: false
  })

  const [pesan, setPesan] = useState('')
  const [tipePesan, setTipePesan] = useState('')
  const [menyimpanPassword, setMenyimpanPassword] = useState(false)

  // ========================================
  // INPUT PASSWORD
  // ========================================

  const ubahPassword = (e) => {
    const { name, value } = e.target

    setPassword((sebelumnya) => ({
      ...sebelumnya,
      [name]: value
    }))

    setPesan('')
    setTipePesan('')
  }

  // ========================================
  // TAMPILKAN / SEMBUNYIKAN PASSWORD
  // ========================================

  const togglePassword = (field) => {
    setLihatPassword((sebelumnya) => ({
      ...sebelumnya,
      [field]: !sebelumnya[field]
    }))
  }

  // ========================================
  // SIMPAN PASSWORD KE BACKEND
  // ========================================

  const simpanPassword = async (e) => {
    e.preventDefault()

    setPesan('')
    setTipePesan('')

    if (
      !password.lama ||
      !password.baru ||
      !password.konfirmasi
    ) {
      setPesan('Semua kolom password wajib diisi.')
      setTipePesan('error')
      return
    }

    if (password.baru.length < 8) {
      setPesan('Password baru minimal 8 karakter.')
      setTipePesan('error')
      return
    }

    if (password.baru !== password.konfirmasi) {
      setPesan('Konfirmasi password baru tidak cocok.')
      setTipePesan('error')
      return
    }

    if (password.lama === password.baru) {
      setPesan('Password baru harus berbeda dari password lama.')
      setTipePesan('error')
      return
    }

    try {
      setMenyimpanPassword(true)
      setPesan('Memperbarui password...')
      setTipePesan('loading')

      // Mengirim data sesuai nama properti backend
      const response = await updateAccount({
        nama: profil.nama,
        username: profil.username,
        email: profil.email,
        password: password.baru
      })

      // MENCATAT AKTIVITAS DASHBOARD
      catatAktivitas({
        icon: 'edit',
        title: 'Memperbarui password admin',
        description: 'Password akun admin berhasil diperbarui.',
        data: profil.username
      })

      setPesan(
        response.message || 'Password berhasil diperbarui.'
      )
      setTipePesan('success')

      setPassword({
        lama: '',
        baru: '',
        konfirmasi: ''
      })

    } catch (error) {
      console.error('Gagal mengubah password:', error)

      setPesan(
        error.message || 'Gagal memperbarui password.'
      )
      setTipePesan('error')

    } finally {
      setMenyimpanPassword(false)
    }
  }

  // ========================================
  // PILIH FOTO PROFIL
  // ========================================

  const pilihFoto = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Silakan pilih file gambar.')
      e.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setFotoProfil(reader.result)
    }

    reader.readAsDataURL(file)
  }

  // ========================================
  // KELUAR SISTEM
  // ========================================

  const keluarSistem = () => {
    const yakin = window.confirm(
      'Apakah kamu yakin ingin keluar dari akun admin?'
    )

    if (yakin) {
      localStorage.removeItem('token')
      localStorage.removeItem('admin')
      navigate('/login')
    }
  }

  return (
    <div className="pengaturan-layout">

      {/* SIDEBAR */}
      <aside className="pengaturan-sidebar">
        <div className="pengaturan-brand">
          <div className="pengaturan-logo">
            <img
              src="/images/logo.png"
              alt="Logo SATUASA"
          />
          </div>

          <div className="pengaturan-brand-text">
            <h2>SATUASA</h2>
            <span>BERSAMA • BERGERAK • BERDAMPAK</span>
          </div>
        </div>

        <nav className="pengaturan-menu">
          <Link to="/admin" className="pengaturan-menu-link">
            <span className="pengaturan-menu-icon">⌂</span>
            <span>Dashboard</span>
          </Link>

          <Link
            to="/admin/anggota"
            className="pengaturan-menu-link"
          >
            <span className="pengaturan-menu-icon">♧</span>
            <span>Kelola Anggota</span>
          </Link>

          <Link
            to="/admin/kegiatan"
            className="pengaturan-menu-link"
          >
            <span className="pengaturan-menu-icon">▣</span>
            <span>Kelola Kegiatan</span>
          </Link>

          <Link
            to="/admin/kontak"
            className="pengaturan-menu-link"
          >
            <span className="pengaturan-menu-icon">♙</span>
            <span>Kelola Kontak</span>
          </Link>

          <Link
            to="/admin/pengaturan"
            className="pengaturan-menu-link active"
          >
            <span className="pengaturan-menu-icon">⚙</span>
            <span>Pengaturan</span>
          </Link>
        </nav>
      </aside>

      {/* AREA UTAMA */}
      <div className="pengaturan-main">

        {/* TOPBAR */}
        <header className="pengaturan-topbar">
          <div className="pengaturan-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Cari menu atau data..."
            />
          </div>

          <div className="pengaturan-admin-area">
            <button
              type="button"
              className="pengaturan-notification"
              aria-label="Notifikasi"
            >
              ♧
              <i></i>
            </button>

            <img
              src={fotoProfil}
              alt="Foto Admin"
              className="pengaturan-top-avatar"
            />

            <div className="pengaturan-admin-name">
              <strong>{profil.nama}</strong>
              <span>{profil.role}</span>
            </div>

            <button
              type="button"
              className="pengaturan-dropdown"
              aria-label="Menu profil"
            >
              ﹀
            </button>
          </div>
        </header>

        {/* KONTEN */}
        <main className="pengaturan-content">

          {/* HEADER HALAMAN */}
          <section className="pengaturan-heading">
            <div className="pengaturan-heading-text">
              <div className="pengaturan-breadcrumb">
                Dashboard <span>/</span> Pengaturan
              </div>

              <h1>Pengaturan</h1>

              <p>
                Kelola informasi akun dan keamanan akses admin.
              </p>
            </div>

            <div className="pengaturan-banner">
              <img
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200"
                alt="Kegiatan organisasi SATUASA"
              />
            </div>
          </section>

          {/* GRID PENGATURAN */}
          <section className="pengaturan-grid">

            {/* INFORMASI AKUN */}
            <div className="pengaturan-card akun-card">
              <h3 className="pengaturan-section-title">
                Informasi Akun
              </h3>

              {/* PROFIL ADMIN */}
              <div className="pengaturan-profile">
                <div className="pengaturan-avatar-wrapper">
                  <img
                    src={fotoProfil}
                    alt="Foto profil admin"
                    className="pengaturan-profile-avatar"
                  />

                  <button
                    type="button"
                    className="pengaturan-camera-button"
                    title="Ganti foto profil"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    ▣
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={pilihFoto}
                  />
                </div>

                <div className="pengaturan-profile-info">
                  <h2>{profil.nama}</h2>

                  <span className="pengaturan-role-badge">
                    {profil.role}
                  </span>

                  <p>Kelola informasi dasar akun admin.</p>
                </div>
              </div>

              {/* DATA AKUN */}
              <div className="pengaturan-account-fields">

                <div className="pengaturan-account-row">
                  <span className="akun-field-icon">♙</span>
                  <label>Nama Lengkap</label>

                  <input
                    type="text"
                    value={profil.nama}
                    onChange={(e) =>
                      setProfil({
                        ...profil,
                        nama: e.target.value
                      })
                    }
                  />
                </div>

                <div className="pengaturan-account-row">
                  <span className="akun-field-icon">@</span>
                  <label>Username</label>

                  <input
                    type="text"
                    value={profil.username}
                    onChange={(e) =>
                      setProfil({
                        ...profil,
                        username: e.target.value
                      })
                    }
                  />
                </div>

                <div className="pengaturan-account-row">
                  <span className="akun-field-icon">✉</span>
                  <label>Email</label>

                  <input
                    type="email"
                    value={profil.email}
                    onChange={(e) =>
                      setProfil({
                        ...profil,
                        email: e.target.value
                      })
                    }
                  />
                </div>

                <div className="pengaturan-account-row">
                  <span className="akun-field-icon">♢</span>
                  <label>Role</label>

                  <input
                    type="text"
                    value={profil.role}
                    readOnly
                  />
                </div>

              </div>
            </div>

            {/* KOLOM KANAN */}
            <div className="pengaturan-right-column">

              {/* UBAH PASSWORD */}
              <div className="pengaturan-card password-card">
                <h3 className="pengaturan-section-title">
                  Ubah Password
                </h3>

                <p className="password-description">
                  Pastikan akun Anda tetap aman dengan menggunakan
                  password yang kuat.
                </p>

                <form onSubmit={simpanPassword}>
                  <div className="password-fields">

                    {/* PASSWORD LAMA */}
                    <div className="password-row">
                      <span className="password-field-icon">⚿</span>

                      <div className="password-input-group">
                        <label htmlFor="password-lama">
                          Password Lama
                        </label>

                        <div className="password-input-wrapper">
                          <input
                            id="password-lama"
                            type={
                              lihatPassword.lama
                                ? 'text'
                                : 'password'
                            }
                            name="lama"
                            value={password.lama}
                            onChange={ubahPassword}
                            placeholder="Masukkan password lama"
                            autoComplete="current-password"
                          />

                          <button
                            type="button"
                            onClick={() => togglePassword('lama')}
                            aria-label="Tampilkan password lama"
                          >
                            {lihatPassword.lama ? '◉' : '◎'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* PASSWORD BARU */}
                    <div className="password-row">
                      <span className="password-field-icon">♙</span>

                      <div className="password-input-group">
                        <label htmlFor="password-baru">
                          Password Baru
                        </label>

                        <div className="password-input-wrapper">
                          <input
                            id="password-baru"
                            type={
                              lihatPassword.baru
                                ? 'text'
                                : 'password'
                            }
                            name="baru"
                            value={password.baru}
                            onChange={ubahPassword}
                            placeholder="Masukkan password baru"
                            autoComplete="new-password"
                          />

                          <button
                            type="button"
                            onClick={() => togglePassword('baru')}
                            aria-label="Tampilkan password baru"
                          >
                            {lihatPassword.baru ? '◉' : '◎'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* KONFIRMASI PASSWORD */}
                    <div className="password-row">
                      <span className="password-field-icon">♙</span>

                      <div className="password-input-group">
                        <label htmlFor="password-konfirmasi">
                          Konfirmasi Password Baru
                        </label>

                        <div className="password-input-wrapper">
                          <input
                            id="password-konfirmasi"
                            type={
                              lihatPassword.konfirmasi
                                ? 'text'
                                : 'password'
                            }
                            name="konfirmasi"
                            value={password.konfirmasi}
                            onChange={ubahPassword}
                            placeholder="Ulangi password baru"
                            autoComplete="new-password"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              togglePassword('konfirmasi')
                            }
                            aria-label="Tampilkan konfirmasi password"
                          >
                            {lihatPassword.konfirmasi ? '◉' : '◎'}
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>

                  <button
                    type="submit"
                    className="btn-simpan-password"
                    disabled={menyimpanPassword}
                  >
                    <span>♙</span>

                    {menyimpanPassword
                      ? 'Menyimpan...'
                      : 'Simpan Password'}
                  </button>

                  {pesan && (
                    <div
                      className={`pengaturan-password-message ${
                        tipePesan === 'success'
                          ? 'pesan-success'
                          : tipePesan === 'error'
                            ? 'pesan-error'
                            : ''
                      }`}
                      role="status"
                    >
                      {pesan}
                    </div>
                  )}
                </form>
              </div>

              {/* KELUAR SISTEM */}
              <div className="pengaturan-card logout-card">
                <h3 className="pengaturan-section-title">
                  Keluar dari Sistem
                </h3>

                <p>
                  Klik tombol di bawah ini untuk keluar dari akun admin.
                </p>

                <button
                  type="button"
                  className="btn-keluar-sistem"
                  onClick={keluarSistem}
                >
                  <span>⇥</span>
                  Keluar dari Sistem
                </button>
              </div>

            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="pengaturan-footer">
          <div className="pengaturan-footer-brand">
            <div className="pengaturan-logo">A</div>

            <div>
              <strong>SATUASA</strong>
              <small>BERSAMA • BERGERAK • BERDAMPAK</small>
            </div>
          </div>

          <div className="pengaturan-footer-links">
            <Link to="/admin">Dashboard</Link>
            <Link to="/anggota">Anggota</Link>
            <Link to="/kegiatan">Kegiatan</Link>
            <Link to="/tentang">Organisasi</Link>
            <Link to="/kontak">Kontak</Link>
            <Link to="/admin/pengaturan">Pengaturan</Link>
          </div>

          <span className="pengaturan-copyright">
            © 2026 SATUASA. All rights reserved.
          </span>
        </footer>

      </div>
    </div>
  )
}

export default Pengaturan
