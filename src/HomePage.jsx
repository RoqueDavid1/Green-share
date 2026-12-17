import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="homepage">

      {/* Navigation */}
      <header className="home-header">
        <div className="home-logo">
          GreenShare! 🌿
        </div>

        <nav>
          <a href="#about">About Us</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#equipment">Equipment</a>
          <Link to="/login" className="home-login">
            Sign In
          </Link>
          <Link to="/register" className="home-login">
  Sign Up
</Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Share More. Waste Less. Grow Together.</h1>

          <p>
            Welcome to GreenShare, your community tool-sharing platform.
            Borrow the equipment you need, save money and help build
            a more sustainable community.
          </p>

          <Link to="/equipment" className="hero-button">
            Explore Equipment
          </Link>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about-section">
        <h2>Welcome to GreenShare!</h2>

        <p>
          Why buy equipment you only need occasionally?
          GreenShare connects communities through shared access
          to useful tools and equipment.
        </p>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="how-section">
        <h2>How It Works</h2>

        <div className="how-cards">
          <div className="how-card">
            <h3>1. Browse</h3>
            <p>Explore equipment available in your local community.</p>
          </div>

          <div className="how-card">
            <h3>2. Reserve</h3>
            <p>Choose the equipment you need and reserve it.</p>
          </div>

          <div className="how-card">
            <h3>3. Collect</h3>
            <p>Visit your community library and collect your equipment.</p>
          </div>
        </div>
      </section>

      {/* Featured Equipment */}
      <section id="equipment" className="equipment-section">
        <h2>Tools for Your Next Project</h2>

        <div className="featured-equipment">
          <div className="equipment-card">🌱 Lawn Mower</div>
          <div className="equipment-card">🌿 Hedge Trimmer</div>
          <div className="equipment-card">💧 Pressure Washer</div>
          <div className="equipment-card">🔧 Cordless Drill</div>
          <div className="equipment-card">🪜 Step Ladder</div>
        </div>

        <Link to="/login" className="hero-button">
          Find Equipment
        </Link>
      </section>

      {/* Why GreenShare */}
      <section className="why-section">
        <h2>Why Choose GreenShare?</h2>

        <div className="why-cards">
          <div>
            <h3>🌍 Sustainability</h3>
            <p>Reduce waste by sharing resources.</p>
          </div>

          <div>
            <h3>💚 Community</h3>
            <p>Support a culture of sharing and cooperation.</p>
          </div>

          <div>
            <h3>💰 Affordability</h3>
            <p>Save money by borrowing instead of buying.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <h3>GreenShare! 🌿</h3>
        <p>Share More. Waste Less. Grow Together.</p>
        <p>© 2026 GreenShare. All rights reserved.</p>
      </footer>

    </div>
  );
}