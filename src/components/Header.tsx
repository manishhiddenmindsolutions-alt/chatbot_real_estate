import { Home, Compass, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  webhookConnected: boolean;
}

export const Header: React.FC<HeaderProps> = ({ webhookConnected }) => {
  return (
    <header style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--glass-border)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 4px 20px rgba(148, 163, 184, 0.05)'
    }}>
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-indigo))',
          color: '#ffffff',
          padding: '10px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)'
        }}>
          <Home size={22} color="#ffffff" />
        </div>
        <div>
          <span style={{ 
            fontSize: 'clamp(0.95rem, 3.5vw, 1.25rem)', 
            fontWeight: 800, 
            letterSpacing: '-0.5px',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
            display: 'block',
            lineHeight: 1.1
          }}>
            HMS <span style={{ color: 'var(--accent-indigo)' }}>Property Dealer</span>
          </span>
          <span style={{ 
            fontSize: 'clamp(0.55rem, 2vw, 0.62rem)', 
            fontWeight: 700, 
            color: 'var(--text-muted)', 
            letterSpacing: '1px',
            textTransform: 'uppercase',
            display: 'block',
            marginTop: '2px'
          }}>
            Smarter Property Portal
          </span>
        </div>
      </div>

      {/* Navigation menu */}
      <nav style={{
        display: 'flex',
        gap: '24px',
        alignItems: 'center'
      }} className="support-desk-indicator">
        <a href="#" style={{ textDecoration: 'none', color: 'var(--accent-indigo)', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Compass size={15} />
          Explore
        </a>
        <a href="#listings" style={{ textDecoration: 'none', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', transition: 'var(--transition-smooth)' }} onMouseOver={(e) => e.currentTarget.style.color = 'var(--accent-blue)'} onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}>
          Featured Listings
        </a>
        <a href="#" style={{ textDecoration: 'none', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', transition: 'var(--transition-smooth)' }} onMouseOver={(e) => e.currentTarget.style.color = 'var(--accent-blue)'} onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}>
          About RAG R&D
        </a>
      </nav>

      {/* Status indicators */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Webhook Connection Indicator */}
        <div 
          className="ai-status-indicator"
          style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--glass-border)',
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.78rem',
            fontWeight: 700,
            color: 'var(--text-secondary)',
            transition: 'var(--transition-smooth)'
          }}
        >
          <span 
            className="pulse-active"
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: webhookConnected ? 'var(--accent-emerald)' : 'var(--accent-rose)',
              display: 'inline-block',
              flexShrink: 0
            }}
          />
          <span className="status-text" style={{ whiteSpace: 'nowrap' }}>
            {webhookConnected ? 'AI Advisor Active' : 'RAG Simulation Online'}
          </span>
        </div>

        {/* 24/7 Support Desk */}
        <div 
          className="verified-badge-indicator"
          style={{
            background: 'var(--bg-tertiary)',
            color: 'var(--accent-indigo)',
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.78rem',
            fontWeight: 800,
            transition: 'var(--transition-smooth)'
          }}
        >
          <ShieldCheck size={14} color="var(--accent-indigo)" style={{ flexShrink: 0 }} />
          <span className="verified-text" style={{ whiteSpace: 'nowrap' }}>24/7 Verified listings</span>
        </div>
      </div>
    </header>
  );
};
