import React from 'react';
import { Home, HelpCircle } from 'lucide-react';
import type { Property } from '../services/agentService';

interface PropertyGridProps {
  onAskAboutProperty: (propertyId: string) => void;
}

// Full mockup database representing the Fatehpura dataset
export const mockProperties: Property[] = [
  {
    "Property ID": "UD001",
    "Location": "Fatehpura",
    "Property Type": "Apartment",
    "Bedrooms": 3,
    "Bathrooms": 3,
    "Area (Sq Ft)": 1050,
    "Price (₹)": 4250000,
    "Owner Name": "Owner 1",
    "Phone": 9876543001,
    "Status": "Available"
  },
  {
    "Property ID": "UD011",
    "Location": "Fatehpura",
    "Property Type": "Villa",
    "Bedrooms": 5,
    "Bathrooms": 4,
    "Area (Sq Ft)": 1550,
    "Price (₹)": 6750000,
    "Owner Name": "Owner 11",
    "Phone": 9876543011,
    "Status": "Sold"
  },
  {
    "Property ID": "UD021",
    "Location": "Fatehpura",
    "Property Type": "Plot",
    "Bedrooms": 3,
    "Bathrooms": 2,
    "Area (Sq Ft)": 2050,
    "Price (₹)": 9250000,
    "Owner Name": "Owner 21",
    "Phone": 9876543021,
    "Status": "Rented"
  },
  {
    "Property ID": "UD031",
    "Location": "Fatehpura",
    "Property Type": "Penthouse",
    "Bedrooms": 4,
    "Bathrooms": 4,
    "Area (Sq Ft)": 2400,
    "Price (₹)": 12500000,
    "Owner Name": "Owner 4",
    "Phone": 9876543004,
    "Status": "Available"
  },
  {
    "Property ID": "UD041",
    "Location": "Fatehpura",
    "Property Type": "Apartment",
    "Bedrooms": 1,
    "Bathrooms": 1,
    "Area (Sq Ft)": 450,
    "Price (₹)": 1800000,
    "Owner Name": "Owner 8",
    "Phone": 9876543008,
    "Status": "Available"
  },
  {
    "Property ID": "UD051",
    "Location": "Fatehpura",
    "Property Type": "Villa",
    "Bedrooms": 4,
    "Bathrooms": 3,
    "Area (Sq Ft)": 1850,
    "Price (₹)": 7800000,
    "Owner Name": "Owner 15",
    "Phone": 9876543015,
    "Status": "Available"
  }
];

export const formatPrice = (price: number): string => {
  if (price >= 10000000) {
    return `₹ ${(price / 10000000).toFixed(2)} Cr`;
  }
  if (price >= 100000) {
    return `₹ ${(price / 100000).toFixed(2)} Lakhs`;
  }
  return `₹ ${price.toLocaleString('en-IN')}`;
};

export const PropertyGrid: React.FC<PropertyGridProps> = ({ onAskAboutProperty }) => {
  return (
    <section id="listings" style={{ padding: '60px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <span style={{ 
          fontSize: '0.72rem', 
          fontWeight: 800, 
          color: 'var(--accent-indigo)', 
          textTransform: 'uppercase', 
          letterSpacing: '2px',
          display: 'block',
          marginBottom: '4px'
        }}>
          Featured Database Showcase
        </span>
        <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.8px' }}>
          Explore Fatehpura Properties
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '8px', maxWidth: '600px', margin: '8px auto 0 auto' }}>
          Live records matching the n8n RAG system. Click "Ask AI Advisor" on any property to verify ownership or status.
        </p>
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(285px, 1fr))',
        gap: 'clamp(16px, 3vw, 30px)'
      }}>
        {mockProperties.map((prop) => {
          // Status color styles
          let statusBg = 'rgba(16, 185, 129, 0.08)';
          let statusColor = 'var(--accent-emerald)';
          if (prop.Status === 'Sold') {
            statusBg = 'rgba(239, 68, 68, 0.08)';
            statusColor = 'var(--accent-rose)';
          } else if (prop.Status === 'Rented') {
            statusBg = 'rgba(245, 158, 11, 0.08)';
            statusColor = 'var(--accent-amber)';
          }

          return (
            <div 
              key={prop["Property ID"]} 
              className="glass-panel" 
              style={{
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                position: 'relative',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--glass-border)'
              }}
            >
              
              {/* Card Banner Header / Badge Layer */}
              <div style={{
                padding: '20px 20px 10px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{
                  background: 'var(--bg-tertiary)',
                  color: 'var(--accent-indigo)',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  ID: {prop["Property ID"]}
                </span>

                <span style={{
                  background: statusBg,
                  color: statusColor,
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  textTransform: 'uppercase'
                }}>
                  {prop.Status}
                </span>
              </div>

              {/* Property Details */}
              <div style={{ padding: '10px 20px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                
                {/* Title & Type */}
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Home size={18} color="var(--accent-indigo)" />
                    {prop["Property Type"]} in {prop.Location}
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Fatehpura Urban Sector, Udaipur</span>
                </div>

                {/* Grid stats */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 'clamp(4px, 1.5vw, 8px)',
                  background: 'var(--bg-primary)',
                  padding: 'clamp(6px, 2vw, 10px)',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'center',
                  fontSize: 'clamp(0.7rem, 2vw, 0.8rem)',
                  transition: 'var(--transition-smooth)'
                }}>
                  <div>
                    <span style={{ display: 'block', fontSize: 'clamp(0.55rem, 1.8vw, 0.65rem)', color: 'var(--text-muted)', fontWeight: 700 }}>🛏️ BEDS</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{prop.Bedrooms}</span>
                  </div>
                  <div>
                    <span style={{ display: 'block', fontSize: 'clamp(0.55rem, 1.8vw, 0.65rem)', color: 'var(--text-muted)', fontWeight: 700 }}>🚿 BATHS</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{prop.Bathrooms}</span>
                  </div>
                  <div>
                    <span style={{ display: 'block', fontSize: 'clamp(0.55rem, 1.8vw, 0.65rem)', color: 'var(--text-muted)', fontWeight: 700 }}>📐 AREA</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'clamp(0.65rem, 2vw, 0.72rem)' }}>{prop["Area (Sq Ft)"]} sqft</span>
                  </div>
                </div>

                {/* Price tag */}
                <div style={{ margin: '4px 0', borderBottom: '1px dashed var(--bg-tertiary)', paddingBottom: '10px' }}>
                  <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase' }}>Valuation price</span>
                  <span style={{ fontSize: '1.6rem', fontWeight: 850, color: 'var(--accent-indigo)' }}>
                    {formatPrice(prop["Price (₹)"])}
                  </span>
                </div>

                {/* Interactive buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'auto' }}>
                  <button 
                    onClick={() => onAskAboutProperty(prop["Property ID"])}
                    className="btn-secondary"
                    style={{
                      justifyContent: 'center',
                      padding: '10px 16px',
                      fontSize: '0.78rem',
                      border: '1.5px solid var(--accent-indigo)',
                      color: 'var(--accent-indigo)',
                      fontWeight: 700
                    }}
                  >
                    <HelpCircle size={14} />
                    Verify Ownership with AI
                  </button>
                </div>

              </div>

            </div>
          );
        })}
      </div>

    </section>
  );
};
