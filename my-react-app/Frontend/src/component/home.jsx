import { Link } from 'react-router-dom'

function Home() {
	return (
		<main className="home-container">
			<section className="home-content" aria-labelledby="home-title">
				<p className="home-eyebrow">Welcome</p>
				<h1 id="home-title">Your next chapter starts here.</h1>
				<p className="home-copy">
					Create an account or sign in to continue.
				</p>
				<div className="home-actions">
					<Link className="home-signup-btn" to="/signup">
						Sign up
					</Link>
					<Link className="home-login-btn" to="/login">
						Log in
					</Link>
				</div>
			</section>
		</main>
	)
}

export default Home
