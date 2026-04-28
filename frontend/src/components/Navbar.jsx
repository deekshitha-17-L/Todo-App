import { Link, useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, CreditCard } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)' }}></div>
        <h2 style={{ margin: 0 }} className="text-gradient">SecureTask</h2>
      </div>
      
      <div className="nav-links">
        {token ? (
          <>
            <Link to="/dashboard" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <LayoutDashboard size={18} /> Dashboard
            </Link>
            <Link to="/pricing" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: user.isPremium ? '#fbbf24' : '' }}>
              <CreditCard size={18} /> {user.isPremium ? 'Premium' : 'Upgrade'}
            </Link>
            <button onClick={handleLogout} className="btn" style={{ background: 'transparent', border: '1px solid var(--border-color)', padding: '0.5rem 1rem' }}>
              <LogOut size={18} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="btn" style={{ padding: '0.5rem 1.25rem' }}>Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}
