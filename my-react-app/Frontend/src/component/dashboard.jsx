import { useLocation, useNavigate } from 'react-router-dom'

function Dashboard() {
    const { state } = useLocation()
    const navigate = useNavigate()
    const userName = state?.userName || 'User'

    return (
        <main className="dashboard-container">
            <section className="dashboard-card" aria-labelledby="dashboard-title">
                <p className="dashboard-eyebrow">Dashboard</p>
                <h1 id="dashboard-title">Welcome, {userName}!</h1>
                <p className="dashboard-copy">You are signed in.</p>
                <button
                    type="button"
                    className="btn btn-outline-success"
                    onClick={() => navigate('/login')}
                >
                    Log out
                </button>
            </section>
        </main>
    )
}

export default Dashboard