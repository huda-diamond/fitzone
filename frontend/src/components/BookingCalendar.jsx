import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar as CalendarIcon, Clock, User as UserIcon, MessageSquare, AlertCircle } from 'lucide-react';

const BookingCalendar = ({ API_URL, onBookingSuccess }) => {
  const [trainers, setTrainers] = useState([]);
  const [selectedTrainer, setSelectedTrainer] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const timeSlots = [
    '08:00 AM - 09:00 AM',
    '09:00 AM - 10:00 AM',
    '10:00 AM - 11:00 AM',
    '11:00 AM - 12:00 PM',
    '02:00 PM - 03:00 PM',
    '03:00 PM - 04:00 PM',
    '04:00 PM - 05:00 PM',
    '05:00 PM - 06:00 PM'
  ];

  // Fetch trainers
  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        const res = await axios.get(`${API_URL}/trainers`);
        if (res.data.success) {
          setTrainers(res.data.trainers);
        }
      } catch (err) {
        console.error('Failed to fetch trainers list:', err);
      }
    };
    fetchTrainers();
  }, [API_URL]);

  // Set min date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    setDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedTrainer) {
      setError('Please select a trainer');
      return;
    }
    if (!date) {
      setError('Please select a date');
      return;
    }
    if (!timeSlot) {
      setError('Please select a time slot');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/bookings`, {
        trainerId: selectedTrainer,
        date,
        timeSlot,
        notes
      });

      if (res.data.success) {
        setSuccess('Booking request sent successfully! Waiting for trainer confirmation.');
        setNotes('');
        setTimeSlot('');
        if (onBookingSuccess) {
          onBookingSuccess();
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to book session. Ensure you have an active membership and no schedule conflicts.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '32px' }}>
      <h3 style={{ fontSize: '1.4rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <CalendarIcon color="var(--primary)" />
        <span>Book a Personal Training Session</span>
      </h3>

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
          marginBottom: '20px',
          fontSize: '0.9rem'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          color: 'var(--accent-green)',
          borderRadius: 'var(--border-radius-sm)',
          marginBottom: '20px',
          fontSize: '0.9rem'
        }}>
          {success}
        </div>
      )}

      <form onSubmit={handleBooking} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Trainer selection */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <UserIcon size={16} />
            <span>Select Trainer</span>
          </label>
          <select
            className="form-input"
            value={selectedTrainer}
            onChange={(e) => setSelectedTrainer(e.target.value)}
            style={{ background: 'rgba(0,0,0,0.4)' }}
          >
            <option value="">-- Choose a Trainer --</option>
            {trainers.map((t) => (
              <option key={t.user._id} value={t.user._id}>
                {t.user.name} ({t.specialization}) - Rating: {t.rating}★
              </option>
            ))}
          </select>
        </div>

        <div className="grid-cols-2" style={{ gap: '20px' }}>
          {/* Date selection */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CalendarIcon size={16} />
              <span>Select Date</span>
            </label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          {/* Time Slot selection */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} />
              <span>Select Time Slot</span>
            </label>
            <select
              className="form-input"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              style={{ background: 'rgba(0,0,0,0.4)' }}
            >
              <option value="">-- Choose a Time Slot --</option>
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Custom Notes */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MessageSquare size={16} />
            <span>Goals / Special Notes for Trainer</span>
          </label>
          <textarea
            className="form-input"
            rows="3"
            placeholder="E.g., Focus on legs, recovering from wrist strain..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{ resize: 'none' }}
          ></textarea>
        </div>

        <button
          type="submit"
          className="glow-btn"
          disabled={loading}
          style={{ width: '100%', padding: '14px', fontSize: '1rem', marginTop: '10px' }}
        >
          {loading ? 'Processing Bookings...' : 'Request Personal Training Session'}
        </button>
      </form>
    </div>
  );
};

export default BookingCalendar;
