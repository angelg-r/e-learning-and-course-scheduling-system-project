import { useState } from 'react'
import { Link } from 'react-router'
import { API_URL } from '../config/api'
import './AuthPages.css'

function ForgotPassword() {
    const [step, setStep] = useState('request')
    const [email, setEmail] = useState('')
    const [code, setCode] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [notice, setNotice] = useState('')
    const [isError, setIsError] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleRequestCode = async (event) => {
        event.preventDefault()
        setLoading(true)
        setNotice('')
        setIsError(false)

        try {
            const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            })
            const data = await response.json()
            if (!response.ok) {
                throw new Error(data.message || 'Could not send reset code.')
            }
            setNotice(data.message)
            setStep('reset')
        } catch (error) {
            setIsError(true)
            setNotice(error.message || 'Unable to connect to the server.')
        } finally {
            setLoading(false)
        }
    }

    const handleResetPassword = async (event) => {
        event.preventDefault()
        if (newPassword !== confirmPassword) {
            setIsError(true)
            setNotice('Passwords do not match.')
            return
        }

        setLoading(true)
        setNotice('')
        setIsError(false)

        try {
            const response = await fetch(`${API_URL}/api/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code, newPassword }),
            })
            const data = await response.json()
            if (!response.ok) {
                throw new Error(data.message || 'Password reset failed.')
            }
            setNotice(data.message)
            setStep('done')
        } catch (error) {
            setIsError(true)
            setNotice(error.message || 'Unable to connect to the server.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="auth-shell" aria-labelledby="forgot-heading">
            <div className="auth-card">
                <div className="auth-aside">
                    <div>
                        <span className="auth-aside-badge">Account Recovery</span>
                        <h1 className="auth-aside-title">Reset Your GRTI Password</h1>
                        <p className="auth-aside-copy">
                            Enter your registered email address to receive a 6-digit verification code and set a new password.
                        </p>
                    </div>
                    <ul className="auth-aside-features">
                        <li>6-Digit Email Verification Code</li>
                        <li>15-Minute Code Expiration</li>
                        <li>Secure Bcrypt Password Update</li>
                    </ul>
                </div>

                <div className="auth-form-panel">
                    <p className="auth-eyebrow">Password Recovery</p>
                    <h2 id="forgot-heading" className="auth-heading">Forgot Password</h2>
                    <p className="auth-intro">
                        {step === 'request' && 'Enter your email address to receive a reset code.'}
                        {step === 'reset' && `Enter the 6-digit code sent to ${email} and your new password.`}
                        {step === 'done' && 'Your password has been updated.'}
                    </p>

                    {step === 'request' && (
                        <form className="auth-form" onSubmit={handleRequestCode}>
                            <div className="auth-field">
                                <label htmlFor="fp-email">Email Address</label>
                                <input
                                    id="fp-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@example.com"
                                    autoComplete="email"
                                    required
                                />
                            </div>
                            <button type="submit" className="auth-submit-btn" disabled={loading}>
                                {loading ? 'Sending Code...' : 'Send Reset Code'}
                            </button>
                        </form>
                    )}

                    {step === 'reset' && (
                        <form className="auth-form" onSubmit={handleResetPassword}>
                            <div className="auth-field">
                                <label htmlFor="fp-code">6-Digit Reset Code</label>
                                <input
                                    id="fp-code"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    placeholder="123456"
                                    maxLength={10}
                                    required
                                />
                            </div>
                            <div className="auth-field">
                                <label htmlFor="fp-new-pw">New Password (min 8 chars)</label>
                                <div className="auth-input-wrap">
                                    <input
                                        id="fp-new-pw"
                                        type={showPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Enter new password"
                                        minLength={8}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="auth-pw-toggle"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                    >
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                            </div>
                            <div className="auth-field">
                                <label htmlFor="fp-confirm-pw">Confirm New Password</label>
                                <input
                                    id="fp-confirm-pw"
                                    type={showPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Re-enter new password"
                                    minLength={8}
                                    required
                                />
                            </div>
                            <button type="submit" className="auth-submit-btn" disabled={loading}>
                                {loading ? 'Updating Password...' : 'Reset Password'}
                            </button>
                        </form>
                    )}

                    {notice && (
                        <p className={`auth-notice ${isError ? 'is-error' : ''}`} role="status">
                            {notice}
                        </p>
                    )}

                    <p className="auth-switch-link">
                        Remembered your password?{' '}
                        <Link to="/goodrespondertraininginstitute/login">Back to Log In</Link>
                    </p>
                </div>
            </div>
        </section>
    )
}

export default ForgotPassword
