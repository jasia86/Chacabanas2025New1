import React, { useState, useEffect } from 'react'
import { useAuth } from '@/contentApi/AuthProvider'
import { useNavigate } from 'react-router-dom'

const STORAGE_KEY = 'auth_session'

const LoginForm = ({ registerPath, resetPath }) => {
    const navigate = useNavigate()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const auth = useAuth()

    // Si ya hay sesión, redirigir
    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY)
            if (raw) {
                const session = JSON.parse(raw)
                if (session && session.token && session.user) {
                    let valid = true
                    if (session.expiresAt) {
                        const exp = new Date(session.expiresAt.replace(' ', 'T')).getTime()
                        if (isFinite(exp) && exp < Date.now()) {
                            // expirado -> limpiar y NO redirigir
                            localStorage.removeItem(STORAGE_KEY)
                            valid = false
                        }
                    }
                    if (valid) {
                        navigate('/dashboard', { replace: true })
                    }
                }
            }
        } catch (_) {}
    }, [navigate])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!username || !password) {
            setError('Complete usuario y contraseña')
            return
        }
        setLoading(true)
        try {
            // Endpoint con sesiones completas
            const url = '/api/login.php'
            let resp
            try {
                resp = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ login: username, password })
                })
            } catch(fetchErr) {
                setError('No se pudo conectar al servidor: ' + (fetchErr.message || 'fetch error'))
                setLoading(false)
                return
            }

            let data = null
            try { data = await resp.clone().json() } catch (_) { }

            if (!resp.ok) {
                setError((data?.error || 'Error de autenticación') + ` (HTTP ${resp.status})`)
                return
            }
            if (!data?.success) {
                setError(data?.error || 'Credenciales inválidas')
                return
            }
            const session = {
                token: data.session?.token || data.token || null,
                expiresAt: data.session?.expires_at || data.expiresAt || null,
                user: data.user || { username }
            }
            if (!session.token) {
                setError('Respuesta sin token')
                return
            }
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(session)) } catch(_){ }
            if (auth?.setSession) { auth.setSession(session) }
            window.dispatchEvent(new CustomEvent('auth:login', { detail: { user: session.user } }))
            navigate('/dashboard', { replace: true })
        } catch (err) {
            setError('No se pudo conectar al servidor')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className='w-100' autoComplete='off'>
            <h4 className='mb-4 text-center'>Iniciar Sesión</h4>
            {error && <div className='alert alert-danger py-2'>{error}</div>}
            <div className='mb-3'>
                <label className='form-label fw-semibold'>Usuario</label>
                <input
                    type='text'
                    className='form-control'
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder='usuario o email'
                    disabled={loading}
                />
            </div>
            <div className='mb-3'>
                <label className='form-label fw-semibold'>Contraseña</label>
                <input
                    type='password'
                    className='form-control'
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder='••••••••'
                    disabled={loading}
                />
            </div>
            <div className='d-flex justify-content-between align-items-center mb-3'>
                <div className='form-check small'>
                    <input className='form-check-input' type='checkbox' id='remember' disabled />
                    <label className='form-check-label' htmlFor='remember'>Recordarme</label>
                </div>
                {resetPath && <a className='small' href={resetPath}>¿Olvidaste la contraseña?</a>}
            </div>
            <button type='submit' className='btn btn-primary w-100' disabled={loading}>
                {loading ? 'Ingresando...' : 'Entrar'}
            </button>
            {registerPath && (
                <div className='text-center mt-3'>
                    <small>¿Sin cuenta? <a href={registerPath}>Regístrate</a></small>
                </div>
            )}
            <div className='text-center mt-4'>
                <small className='text-muted'>API: /api/login.php</small>
            </div>
        </form>
    )
}

export default LoginForm