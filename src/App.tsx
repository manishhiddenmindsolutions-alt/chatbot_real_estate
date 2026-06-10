import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PropertyGrid } from './components/PropertyGrid';
import { ChatWidget } from './components/ChatWidget';
import { Building, ShieldCheck, HeartHandshake, PhoneCall, HelpCircle, Activity } from 'lucide-react';
import './App.css';

function App() {
  const [webhookConnected, setWebhookConnected] = useState(true);
  const [openChatTrigger, setOpenChatTrigger] = useState(false);
  const [prefilledPrompt, setPrefilledPrompt] = useState('');

  // Perform a silent background connectivity check on the n8n webhook on startup
  useEffect(() => {
    const testConnection = async () => {
      try {
        await fetch('https://n8n.propwiseai.in/', {
          method: 'HEAD',
          mode: 'no-cors' // Prevent local CORS preflight blocking the health ping
        });
        setWebhookConnected(true);
        console.log("n8n Property Webhook connectivity established.");
      } catch (err) {
        console.warn("n8n Webhook connection ping failed; local RAG simulation is ready as backup.", err);
      }
    };
    testConnection();
  }, []);

  const handleAskQuestion = (prompt: string) => {
    setPrefilledPrompt(prompt);
  };

  const handleAskAboutProperty = (propertyId: string) => {
    setPrefilledPrompt(`Who is the owner of property ID ${propertyId}?`);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
      {/* Premium Header */}
      <Header webhookConnected={webhookConnected} />

      {/* Hero Welcome banner */}
      <Hero 
        onOpenChat={() => setOpenChatTrigger(true)} 
        onAskQuestion={handleAskQuestion} 
      />

      {/* Main Details and Widgets */}
      <main style={{ flex: 1, paddingBottom: '80px' }}>
        
        {/* Features Spotlight */}
        <section id="services" style={{ padding: '20px 24px 40px 24px', maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-indigo)', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
              PROPWISE SERVICE SUITE
            </span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '4px', letterSpacing: '-0.5px' }}>
              Intelligent Real Estate Search
            </h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px'
          }}>
            {/* Service 1 */}
            <div className="glass-panel" style={{ padding: '24px', background: 'var(--bg-secondary)' }}>
              <div style={{ color: 'var(--accent-blue)', marginBottom: '16px' }}><Building size={32} /></div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '8px' }}>RAG Intelligent Finder</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Submit queries in plain English. The advisor scans our vectorized listings and returns matching details in high-end card formats.
              </p>
            </div>

            {/* Service 2 */}
            <div className="glass-panel" style={{ padding: '24px', background: 'var(--bg-secondary)' }}>
              <div style={{ color: 'var(--accent-gold)', marginBottom: '16px' }}><ShieldCheck size={32} /></div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '8px' }}>Verified Title Auditing</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Ensure transaction safety. The AI checks and returns verified owner phone numbers, registry numbers, and active availability status.
              </p>
            </div>

            {/* Service 3 */}
            <div className="glass-panel" style={{ padding: '24px', background: 'var(--bg-secondary)' }}>
              <div style={{ color: 'var(--accent-indigo)', marginBottom: '16px' }}><HeartHandshake size={32} /></div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '8px' }}>Direct Owner Verification</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Cut middleman fees. Connect directly with landlords or sellers. Get instant contact routes with zero registry delays.
              </p>
            </div>
          </div>
        </section>

        {/* Property Grid showcase */}
        <PropertyGrid onAskAboutProperty={handleAskAboutProperty} />

        {/* Live Technical Support Banner */}
        <section style={{ padding: '20px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <div className="glass-panel" style={{
            padding: '32px',
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.04), rgba(79, 70, 229, 0.05))',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '24px'
          }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{
                background: 'rgba(79, 70, 229, 0.08)',
                padding: '12px',
                borderRadius: '50%',
                color: 'var(--accent-indigo)'
              }}>
                <PhoneCall size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Need Expert Registry Assistance?</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Our technical property agents are ready to support your deed transfers.
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={() => handleAskQuestion("What details do I need to register a plot in Fatehpura?")}
                className="btn-secondary"
              >
                <HelpCircle size={16} />
                Deed Registration FAQs
              </button>
              <a 
                href="tel:+18005550177" 
                className="btn-primary" 
                style={{ 
                  background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-indigo))',
                  textDecoration: 'none',
                  color: '#ffffff'
                }}
              >
                Contact Support Desk
              </a>
            </div>
          </div>
        </section>

      </main>

      {/* Floating Chat Widget Overlay */}
      <ChatWidget 
        openTrigger={openChatTrigger}
        setOpenTrigger={setOpenChatTrigger}
        prefilledPrompt={prefilledPrompt}
        clearPrefilledPrompt={() => setPrefilledPrompt('')}
      />

      {/* Premium Footer */}
      <footer style={{
        borderTop: '1px solid var(--glass-border)',
        padding: '30px 24px',
        textAlign: 'center',
        background: '#ffffff'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <Activity size={16} color="var(--accent-indigo)" />
          <span style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '1px', fontFamily: 'var(--font-mono)' }}>
            PROPWISE AI PLATFORM
          </span>
        </div>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} PropWise AI Solutions. Verified n8n Database Pipeline active.
        </p>
      </footer>
    </div>
  );
}

export default App;
