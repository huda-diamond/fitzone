import React from 'react';
import { Dumbbell } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{
      borderTop: '1px solid var(--border-light)',
      padding: '48px 0 24px 0',
      marginTop: 'auto',
      backgroundColor: 'rgba(10, 13, 20, 0.9)',
    }}>
      <div className="container" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '24px',
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.4rem', fontWeight: 800 }}>
          <Dumbbell size={24} color="var(--primary)" />
          <span>FIT<span style={{ color: 'var(--primary)' }}>ZONE</span></span>
        </div>
        
        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', fontSize: '0.9rem', lineHeight: 1.6 }}>
          FitZone is a premium gym membership and training facility. We provide modern workout tools, certified personal coaching, and customized nutrition guidance.
        </p>

        <div style={{
          width: '100%',
          maxWidth: '300px',
          height: '1px',
          backgroundColor: 'var(--border-light)'
        }}></div>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} FitZone Gym. All rights reserved. Created for Fullstack Bootcamp 2026.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
