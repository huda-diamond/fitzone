import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { User, Calendar, Save, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';

const TrainerDashboard = () => {
  const { user, profile, updateProfile, API_URL } = useContext(AuthContext);
  
  // Trainer profile edit states
  const [specialization, setSpecialization] = useState('General Fitness');
  const [experience, setExperience] = useState(1);
  const [bio, setBio] = useState('');
  const [image, setImage] = useState('');
  const [availability, setAvailability] = useState([]);

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Sync profile details to input state on load
  useEffect(() => {
    if (profile) {
      setSpecialization(profile.specialization || 'General Fitness');
      setExperience(profile.experience || 1);
      setBio(profile.bio || '');
      setImage(profile.image || '');
      setAvailability(profile.availability || []);
    }
  }, [profile]);

  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const res = await axios.get(`${API_URL}/bookings`);
      if (res.data.success) {
        setBookings(res.data.bookings);
      }
    } catch (err) {
      console.error('Failed to load bookings list:', err);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [API_URL]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');

    const res = await updateProfile({
      specialization,
      experience: Number(experience),
      bio,
      image,
      availability
    });

    if (res.success) {
      setProfileMsg('Trainer credentials updated successfully!');
      setTimeout(() => setProfileMsg(''), 3000);
    } else {
      setProfileMsg(res.message || 'Failed to update credentials');
    }
  };

  const handleUpdateStatus = async (bookingId, status) => {
    const actionText = status === 'confirmed' ? 'confirm' : 'decline';
    if (!window.confirm(`Are you sure you want to ${actionText} this session?`)) return;

    try {
      const res = await axios.put(`${API_URL}/bookings/${bookingId}/status`, { status });
      if (res.data.success) {
        fetchBookings(); // Refresh bookings
      }
    } catch (err) {
      console.error('Failed to update booking status:', err);
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDayToggle = (day) => {
    if (availability.includes(day)) {
      setAvailability(availability.filter(d => d !== day));
    } else {
      setAvailability([...availability, day]);
    }
  };

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      {/* 1. Header welcome */}
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Trainer <span className="text-gradient">Dashboard</span></h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome back, Coach. Manage your clients, confirm workout requests, and update your specialization profile.</p>
      </div>

      {/* 2. Statistical widgets */}
      <div className="grid-cols-3" style={{ marginBottom: '40px' }}>
        <StatCard
          title="Confirmed Sessions"
          value={bookings.filter(b => b.status === 'confirmed').length}
          icon={Calendar}
          color="var(--accent-green)"
          trend={`${bookings.filter(b => b.status === 'pending').length} Pending Requests`}
        />
        <StatCard
          title="Total Client Requests"
          value={bookings.length}
          icon={User}
          color="var(--accent-cyan)"
          trend="Lifetime bookings log"
        />
        <StatCard
          title="My Rating"
          value={`${profile?.rating || 4.8} ★`}
          icon={CheckCircle2}
          color="var(--accent-yellow)"
          trend="Based on member feedback"
        />
      </div>

      <div className="grid-cols-2" style={{ gap: '32px', alignItems: 'start' }}>
        {/* Left Col: Edit Profile & Schedule Availability */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Trainer Profile Form */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User color="var(--secondary)" />
              <span>Trainer Bio & Specialties</span>
            </h3>

            {profileMsg && (
              <div style={{
                padding: '10px 14px',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                color: 'var(--accent-purple)',
                borderRadius: 'var(--border-radius-sm)',
                marginBottom: '20px',
                fontSize: '0.9rem'
              }}>
                {profileMsg}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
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
                  className="form-input"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Profile Image URL</label>
                <input
                  type="text"
                  className="form-input"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Paste URL link here"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Short Bio Details</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  style={{ resize: 'none' }}
                />
              </div>

              {/* Availability checkbox list */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Working Days Availability</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {daysOfWeek.map((day) => {
                    const isChecked = availability.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDayToggle(day)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 'var(--border-radius-sm)',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          background: isChecked ? 'rgba(139, 92, 246, 0.15)' : 'rgba(0,0,0,0.2)',
                          color: isChecked ? 'var(--accent-purple)' : 'var(--text-secondary)',
                          border: `1px solid ${isChecked ? 'rgba(139, 92, 246, 0.4)' : 'var(--border-light)'}`,
                          transition: 'var(--transition-smooth)'
                        }}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button type="submit" className="glow-btn" style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px'
              }}>
                <Save size={16} />
                <span>Save Credentials</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Col: Client Bookings List */}
        <div className="glass-panel" style={{ padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock color="var(--secondary)" />
              <span>Client Bookings Checklist</span>
            </h3>
            <button onClick={fetchBookings} disabled={loadingBookings} style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <RefreshCw size={14} className={loadingBookings ? "spin-animation" : ""} />
              <span style={{ fontSize: '0.8rem' }}>Refresh</span>
            </button>
          </div>

          {bookings.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px 0', fontSize: '0.95rem' }}>
              No client bookings registered for your schedule yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {bookings.map((booking) => (
                <div key={booking._id} className="glass-panel" style={{
                  padding: '20px',
                  backgroundColor: 'rgba(255,255,255,0.01)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <strong style={{ display: 'block', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                        {booking.member?.name}
                      </strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{booking.member?.email}</span>
                    </div>
                    <span className={`badge badge-${booking.status}`}>{booking.status}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    <span>📅 {booking.date}</span>
                    <span>⏰ {booking.timeSlot}</span>
                  </div>

                  {booking.notes && (
                    <div style={{
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                      backgroundColor: 'rgba(0,0,0,0.15)',
                      padding: '8px 12px',
                      borderRadius: 'var(--border-radius-sm)'
                    }}>
                      <strong>Client Note:</strong> {booking.notes}
                    </div>
                  )}

                  {/* Actions for pending requests */}
                  {booking.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px', alignSelf: 'flex-end' }}>
                      <button
                        onClick={() => handleUpdateStatus(booking._id, 'cancelled')}
                        className="btn-secondary"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '6px 12px',
                          fontSize: '0.85rem',
                          color: 'var(--accent-red)',
                          borderColor: 'rgba(239, 68, 68, 0.2)',
                          backgroundColor: 'transparent'
                        }}
                      >
                        <XCircle size={14} />
                        <span>Decline</span>
                      </button>

                      <button
                        onClick={() => handleUpdateStatus(booking._id, 'confirmed')}
                        className="glow-btn"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '6px 12px',
                          fontSize: '0.85rem'
                        }}
                      >
                        <CheckCircle2 size={14} />
                        <span>Confirm Session</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .spin-animation {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default TrainerDashboard;
