import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import BookingCalendar from '../components/BookingCalendar';
import StatCard from '../components/StatCard';
import { User, Calendar, CreditCard, Activity, Save, RefreshCw, XCircle } from 'lucide-react';

const MemberDashboard = () => {
  const { user, profile, updateProfile, API_URL, loadUser } = useContext(AuthContext);
  
  // Profile inputs
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  
  const [profileMsg, setProfileMsg] = useState('');
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Sync profile details to input state on load
  useEffect(() => {
    if (profile) {
      setPhone(profile.phone || '');
      setGender(profile.gender || 'Male');
      setHeight(profile.height || '');
      setWeight(profile.weight || '');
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

  const fetchPayments = async () => {
    try {
      const res = await axios.get(`${API_URL}/payments`);
      if (res.data.success) {
        setPayments(res.data.payments);
      }
    } catch (err) {
      console.error('Failed to load payments history:', err);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchPayments();
  }, [API_URL]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');

    const res = await updateProfile({
      phone,
      gender,
      height: height ? Number(height) : undefined,
      weight: weight ? Number(weight) : undefined
    });

    if (res.success) {
      setProfileMsg('Profile updated successfully!');
      setTimeout(() => setProfileMsg(''), 3000);
    } else {
      setProfileMsg(res.message || 'Failed to update profile');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this training session?')) return;
    try {
      const res = await axios.put(`${API_URL}/bookings/${bookingId}/status`, { status: 'cancelled' });
      if (res.data.success) {
        fetchBookings(); // Refresh bookings list
      }
    } catch (err) {
      console.error('Failed to cancel booking:', err);
      alert(err.response?.data?.message || 'Cancellation failed');
    }
  };

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      {/* 1. Header welcome */}
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Member <span className="text-gradient">Dashboard</span></h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome to FitZone. Manage your membership subscription, book fitness slots, and update your body metrics.</p>
      </div>

      {/* 2. Statistical summary widgets */}
      <div className="grid-cols-3" style={{ marginBottom: '40px' }}>
        <StatCard
          title="Membership Status"
          value={profile?.membershipStatus === 'active' ? 'Active' : 'Inactive'}
          icon={CreditCard}
          color={profile?.membershipStatus === 'active' ? 'var(--accent-green)' : 'var(--accent-red)'}
          trend={profile?.planDetails ? profile.planDetails.name : 'No Subscription'}
        />
        <StatCard
          title="Scheduled Sessions"
          value={bookings.filter(b => b.status === 'confirmed').length}
          icon={Calendar}
          color="var(--accent-cyan)"
          trend={`${bookings.filter(b => b.status === 'pending').length} Pending`}
        />
        <StatCard
          title="Fitness Evaluation"
          value={profile?.weight ? `${profile.weight} kg` : 'N/A'}
          icon={Activity}
          color="var(--accent-purple)"
          trend={profile?.height ? `${profile.height} cm` : 'No metrics loaded'}
        />
      </div>

      <div className="grid-cols-2" style={{ gap: '32px', alignItems: 'start' }}>
        {/* Left Col: Profile Settings & Subscription Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Subscription Panel */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard color="var(--primary)" />
              <span>Membership Subscription</span>
            </h3>

            {profile?.membershipStatus === 'active' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', lineHeight: 1.6 }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.85rem' }}>Active Plan</span>
                  <strong style={{ fontSize: '1.1rem', color: 'var(--primary)' }}>{profile.planDetails?.name}</strong>
                </div>
                <div style={{ display: 'flex', gap: '24px' }}>
                  <div>
                    <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.85rem' }}>Start Date</span>
                    <span>{new Date(profile.startDate).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.85rem' }}>Renewal Date</span>
                    <span>{new Date(profile.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  You do not have an active membership. Subscribe to a plan on our home page to activate your member access and begin booking training slots.
                </p>
                <a href="/#plans" className="glow-btn" style={{ display: 'inline-block', textAlign: 'center' }}>
                  Browse Membership Plans
                </a>
              </div>
            )}
          </div>

          {/* Profile Metrics Form */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User color="var(--primary)" />
              <span>Body Metrics & Contact Info</span>
            </h3>

            {profileMsg && (
              <div style={{
                padding: '10px 14px',
                backgroundColor: 'rgba(6, 182, 212, 0.1)',
                border: '1px solid rgba(6, 182, 212, 0.3)',
                color: 'var(--primary)',
                borderRadius: 'var(--border-radius-sm)',
                marginBottom: '20px',
                fontSize: '0.9rem'
              }}>
                {profileMsg}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1 555-019-2834"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Gender</label>
                <select
                  className="form-input"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  style={{ background: 'rgba(0,0,0,0.4)' }}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="grid-cols-2" style={{ gap: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Height (cm)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="e.g. 175"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Weight (kg)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="e.g. 70"
                  />
                </div>
              </div>

              <button type="submit" className="btn-secondary" style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px'
              }}>
                <Save size={16} />
                <span>Save Profile Changes</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Col: Booking Scheduler & History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Booking Calendar (Only if active) */}
          {profile?.membershipStatus === 'active' ? (
            <BookingCalendar API_URL={API_URL} onBookingSuccess={fetchBookings} />
          ) : (
            <div className="glass-panel" style={{ padding: '32px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: 'var(--text-muted)' }}>Scheduler Locked</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                You must purchase an active gym subscription to book 1-on-1 coaching sessions with our personal trainers.
              </p>
            </div>
          )}

          {/* Bookings List */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar color="var(--primary)" />
                <span>My Gym Bookings</span>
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
              <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '24px 0', fontSize: '0.95rem' }}>
                No sessions booked yet. Request a session using the scheduler above.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {bookings.map((booking) => (
                  <div key={booking._id} className="glass-panel" style={{
                    padding: '16px',
                    backgroundColor: 'rgba(255,255,255,0.01)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div>
                        <strong style={{ display: 'block', fontSize: '1rem' }}>{booking.trainer?.name}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{booking.trainer?.specialization}</span>
                      </div>
                      <span className={`badge badge-${booking.status}`}>{booking.status}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '16px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      <span>📅 {booking.date}</span>
                      <span>⏰ {booking.timeSlot}</span>
                    </div>

                    {booking.notes && (
                      <div style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        backgroundColor: 'rgba(0,0,0,0.15)',
                        padding: '8px 12px',
                        borderRadius: 'var(--border-radius-sm)'
                      }}>
                        💬 {booking.notes}
                      </div>
                    )}

                    {booking.status !== 'cancelled' && (
                      <button
                        onClick={() => handleCancelBooking(booking._id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-red)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          alignSelf: 'flex-end',
                          padding: '4px 8px',
                          borderRadius: 'var(--border-radius-sm)',
                          transition: 'var(--transition-smooth)'
                        }}
                        className="btn-cancel"
                      >
                        <XCircle size={14} />
                        <span>Cancel Booking</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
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
        .btn-cancel:hover {
          background-color: rgba(239, 68, 68, 0.08) !important;
        }
      `}</style>
    </div>
  );
};

export default MemberDashboard;
