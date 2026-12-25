import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { Users, CreditCard, DollarSign, Calendar, RefreshCw, Trash2, Plus, ShieldAlert, Award } from 'lucide-react';

const AdminDashboard = () => {
  const { API_URL } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats');

  // Form states for adding plan
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState('');
  const [planDuration, setPlanDuration] = useState('');
  const [planFeatures, setPlanFeatures] = useState('');
  const [planMsg, setPlanMsg] = useState('');

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/admin/stats`);
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch admin stats:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API_URL}/admin/users`);
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      console.error('Failed to fetch user lists:', err);
    }
  };

  const fetchPlans = async () => {
    try {
      const res = await axios.get(`${API_URL}/memberships`);
      if (res.data.success) {
        setPlans(res.data.plans);
      }
    } catch (err) {
      console.error('Failed to fetch plans:', err);
    }
  };

  const refreshAll = async () => {
    setLoading(true);
    await Promise.all([fetchStats(), fetchUsers(), fetchPlans()]);
    setLoading(false);
  };

  useEffect(() => {
    refreshAll();
  }, [API_URL]);

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Are you sure you want to change this user's role to '${newRole}'? This will sync their associated profiles.`)) return;
    try {
      const res = await axios.put(`${API_URL}/admin/users/${userId}/role`, { role: newRole });
      if (res.data.success) {
        alert(res.data.message);
        refreshAll();
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Role change failed');
    }
  };

  const handleAddPlan = async (e) => {
    e.preventDefault();
    setPlanMsg('');

    if (!planName || !planPrice || !planDuration) {
      setPlanMsg('Please fill in name, price, and duration');
      return;
    }

    const featuresArray = planFeatures
      .split(',')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    try {
      const res = await axios.post(`${API_URL}/memberships`, {
        name: planName,
        price: Number(planPrice),
        duration: Number(planDuration),
        features: featuresArray
      });

      if (res.data.success) {
        setPlanMsg('Membership plan created successfully!');
        setPlanName('');
        setPlanPrice('');
        setPlanDuration('');
        setPlanFeatures('');
        fetchPlans();
        fetchStats();
      }
    } catch (err) {
      console.error(err);
      setPlanMsg(err.response?.data?.message || 'Failed to create plan');
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this membership plan?')) return;
    try {
      const res = await axios.delete(`${API_URL}/memberships/${planId}`);
      if (res.data.success) {
        fetchPlans();
        fetchStats();
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', gap: '8px' }}>
        <RefreshCw size={24} className="spin-animation" color="var(--primary)" />
        <span>Loading Admin Console...</span>
        <style>{`.spin-animation { animation: spin 1s linear infinite; } @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      {/* Header welcome */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Admin <span className="text-gradient">Dashboard</span></h1>
          <p style={{ color: 'var(--text-secondary)' }}>Central management console. Inspect earnings, adjust user accounts, and update gym plans.</p>
        </div>
        <button onClick={refreshAll} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <RefreshCw size={16} />
          <span>Refresh Console</span>
        </button>
      </div>

      {/* Widgets Summary */}
      <div className="grid-cols-4" style={{ marginBottom: '40px' }}>
        <StatCard
          title="Total Earnings"
          value={`$${stats?.totalRevenue.toFixed(2) || '0.00'}`}
          icon={DollarSign}
          color="var(--accent-green)"
          trend="Lifetime subscriptions"
        />
        <StatCard
          title="Active Members"
          value={`${stats?.activeMembers || 0}`}
          icon={Users}
          color="var(--accent-cyan)"
          trend={`Out of ${stats?.totalMembers || 0} total registered`}
        />
        <StatCard
          title="Licensed Coaches"
          value={`${stats?.totalTrainers || 0}`}
          icon={Award}
          color="var(--accent-purple)"
          trend="Role assigned trainers"
        />
        <StatCard
          title="Gym Bookings"
          value={`${stats?.bookings.total || 0}`}
          icon={Calendar}
          color="var(--accent-yellow)"
          trend={`${stats?.bookings.pending || 0} pending sessions`}
        />
      </div>

      {/* Nav Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border-light)',
        marginBottom: '32px',
        gap: '24px'
      }}>
        <button
          onClick={() => setActiveTab('stats')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'stats' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '1.05rem',
            padding: '12px 4px',
            borderBottom: activeTab === 'stats' ? '3px solid var(--primary)' : '3px solid transparent',
            cursor: 'pointer',
            transition: 'var(--transition-smooth)'
          }}
        >
          Overview Statistics
        </button>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'users' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '1.05rem',
            padding: '12px 4px',
            borderBottom: activeTab === 'users' ? '3px solid var(--primary)' : '3px solid transparent',
            cursor: 'pointer',
            transition: 'var(--transition-smooth)'
          }}
        >
          Manage Users
        </button>
        <button
          onClick={() => setActiveTab('plans')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'plans' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '1.05rem',
            padding: '12px 4px',
            borderBottom: activeTab === 'plans' ? '3px solid var(--primary)' : '3px solid transparent',
            cursor: 'pointer',
            transition: 'var(--transition-smooth)'
          }}
        >
          Membership Plans
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'stats' && (
        <div className="grid-cols-2" style={{ gap: '32px', alignItems: 'start' }}>
          {/* Recent Payments */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <DollarSign size={20} color="var(--accent-green)" />
              <span>Recent Subscriptions Purchased</span>
            </h3>
            {stats?.recentPayments.length === 0 ? (
              <div style={{ color: 'var(--text-secondary)', padding: '24px 0', textAlign: 'center' }}>No transactions recorded.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {stats?.recentPayments.map((p) => (
                  <div key={p._id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--border-radius-sm)',
                    backgroundColor: 'rgba(255,255,255,0.01)'
                  }}>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.95rem' }}>{p.memberName}</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.planName} • {new Date(p.paymentDate).toLocaleDateString()}</span>
                    </div>
                    <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>+${p.amount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Bookings */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={20} color="var(--accent-cyan)" />
              <span>Recent Trainer Sessions</span>
            </h3>
            {stats?.recentBookings.length === 0 ? (
              <div style={{ color: 'var(--text-secondary)', padding: '24px 0', textAlign: 'center' }}>No sessions registered.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {stats?.recentBookings.map((b) => (
                  <div key={b._id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--border-radius-sm)',
                    backgroundColor: 'rgba(255,255,255,0.01)'
                  }}>
                    <div>
                      <span style={{ fontSize: '0.92rem', display: 'block' }}>
                        Member: <strong>{b.memberName}</strong> ➔ Trainer: <strong>{b.trainerName}</strong>
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>📅 {b.date} • ⏰ {b.timeSlot}</span>
                    </div>
                    <span className={`badge badge-${b.status}`}>{b.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="glass-panel" style={{ padding: '32px', overflowX: 'auto' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>FitZone User Database</h3>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Adjust Credentials Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge badge-${u.role === 'admin' ? 'failed' : u.role === 'trainer' ? 'pending' : 'active'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>
                    <select
                      className="form-input"
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      style={{
                        padding: '6px 12px',
                        fontSize: '0.85rem',
                        width: 'auto',
                        background: 'rgba(0,0,0,0.3)',
                        borderRadius: 'var(--border-radius-sm)'
                      }}
                    >
                      <option value="member">Member</option>
                      <option value="trainer">Trainer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="grid-cols-3" style={{ alignItems: 'start' }}>
          {/* Create Plan Form */}
          <div className="glass-panel" style={{ padding: '32px', gridColumn: 'span 1' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Plus size={20} color="var(--primary)" />
              <span>Create Gym Plan</span>
            </h3>

            {planMsg && (
              <div style={{
                padding: '10px',
                backgroundColor: 'rgba(6, 182, 212, 0.1)',
                border: '1px solid rgba(6, 182, 212, 0.3)',
                color: 'var(--primary)',
                borderRadius: 'var(--border-radius-sm)',
                marginBottom: '20px',
                fontSize: '0.85rem'
              }}>
                {planMsg}
              </div>
            )}

            <form onSubmit={handleAddPlan} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Plan Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="e.g. Bronze Cardio Monthly"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Price ($ USD)</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-input"
                  value={planPrice}
                  onChange={(e) => setPlanPrice(e.target.value)}
                  placeholder="e.g. 19.99"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Duration (Months)</label>
                <input
                  type="number"
                  className="form-input"
                  value={planDuration}
                  onChange={(e) => setPlanDuration(e.target.value)}
                  placeholder="e.g. 1"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Features (comma-separated list)</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={planFeatures}
                  onChange={(e) => setPlanFeatures(e.target.value)}
                  placeholder="Cardio access, Locker access, 1 coaching evaluation..."
                  style={{ resize: 'none' }}
                />
              </div>

              <button type="submit" className="glow-btn" style={{ width: '100%', padding: '12px' }}>
                Create Membership Plan
              </button>
            </form>
          </div>

          {/* Active Plans list */}
          <div className="glass-panel" style={{ padding: '32px', gridColumn: 'span 2' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Active Membership Offerings</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {plans.map((p) => (
                <div key={p._id} className="glass-panel" style={{
                  padding: '20px',
                  backgroundColor: 'rgba(255,255,255,0.01)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <strong style={{ fontSize: '1.1rem', display: 'block' }}>{p.name}</strong>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      ${p.price} USD / {p.duration} Month{p.duration > 1 ? 's' : ''}
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                      {p.features.map((f, i) => (
                        <span key={i} className="badge badge-active" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                          ✓ {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeletePlan(p._id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-red)',
                      cursor: 'pointer',
                      padding: '8px',
                      borderRadius: 'var(--border-radius-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid rgba(239,68,68,0.2)',
                      transition: 'var(--transition-smooth)'
                    }}
                    className="btn-delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .btn-delete:hover {
          background-color: rgba(239, 68, 68, 0.1) !important;
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
