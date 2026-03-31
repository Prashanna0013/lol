import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div style={{ marginTop: '-92px' }}>
      <section className="hero-section">
        <h1>The Ultimate <span>Sports League</span> Platform</h1>
        <p>Manage teams, auction players, schedule matches, and track performance — all in one powerful platform.</p>
        <div className="hero-buttons">
          <Link to="/auth" className="btn btn-primary btn-lg">Get Started</Link>
          <Link to="/teams" className="btn btn-lg" style={{ background: 'transparent', color: 'white', border: '2px solid rgba(255,255,255,0.4)' }}>Browse Teams</Link>
        </div>
      </section>

      <section className="features-section">
        <h2>Everything You Need</h2>
        <div className="feature-cards">
          {[
            { icon: '🏏', title: 'Team Management', desc: 'Create and manage teams, track budgets, and build winning rosters.' },
            { icon: '💰', title: 'Player Auctions', desc: 'Run exciting player auctions with real-time bidding and budget tracking.' },
            { icon: '📊', title: 'Live Analytics', desc: 'Detailed performance analytics with beautiful charts and insights.' },
            { icon: '📅', title: 'Match Scheduling', desc: 'Schedule matches with templates for Cricket T20, ODI, Football, and more.' },
            { icon: '🏆', title: 'Leaderboards', desc: 'Track team rankings with win/loss stats, points, and net run rates.' },
            { icon: '🔒', title: 'Role-Based Access', desc: 'Secure access for Players, Team Owners, and Administrators.' },
          ].map((f, i) => (
            <div key={i} className={`feature-card animate-fade-in stagger-${i + 1}`}>
              <div className="feature-card-icon" style={{ fontSize: '1.6rem' }}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
