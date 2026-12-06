
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './login.css'

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()

  // ========================================
  // PROSES LOGIN
  // ========================================

  const handleLogin = async (e) => {
    e.preventDefault()

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      })

      const data = await response.json()

      // Jika login gagal
      if (!response.ok) {
        throw new Error(
          data.message || 'Username atau password salah'
        )
      }

      // Mengambil token dari backend
      const token = data.token || data.accessToken

      if (!token) {
        throw new Error(
          'Login berhasil, tetapi token tidak ditemukan'
        )
      }

      // Menyimpan token ke browser
      localStorage.setItem('token', token)

      // Menyimpan data admin jika tersedia
      if (data.admin) {
        localStorage.setItem(
          'admin',
          JSON.stringify(data.admin)
        )
      }

      // Login berhasil
      alert('Login berhasil!')

      // Arahkan ke dashboard admin
      navigate('/admin')

    } catch (err) {
      setError(
        err.message || 'Terjadi kesalahan saat login'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">

      {/* BACKGROUND */}
      <div className="login-background"></div>

      {/* BRAND */}
      <div className="login-brand">

        <img
          src="/images/logo.png"
          alt="Logo SATUASA"
        />

        <div className="login-brand-text">
          <strong>ORGANISASI</strong>
          <span>
            BERSATU • BERGERAK • BERDAMPAK
          </span>
        </div>

      </div>


      {/* LOGIN CARD */}
      <div className="login-card">

        {/* LOGO */}
        <div className="login-logo">

          <img
            src="/images/logo.png"
            alt="Logo SATUASA"
          />

        </div>


        {/* TITLE */}
        <div className="login-heading">

          <h1>Selamat Datang!</h1>

          <p>
            Login untuk melanjutkan ke sistem organisasi.
          </p>

        </div>


        {/* FORM */}
        <form
          onSubmit={handleLogin}
          className="login-form"
        >

          {/* USERNAME */}
          <div className="login-input-group">

            <span className="login-input-icon">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>

            </span>

            <input
              type="text"
              placeholder="Username / Email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

          </div>


          {/* PASSWORD */}
          <div className="login-input-group">

            <span className="login-input-icon">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect
                  x="3"
                  y="10"
                  width="18"
                  height="12"
                  rx="2"
                />

                <path d="M7 10V7a5 5 0 0 1 10 0v3" />

                <circle cx="12" cy="16" r="1" />
              </svg>

            </span>

            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {/* TOGGLE PASSWORD */}
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword
                  ? 'Sembunyikan password'
                  : 'Tampilkan password'
              }
            >

              {showPassword ? (

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3l18 18" />

                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />

                  <path d="M9.9 5.2A11 11 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-3.1 3.9" />

                  <path d="M6.2 6.2C3.9 7.7 3 12 3 12s3.5 7 9 7a10 10 0 0 0 4-.8" />
                </svg>

              ) : (

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />

                  <circle cx="12" cy="12" r="3" />
                </svg>

              )}

            </button>

          </div>


          {/* ERROR MESSAGE */}
          {error && (

            <p className="login-error-message">
              {error}
            </p>

          )}


          {/* LOGIN BUTTON */}
          <button
            type="submit"
            className="login-submit-button"
            disabled={loading}
          >

            <span>
              {loading ? 'Memproses...' : 'Login'}
            </span>

            <span className="login-submit-arrow">
              →
            </span>

          </button>


          {/* BACK BUTTON */}
          <Link
            to="/"
            className="login-back-button"
          >

            Kembali Ke Beranda

            <span>→</span>

          </Link>

        </form>

      </div>

    </main>
  )
}

export default Login
