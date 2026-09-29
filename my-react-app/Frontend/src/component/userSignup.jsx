import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const Usersignup = ({ onSignupSuccess }) => {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        name: '',
        id: '',
        email: '',
        password: '',
        mobileNumber: ''
    })

    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setIsSubmitting(true)

        try {
            const response = await fetch('http://localhost:4001/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: formData.id.trim(),
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password,
                    mobileNumber: formData.mobileNumber.trim()
                })
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.message || 'Could not create user')
            }

            const user = result.user

            if (onSignupSuccess) {
                onSignupSuccess(user.name)
            } else {
                navigate('/dashboard', {
                    state: {
                        userName: user.name,
                        userId: user.id,
                        email: user.email
                    }
                })
            }

        } catch (submitError) {
            setError(
                submitError.message ||
                'Could not connect to the backend'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <main className="signup-container">

            <section className="signup-card">

                <div className="signup-card-body">

                    <h1>User Sign Up</h1>

                    {error && (
                        <p className="text-danger" role="alert">
                            {error}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="signup-form">

                        <div>
                            <label htmlFor="name">
                                Name
                            </label>

                            <input
                                id="name"
                                name="name"
                                type="text"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="id">
                                User ID
                            </label>

                            <input
                                id="id"
                                name="id"
                                type="text"
                                value={formData.id}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="email">
                                Email
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="password">
                                Password
                            </label>

                            <input
                                id="password"
                                name="password"
                                type="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="mobileNumber">
                                Mobile Number
                            </label>

                            <input
                                id="mobileNumber"
                                name="mobileNumber"
                                type="tel"
                                autoComplete="tel"
                                value={formData.mobileNumber}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-success"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Creating...' : 'Sign Up'}
                        </button>

                    </form>

                </div>

            </section>

        </main>
    )
}

export default Usersignup