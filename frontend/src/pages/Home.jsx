import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Award, ShieldCheck, HeartPulse, ChevronRight, Sparkles, Check, Flame, Trophy } from 'lucide-react';

const Home = () => {
  const { user, token, API_URL, loadUser } = useContext(AuthContext);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [subscribeLoading, setSubscribeLoading] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const navigate = useNavigate();

  // Load plans & trainers
  useEffect(() => {
    const fetchData = async () => {
      try {
        const plansRes = await axios.get(`${API_URL}/memberships`);
        if (plansRes.data.success) setPlans(plansRes.data.plans);

        const trainersRes = await axios.get(`${API_URL}/trainers`);
        if (trainersRes.data.success) setTrainers(trainersRes.data.trainers);
      } catch (err) {
        console.error('Failed to load home page data:', err);
      }
    };
    fetchData();
  }, [API_URL]);

  const handleSubscribe = async (planId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'member') {
      setMessage('Only gym members can subscribe to membership plans.');
      setMessageType('error');
      return;
    }

    setSubscribeLoading(planId);
    setMessage('');
    
    try {
      const res = await axios.post(`${API_URL}/payments`, { planId });
      if (res.data.success) {
        setMessage(`Success! You have purchased the plan. Your membership is now active!`);
        setMessageType('success');
        await loadUser(); // Refresh membership status
        setTimeout(() => {
          navigate('/member');
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Payment processing failed');
      setMessageType('error');
    } finally {
      setSubscribeLoading(null);
    }
  };

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* 1. Hero Section */}
      <section style={{
        position: 'relative',
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
        background: 'radial-gradient(circle at top right, rgba(139, 92, 246, 0.15), transparent 60%)',
        padding: '60px 0'
      }}>
        <div className="container grid-cols-2" style={{ alignItems: 'center', gap: '48px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              backgroundColor: 'rgba(6, 182, 212, 0.1)',
              borderRadius: '9999px',
              border: '1px solid rgba(6, 182, 212, 0.2)',
              width: 'fit-content',
              color: 'var(--primary)',
              fontSize: '0.85rem',
              fontWeight: 600
            }}>
              <Sparkles size={14} />
              <span>THE ULTIMATE FITNESS DESTINATION</span>
            </div>

            <h1 style={{ fontSize: '3.8rem', fontWeight: 800, lineHeight: 1.1 }}>
              FORGE YOUR BODY<br />
              <span className="text-gradient">SHAPE YOUR DESTINY</span>
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', lineHeight: 1.6, maxWidth: '520px' }}>
              FitZone provides a futuristic gym ecosystem combining top-tier equipment, expert trainers, and frictionless member dashboards to accelerate your wellness journey.
            </p>

            <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
              {user ? (
                <Link to={user.role === 'admin' ? '/admin' : user.role === 'trainer' ? '/trainer' : '/member'} className="glow-btn" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span>Go to Dashboard</span>
                  <ChevronRight size={18} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="glow-btn" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span>Get Started</span>
                    <ChevronRight size={18} />
                  </Link>
                  <a href="#plans" className="btn-secondary" style={{ display: 'inline-block' }}>
                    View Membership Pricing
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Hero Banner Image */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="glass-panel" style={{
              padding: '8px',
              borderRadius: 'var(--border-radius-lg)',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
              border: '1px solid var(--border-light)',
              maxWidth: '100%'
            }}>
              <img
                src="/images/fitzone_hero.jpg"
                alt="FitZone Gym Interior"
                style={{
                  width: '100%',
                  borderRadius: '16px',
                  display: 'block',
                  objectFit: 'cover',
                  boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Message notification */}
      {message && (
        <div className="container" style={{ margin: '20px auto 0 auto' }}>
          <div style={{
            padding: '16px',
            backgroundColor: messageType === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${messageType === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            color: messageType === 'success' ? 'var(--accent-green)' : 'var(--accent-red)',
            borderRadius: 'var(--border-radius-sm)',
            textAlign: 'center',
            fontSize: '1rem',
            fontWeight: 500
          }}>
            {message}
          </div>
        </div>
      )}

      {/* 2. Core Value Cards */}
      <section style={{ padding: '80px 0', backgroundColor: 'rgba(255, 255, 255, 0.01)' }}>
        <div className="container">
          <h2 className="section-title">Why Choose <span className="text-gradient">FitZone?</span></h2>
          <p className="section-subtitle">We design premium solutions to upgrade your workouts.</p>
          
          <div className="grid-cols-3">
            <div className="glass-panel glass-panel-hover" style={{ padding: '36px', textAlign: 'center' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(6, 182, 212, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px auto',
                color: 'var(--accent-cyan)',
                border: '1px solid rgba(6, 182, 212, 0.2)'
              }}>
                <Trophy size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Modern Equipment</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>
                Gain access to cutting edge Olympic weightlifting sets, high-tech treadmills, smart recovery tools, and premium locker services.
              </p>
            </div>

            <div className="glass-panel glass-panel-hover" style={{ padding: '36px', textAlign: 'center' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px auto',
                color: 'var(--accent-purple)',
                border: '1px solid rgba(139, 92, 246, 0.2)'
              }}>
                <Flame size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Certified Trainers</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>
                Schedule personal 1-on-1 coaching slots with our state-licensed fitness coaches specializing in strength, yoga, and rehab.
              </p>
            </div>

            <div className="glass-panel glass-panel-hover" style={{ padding: '36px', textAlign: 'center' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px auto',
                color: 'var(--accent-green)',
                border: '1px solid rgba(16, 185, 129, 0.2)'
              }}>
                <HeartPulse size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Seamless Dashboards</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>
                Book training, monitor billing, track workout notes, and review membership status online inside a central secure member dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Membership Plans Section */}
      <section id="plans" style={{ padding: '80px 0' }}>
        <div className="container">
          <h2 className="section-title">Membership <span className="text-gradient">Plans</span></h2>
          <p className="section-subtitle">Select the membership plan that matches your goals.</p>

          <div className="grid-cols-3">
            {plans.map((plan) => (
              <div key={plan._id} className="glass-panel glass-panel-hover" style={{
                padding: '40px',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative'
              }}>
                {plan.name.toLowerCase().includes('premium') && (
                  <div style={{
                    position: 'absolute',
                    top: '20px',
                    right: '20px',
                    backgroundColor: 'var(--primary)',
                    color: 'black',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    boxShadow: '0 0 10px var(--primary-glow)'
                  }}>
                    POPULAR
                  </div>
                )}
                
                <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{plan.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                  {plan.duration} Month{plan.duration > 1 ? 's' : ''} Membership
                </p>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '32px' }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    ${plan.price}
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    / {plan.duration === 12 ? 'year' : plan.duration === 3 ? 'quarter' : 'month'}
                  </span>
                </div>

                <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--border-light)', marginBottom: '32px' }}></div>

                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px', flex: 1 }}>
                  {plan.features.map((feature, i) => (
                    <li key={i} style={{ display: 'flex', gap: '10px', fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      <Check size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSubscribe(plan._id)}
                  disabled={subscribeLoading === plan._id}
                  className={plan.name.toLowerCase().includes('premium') ? "glow-btn" : "btn-secondary"}
                  style={{ width: '100%', padding: '14px', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}
                >
                  {subscribeLoading === plan._id ? 'Processing...' : user ? 'Subscribe Now' : 'Join and Purchase'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Trainers Showcase */}
      <section style={{ padding: '80px 0', backgroundColor: 'rgba(255, 255, 255, 0.01)', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <h2 className="section-title">Our Expert <span className="text-gradient">Coaches</span></h2>
          <p className="section-subtitle">Dedicated, certified coaches ready to transform your lifestyle.</p>

          <div className="grid-cols-2" style={{ gap: '32px' }}>
            {trainers.map((trainer) => (
              <div key={trainer._id} className="glass-panel" style={{
                padding: '24px',
                display: 'flex',
                gap: '24px',
                alignItems: 'center',
                flexWrap: 'wrap'
              }}>
                <img
                  src={trainer.image || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=400'}
                  alt={trainer.user?.name}
                  style={{
                    width: '120px',
                    height: '120px',
                    borderRadius: 'var(--border-radius-md)',
                    objectFit: 'cover',
                    border: '2px solid var(--border-light)'
                  }}
                />
                
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '220px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.25rem' }}>{trainer.user?.name}</h3>
                    <span style={{
                      color: 'var(--accent-yellow)',
                      fontWeight: '700',
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      ★ {trainer.rating}
                    </span>
                  </div>
                  
                  <span className="badge badge-active" style={{ width: 'fit-content', fontSize: '0.75rem', padding: '2px 10px' }}>
                    {trainer.specialization}
                  </span>
                  
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                    {trainer.bio}
                  </p>

                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    Experience: {trainer.experience} Years
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
