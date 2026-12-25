import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Dumbbell, User, Mail, Lock, Sparkles, AlertCircle, Briefcase, Info } from 'lucide-react';

const Register = () => {
  const { register, user } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('member'); // default to member
  
  // Trainer specific fields
  const [specialization, setSpecialization] = useState('General Fitness');
  const [experience, setExperience] = useState(1);
  const [bio, setBio] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'trainer') navigate('/trainer');
      else navigate('/member');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    const payload = {
      name,
      email,
      password,
      role
    };

    if (role === 'trainer') {
      payload.specialization = specialization;
      payload.experience = Number(experience);
      payload.bio = bio;
    }

    setLoading(true);
    const res = await register(payload);
    setLoading(false);

    if (res.success) {
      // AuthContext will trigger useEffect redirect
    } else {
      setError(res.message);
    }
  };

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      background: 'radial-gradient(circle at center, rgba(139, 92, 246, 0.08), transparent 70%)'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        padding: '40px'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
            padding: '12px',
            borderRadius: '50%',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px var(--secondary-glow)'
          }}>
            <Sparkles size={28} />
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Create Account</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Join the FitZone gym community today</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div style={{
            padding: '12px 16px',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: 'var(--accent-red)',
            borderRadius: 'var(--border-radius-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '24px',
            fontSize: '0.9rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={16} />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Muna Siciid"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Mail size={16} />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              className="form-input"
              placeholder="e.g. muna@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Lock size={16} />
              <span>Password</span>
            </label>
            <input
              type="password"
              className="form-input"
              placeholder="Min. 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {/* Role selector */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">I want to register as a:</label>
            <div style={{ display: 'flex', gap: '16px' }}>
              <label style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                border: `1px solid ${role === 'member' ? 'var(--primary)' : 'var(--border-light)'}`,
                borderRadius: 'var(--border-radius-sm)',
                background: role === 'member' ? 'rgba(6, 182, 212, 0.08)' : 'rgba(0,0,0,0.2)',
                cursor: 'pointer',
                fontWeight: 600,
                transition: 'var(--transition-smooth)'
              }}>
                <input
                  type="radio"
                  name="role"
                  value="member"
                  checked={role === 'member'}
                  onChange={() => setRole('member')}
                  style={{ display: 'none' }}
                />
                <span>Gym Member</span>
              </label>

              <label style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                border: `1px solid ${role === 'trainer' ? 'var(--secondary)' : 'var(--border-light)'}`,
                borderRadius: 'var(--border-radius-sm)',
                background: role === 'trainer' ? 'rgba(139, 92, 246, 0.08)' : 'rgba(0,0,0,0.2)',
                cursor: 'pointer',
                fontWeight: 600,
                transition: 'var(--transition-smooth)'
              }}>
                <input
                  type="radio"
                  name="role"
                  value="trainer"
                  checked={role === 'trainer'}
                  onChange={() => setRole('trainer')}
                  style={{ display: 'none' }}
                />
                <span>Gym Trainer</span>
              </label>
            </div>
          </div>

          {/* Trainer specific input block */}
          {role === 'trainer' && (
            <div className="glass-panel" style={{
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              backgroundColor: 'rgba(0,0,0,0.25)',
              border: '1px solid rgba(139, 92, 246, 0.2)'
            }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Briefcase size={16} />
                <span>Trainer Credentials</span>
              </h4>
              
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Specialization</label>
                <select
                  className="form-input"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  style={{ background: 'rgba(0,0,0,0.4)' }}
                >
                  <option value="General Fitness">General Fitness</option>
                  <option value="Strength & Conditioning">Strength & Conditioning</option>
                  <option value="Yoga & Flexibility">Yoga & Flexibility</option>
                  <option value="Cardio & Weight Loss">Cardio & Weight Loss</option>
                  <option value="Bodybuilding & Hypertrophy">Bodybuilding & Hypertrophy</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Experience (Years)</label>
                <input
                  type="number"
                  min="1"
                  className="form-input"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Short Bio</label>
                <textarea
                  className="form-input"
                  rows="2"
                  placeholder="Tell members about yourself..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  style={{ resize: 'none' }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="glow-btn"
            disabled={loading}
            style={{ width: '100%', padding: '14px', fontSize: '1rem', marginTop: '8px' }}
          >
            {loading ? 'Registering Account...' : 'Register'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <span>Already have an account? </span>
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login here</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
