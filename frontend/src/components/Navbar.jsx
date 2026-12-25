import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Dumbbell, User, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const toggleMenu = () => setIsOpen(!isOpen);

  // Determine dashboard link based on role
  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'trainer') return '/trainer';
    return '/member';
  };

  return (
    <nav className="glass-panel" style={{
      position: 'fixed',
      top: '16px',
      left: '16px',
      right: '16px',
      height: '70px',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      borderRadius: 'var(--border-radius-md)',
      boxShadow: 'var(--glass-shadow)',
      border: '1px solid var(--border-light)'
    }}>
      {/* Brand Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.4rem', fontWeight: 800 }}>
        <Dumbbell size={28} color="var(--primary)" style={{ filter: 'drop-shadow(0 0 8px var(--primary-glow))' }} />
        <span>FIT<span style={{ color: 'var(--primary)' }}>ZONE</span></span>
      </Link>

      {/* Desktop Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }} className="nav-desktop-links">
        <Link to="/" style={{
          color: isActive('/') ? 'var(--primary)' : 'var(--text-primary)',
          fontWeight: isActive('/') ? '600' : '400',
          transition: 'var(--transition-smooth)'
        }}>Home</Link>
        
        {user && (
          <Link to={getDashboardPath()} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: location.pathname.startsWith('/member') || location.pathname.startsWith('/trainer') || location.pathname.startsWith('/admin') ? 'var(--primary)' : 'var(--text-primary)',
            fontWeight: '500',
            transition: 'var(--transition-smooth)'
          }}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </Link>
        )}

        <div style={{ width: '1px', height: '24px', background: 'var(--border-light)' }}></div>

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              Hello, <strong style={{ color: 'var(--text-primary)' }}>{user.name}</strong> 
              <span className="badge badge-active" style={{ fontSize: '0.7rem', padding: '2px 8px', marginLeft: '8px', verticalAlign: 'middle' }}>
                {user.role}
              </span>
            </span>
            <button onClick={handleLogout} className="btn-secondary" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              fontSize: '0.9rem',
              borderRadius: 'var(--border-radius-sm)'
            }}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link to="/login" className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem', borderRadius: 'var(--border-radius-sm)' }}>
              Login
            </Link>
            <Link to="/register" className="glow-btn" style={{ padding: '8px 16px', fontSize: '0.9rem', borderRadius: 'var(--border-radius-sm)' }}>
              Join FitZone
            </Link>
          </div>
        )}
      </div>

      {/* Hamburger Menu Toggle (Mobile) */}
      <button onClick={toggleMenu} style={{
        background: 'none',
        border: 'none',
        color: 'var(--text-primary)',
        cursor: 'pointer',
        display: 'none'
      }} className="nav-mobile-toggle">
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="glass-panel" style={{
          position: 'absolute',
          top: '80px',
          left: '0',
          right: '0',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px',
          gap: '16px',
          border: '1px solid var(--border-light)',
          boxShadow: 'var(--glass-shadow)',
          borderRadius: 'var(--border-radius-md)'
        }}>
          <Link to="/" onClick={toggleMenu} style={{ fontSize: '1.1rem', padding: '8px 0' }}>Home</Link>
          {user && (
            <Link to={getDashboardPath()} onClick={toggleMenu} style={{ fontSize: '1.1rem', padding: '8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
          )}
          <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)' }} />
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <span style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                Logged in as: <strong style={{ color: 'var(--text-primary)' }}>{user.name}</strong> ({user.role})
              </span>
              <button onClick={handleLogout} className="btn-secondary" style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                width: '100%'
              }}>
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Link to="/login" onClick={toggleMenu} className="btn-secondary" style={{ textAlign: 'center' }}>
                Login
              </Link>
              <Link to="/register" onClick={toggleMenu} className="glow-btn" style={{ textAlign: 'center' }}>
                Join FitZone
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Custom responsive style override directly inline */}
      <style>{`
        @media (max-width: 768px) {
          .nav-desktop-links {
            display: none !important;
          }
          .nav-mobile-toggle {
            display: block !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
