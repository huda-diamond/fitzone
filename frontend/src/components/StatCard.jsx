import React from 'react';

const StatCard = ({ title, value, icon: Icon, color = 'var(--primary)', trend }) => {
  return (
    <div className="glass-panel glass-panel-hover" style={{
      padding: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative colored glow on top edge */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        backgroundColor: color,
        boxShadow: `0 0 10px ${color}`
      }}></div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {title}
        </span>
        <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {value}
        </span>
        {trend && (
          <span style={{ fontSize: '0.8rem', color: 'var(--accent-green)', fontWeight: 600 }}>
            {trend}
          </span>
        )}
      </div>

      <div style={{
        background: `rgba(255, 255, 255, 0.03)`,
        padding: '16px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid var(--border-light)',
        color: color,
        boxShadow: `0 0 15px rgba(255, 255, 255, 0.02)`
      }}>
        <Icon size={28} />
      </div>
    </div>
  );
};

export default StatCard;
