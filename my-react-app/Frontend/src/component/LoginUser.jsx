import axios from 'axios'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const LoginUser = () => {
    const navigate = useNavigate()

    const [userId, setUserId] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setIsSubmitting(true)

        try {
            const { data: result } = await axios.post(
                'http://localhost:4001/login',
                {
                    id: userId.trim(),
                    password
                }
            )

            const user = result.user
            navigate('/dashboard', {
                state: {
                    userName: user.name,
                    userId: user.id,
                    email: user.email
                }
            })
        } catch (submitError) {
            setError(
                submitError.response?.data?.message ||
                (submitError.request
                    ? 'Could not connect to the backend'
                    : submitError.message || 'Could not log in')
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <main className="login-container">
            <section className="login-card">
                <div className="login-card-body">

                    <h1>Welcome back</h1>

                    <p className="subtitle">
                        Sign in to your account
                    </p>

                    {error && (
                        <p className="text-danger" role="alert">
                            {error}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="login-form">

                        <label htmlFor="userId">
                            User ID
                        </label>

                        <input
                            id="userId"
                            name="userId"
                            type="text"
                            autoComplete="username"
                            value={userId}
                            onChange={(event) => setUserId(event.target.value)}
                            required
                        />

                        <label htmlFor="password">
                            Password
                        </label>

                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                        />

                        <button type="submit" className="login-btn" disabled={isSubmitting}>
                            {isSubmitting ? 'Logging in...' : 'Login'}
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate('/signup')}
                            className="signup-btn"
                        >
                            New User
                        </button>

                    </form>

                </div>
            </section>
        </main>
    )
}

export default LoginUser