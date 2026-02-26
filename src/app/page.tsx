export default function Home() {
  return (
    <div style={{ minHeight: '100vh', background: '#0f172a' }}>
      {/* Nav */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 28 }}>🔧</span>
          <span style={{ fontSize: 22, fontWeight: 800, color: 'white' }}>RepairTrack</span>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <a href="#features" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: 15 }}>Features</a>
          <a href="#pricing" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: 15 }}>Pricing</a>
          <a href="#demo" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: 15 }}>Demo</a>
          <a href="/dashboard" style={{ background: '#3b82f6', color: 'white', padding: '10px 20px', borderRadius: 8, textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>Dashboard →</a>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ textAlign: 'center', padding: '80px 20px 60px', maxWidth: 800, margin: '0 auto' }}>
        <div style={{ display: 'inline-block', background: '#1e3a5f', borderRadius: 20, padding: '6px 16px', marginBottom: 20 }}>
          <span style={{ color: '#60a5fa', fontSize: 13, fontWeight: 600 }}>🎯 Built for repair shops, not enterprise</span>
        </div>
        <h1 style={{ fontSize: 52, fontWeight: 800, color: 'white', lineHeight: 1.1, margin: '0 0 20px' }}>
          Stop answering <span style={{ color: '#3b82f6' }}>&quot;Is it ready yet?&quot;</span> calls
        </h1>
        <p style={{ fontSize: 20, color: '#94a3b8', maxWidth: 600, margin: '0 auto 32px', lineHeight: 1.6 }}>
          Give customers a live tracking link — like a pizza tracker, but for their repair. 
          Plus see which jobs actually make you money.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="/dashboard" style={{ background: '#3b82f6', color: 'white', padding: '14px 32px', borderRadius: 10, textDecoration: 'none', fontSize: 16, fontWeight: 700 }}>Start Free →</a>
          <a href="#demo" style={{ background: 'transparent', color: '#3b82f6', padding: '14px 32px', borderRadius: 10, textDecoration: 'none', fontSize: 16, fontWeight: 600, border: '2px solid #3b82f6' }}>See Demo</a>
        </div>
        <p style={{ color: '#64748b', fontSize: 13, marginTop: 12 }}>No credit card required · 10 jobs free forever</p>
      </section>

      {/* Social Proof */}
      <section style={{ textAlign: 'center', padding: '40px 20px', borderTop: '1px solid #1e293b', borderBottom: '1px solid #1e293b' }}>
        <p style={{ color: '#475569', fontSize: 14, letterSpacing: 1 }}>TRUSTED BY INDEPENDENT REPAIR SHOPS</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 48, marginTop: 16, flexWrap: 'wrap' }}>
          {['🚗 Auto Shops', '📱 Phone Repair', '🧰 Appliance Repair', '🚲 Bike Shops', '💻 Computer Repair'].map(t => (
            <span key={t} style={{ color: '#64748b', fontSize: 15, fontWeight: 500 }}>{t}</span>
          ))}
        </div>
      </section>

      {/* Pain Points */}
      <section style={{ padding: '80px 20px', maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 800, color: 'white', marginBottom: 48 }}>The problems you know too well</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          {[
            { emoji: '📞', title: '20+ "Is it ready?" calls a day', desc: 'Each one interrupts your work. A tracking link eliminates 90% of status calls.' },
            { emoji: '📊', title: 'No idea which jobs are profitable', desc: 'You\'re busy all day but margins are thin. See exactly which repair types make money.' },
            { emoji: '💸', title: 'ShopMonkey wants $199/month', desc: 'Enterprise tools cost enterprise prices. You need the 20% of features that do 80% of the work.' },
          ].map(p => (
            <div key={p.title} style={{ background: '#1e293b', borderRadius: 16, padding: 28 }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>{p.emoji}</div>
              <h3 style={{ color: 'white', fontSize: 18, fontWeight: 700, margin: '0 0 8px' }}>{p.title}</h3>
              <p style={{ color: '#94a3b8', fontSize: 15, margin: 0, lineHeight: 1.6 }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '80px 20px', maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 800, color: 'white', marginBottom: 16 }}>Two killer features</h2>
        <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: 48, fontSize: 17 }}>Not 50 features you&apos;ll never use. Two that change your business.</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 32 }}>
          <div style={{ background: 'linear-gradient(135deg, #1e3a5f, #1e293b)', borderRadius: 20, padding: 36 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📍</div>
            <h3 style={{ color: 'white', fontSize: 22, fontWeight: 700, margin: '0 0 12px' }}>Customer Tracking Portal</h3>
            <p style={{ color: '#94a3b8', fontSize: 15, lineHeight: 1.7 }}>
              Every repair gets a unique tracking link. Customer sees: Checked In → Diagnosing → Waiting for Parts → In Repair → Quality Check → Ready for Pickup. 
              Just like tracking a package. <strong style={{ color: '#60a5fa' }}>Eliminates &quot;is it ready?&quot; calls.</strong>
            </p>
            <div style={{ marginTop: 20, background: '#0f172a', borderRadius: 12, padding: 20 }}>
              <p style={{ color: '#64748b', fontSize: 12, margin: '0 0 8px' }}>EXAMPLE TRACKING LINK:</p>
              <p style={{ color: '#60a5fa', fontSize: 14, margin: 0, fontFamily: 'monospace' }}>repairtrack.com/track/a1b2c3d4</p>
            </div>
          </div>
          
          <div style={{ background: 'linear-gradient(135deg, #1a3b2f, #1e293b)', borderRadius: 20, padding: 36 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>💰</div>
            <h3 style={{ color: 'white', fontSize: 22, fontWeight: 700, margin: '0 0 12px' }}>Profit Analysis by Job Type</h3>
            <p style={{ color: '#94a3b8', fontSize: 15, lineHeight: 1.7 }}>
              See which repairs are ⭐ Stars (high profit, high demand), 🧩 Puzzles (profitable but rare), 🐴 Workhorses (busy but thin margin), 
              or 🐕 Dogs (drop these). <strong style={{ color: '#34d399' }}>Know where to focus your business.</strong>
            </p>
            <div style={{ marginTop: 20, background: '#0f172a', borderRadius: 12, padding: 20 }}>
              <p style={{ color: '#64748b', fontSize: 12, margin: '0 0 8px' }}>EXAMPLE INSIGHT:</p>
              <p style={{ color: '#34d399', fontSize: 14, margin: 0 }}>⭐ Screen Replacements: $127 avg profit, 43% margin</p>
              <p style={{ color: '#f59e0b', fontSize: 14, margin: '4px 0 0' }}>🐴 Battery Swaps: $18 avg profit, 12% margin</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" style={{ padding: '80px 20px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 800, color: 'white', marginBottom: 8 }}>Simple pricing</h2>
        <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: 48, fontSize: 17 }}>Not $199/mo. Not even close.</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24 }}>
          {[
            { name: 'Free', price: '$0', period: 'forever', features: ['10 active jobs', '1 technician', 'Customer tracking links', 'Basic profit view'], cta: 'Start Free', highlight: false },
            { name: 'Pro', price: '$19', period: '/month', features: ['Unlimited jobs', '5 technicians', 'Full profit analysis', 'Priority support', 'Custom branding', 'SMS notifications'], cta: 'Start Free Trial', highlight: true },
            { name: 'Shop', price: '$39', period: '/month', features: ['Everything in Pro', 'Unlimited technicians', 'Multi-location', 'API access', 'White-label tracker', 'Phone support'], cta: 'Contact Us', highlight: false },
          ].map(p => (
            <div key={p.name} style={{
              background: p.highlight ? 'linear-gradient(135deg, #1e40af, #3b82f6)' : '#1e293b',
              borderRadius: 20, padding: 32,
              border: p.highlight ? '2px solid #60a5fa' : '1px solid #334155',
              transform: p.highlight ? 'scale(1.05)' : 'none',
            }}>
              <h3 style={{ color: p.highlight ? '#bfdbfe' : '#94a3b8', fontSize: 14, fontWeight: 600, letterSpacing: 1, margin: '0 0 8px' }}>{p.name.toUpperCase()}</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 24 }}>
                <span style={{ fontSize: 44, fontWeight: 800, color: 'white' }}>{p.price}</span>
                <span style={{ color: '#94a3b8', fontSize: 16 }}>{p.period}</span>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px' }}>
                {p.features.map(f => (
                  <li key={f} style={{ color: p.highlight ? '#e0f2fe' : '#94a3b8', fontSize: 14, padding: '6px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: '#22c55e' }}>✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="/dashboard" style={{
                display: 'block', textAlign: 'center', padding: '12px 24px', borderRadius: 10,
                background: p.highlight ? 'white' : '#334155',
                color: p.highlight ? '#1e40af' : '#e2e8f0',
                textDecoration: 'none', fontWeight: 700, fontSize: 15,
              }}>{p.cta}</a>
            </div>
          ))}
        </div>
        
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <p style={{ color: '#64748b', fontSize: 15 }}>
            Compare: ShopMonkey <s style={{ color: '#475569' }}>$199/mo</s> · Tekmetric <s style={{ color: '#475569' }}>$199/mo</s> · RepairDesk <s style={{ color: '#475569' }}>$99/mo</s>
          </p>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 36, fontWeight: 800, color: 'white', marginBottom: 16 }}>Stop losing time to status calls</h2>
        <p style={{ color: '#94a3b8', fontSize: 18, marginBottom: 32 }}>Set up in 5 minutes. First 10 jobs are free. No credit card.</p>
        <a href="/dashboard" style={{ background: '#3b82f6', color: 'white', padding: '16px 40px', borderRadius: 12, textDecoration: 'none', fontSize: 18, fontWeight: 700 }}>Get Started Free →</a>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid #1e293b', padding: '32px 20px', textAlign: 'center' }}>
        <p style={{ color: '#475569', fontSize: 14 }}>🔧 RepairTrack — Job tracking & profit analysis for repair shops · © 2026</p>
      </footer>
    </div>
  );
}
