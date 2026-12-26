import React, { useEffect, useRef, useState } from 'react';
import { IonPage, IonContent, IonIcon, IonRouterLink, useIonRouter, useIonViewWillEnter } from '@ionic/react';
import { arrowForwardOutline, arrowDownOutline } from 'ionicons/icons';
import { CONDITIONS, RULES, SYMPTOM_IDS } from '../engine/index.ts';
import Logo from '../components/Logo';
import '../theme/landing.css';

const NAMES = CONDITIONS.map((c) => c.name);
const STRIPS = [NAMES.slice(0, NAMES.length / 2), NAMES.slice(NAMES.length / 2)];
const FACTS = [[CONDITIONS.length, 'Conditions with NHS sources'], [RULES.length, 'Danger checks, run first'], [SYMPTOM_IDS.length, 'Symptoms it understands'], ['100%', 'Free, and works offline']] as const;

const Landing: React.FC = () => {
  const router = useIonRouter();
  useIonViewWillEnter(() => { document.title = 'Diagnex: know what your body is telling you'; });
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStatsVisible(true);
        }
      },
      { threshold: 0.1 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);


  return (
    <IonPage>
      <IonContent fullscreen style={{ '--background': '#FFF5F7' }}>
        
        <div className="landing-bg">
          <div className="blob-1"></div>
          <div className="blob-2"></div>
          
          <div className="hero-content">
            <div style={{ flex: 1, paddingRight: '20px' }}>
              <div style={{ display: 'inline-block', background: '#FADADD', color: 'var(--coral-text)', borderRadius: '50px', padding: '6px 16px', fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: 600, marginBottom: '24px' }}>
                🔬 Private Symptom Checker
              </div>
              
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(48px, 8vw, 72px)', fontWeight: 700, color: '#1A1A1A', lineHeight: 1.1, margin: '0 0 24px 0' }}>
                <span style={{ display: 'block' }}>Know what your</span>
                <span style={{ display: 'block', paddingLeft: '5%' }}>body is</span>
                <span style={{ display: 'block', paddingLeft: '10%' }}>telling you.</span>
              </h1>
              
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '18px', color: '#6B6B6B', maxWidth: '420px', lineHeight: 1.6, marginBottom: '40px' }}>
                Describe your symptoms and see how soon to get help, what it could be, and what to watch for. Completely free, no account needed.
              </p>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
                <button 
                  className="pill"
                  onClick={() => router.push('/home')}
                  style={{ background: '#E85A5A', color: 'white', border: 'none', borderRadius: '50px', padding: '16px 36px', fontFamily: 'var(--font-body)', fontSize: '18.7px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 8px 32px rgba(232,90,90,0.35)', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s ease' }}
                >
                  Analyze My Symptoms <IonIcon icon={arrowForwardOutline} aria-hidden="true" />
                </button>
                <button 
                  onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
                  style={{ background: 'transparent', color: 'var(--coral-text)', border: '2px solid #F0D6DA', borderRadius: '50px', padding: '16px 36px', fontFamily: 'var(--font-body)', fontSize: '16px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  See How It Works <IonIcon icon={arrowDownOutline} aria-hidden="true" />
                </button>
              </div>
              
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: '#6B6B6B', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span>🔒 Checks stay on your device</span>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#F0D6DA' }}></span>
                <span>⚡ Instant results</span>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#F0D6DA' }}></span>
                <span>🏥 {CONDITIONS.length} conditions</span>
              </div>
            </div>
            
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '60px' }}>
              <div className="floating-card" role="group" aria-label="An example of a result, not yours" style={{ background: 'white', border: '1px solid #F0D6DA', borderRadius: '24px', padding: '24px', boxShadow: '0 24px 48px rgba(232,90,90,0.15)', maxWidth: '340px', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 600, color: '#1A1A1A' }}>Sample result</div>
                  <div style={{ background: '#E6F4EA', color: '#137333', padding: '4px 12px', borderRadius: '50px', fontSize: '12px', fontWeight: 700, fontFamily: 'var(--font-body)' }}>MONITOR AT HOME</div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', marginBottom: '32px' }}>
                  <div style={{ fontSize: '46px', fontFamily: 'var(--font-display)', fontWeight: 700, color: '#1A1A1A', lineHeight: 1.2, whiteSpace: 'nowrap' }}>Common cold</div>
                  <div style={{ fontFamily: 'var(--font-body)', color: '#6B6B6B', fontSize: '14px' }}>Fits well</div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <div style={{ flex: 1, background: '#FFF5F7', padding: '12px', borderRadius: '12px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--coral-text)', fontSize: '16px' }}>72</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: '#6B6B6B' }}>BPM</div>
                  </div>
                  <div style={{ flex: 1, background: '#FFF5F7', padding: '12px', borderRadius: '12px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--coral-text)', fontSize: '16px' }}>98%</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: '#6B6B6B' }}>SpO₂</div>
                  </div>
                  <div style={{ flex: 1, background: '#FFF5F7', padding: '12px', borderRadius: '12px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--coral-text)', fontSize: '16px' }}>36.6°</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: '#6B6B6B' }}>Temp</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* STATS SECTION */}
        <div ref={statsRef} style={{ background: '#FFFFFF', padding: '80px 24px', borderBottom: '1px solid #F0D6DA' }}>
          <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px', textAlign: 'center' }}>
            {FACTS.map(([n, label]) => (
              <div key={label}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '56px', fontWeight: 700, color: '#E85A5A' }}>{statsVisible ? n : '0'}</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* HOW IT WORKS */}
        <div id="how-it-works" style={{ background: '#FFF5F7', padding: '80px 24px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '40px', fontWeight: 700, color: '#1A1A1A', textAlign: 'center', marginBottom: '60px' }}>How Diagnex Works</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '24px' }}>
              <div style={{ background: 'white', border: '1px solid #F0D6DA', borderRadius: '20px', padding: '32px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-10px', right: '10px', fontFamily: 'var(--font-display)', fontSize: '120px', fontWeight: 700, color: '#FADADD', zIndex: 0, opacity: 0.5, lineHeight: 1 }}>1</div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h3 style={{ fontFamily: 'var(--font-body)', fontSize: '20px', fontWeight: 700, color: '#1A1A1A', marginBottom: '12px' }}>📝 Describe Symptoms</h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', lineHeight: 1.6 }}>Type what you feel in plain English, or tap it. Diagnex knows {SYMPTOM_IDS.length} symptoms, and it understands “no fever”.</p>
                </div>
              </div>
              
              <div style={{ background: 'white', border: '1px solid #F0D6DA', borderRadius: '20px', padding: '32px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-10px', right: '10px', fontFamily: 'var(--font-display)', fontSize: '120px', fontWeight: 700, color: '#FADADD', zIndex: 0, opacity: 0.5, lineHeight: 1 }}>2</div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h3 style={{ fontFamily: 'var(--font-body)', fontSize: '20px', fontWeight: 700, color: '#1A1A1A', marginBottom: '12px' }}>🔬 Danger Signs First</h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', lineHeight: 1.6 }}>{RULES.length} fixed rules look for signs that need help now. Then your symptoms are compared with {CONDITIONS.length} conditions.</p>
                </div>
              </div>
              
              <div style={{ background: 'white', border: '1px solid #F0D6DA', borderRadius: '20px', padding: '32px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-10px', right: '10px', fontFamily: 'var(--font-display)', fontSize: '120px', fontWeight: 700, color: '#FADADD', zIndex: 0, opacity: 0.5, lineHeight: 1 }}>3</div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h3 style={{ fontFamily: 'var(--font-body)', fontSize: '20px', fontWeight: 700, color: '#1A1A1A', marginBottom: '12px' }}>📊 See What to Do</h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', lineHeight: 1.6 }}>See how soon to get help, which conditions fit and why, with a source for each one.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* DISEASE PREVIEW */}
        <div style={{ background: '#FFFFFF', padding: '80px 0', overflow: 'hidden' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 700, color: '#1A1A1A', textAlign: 'center', marginBottom: '40px' }}>What Diagnex Knows About</h2>
          
          {STRIPS.map((names, row) => (
            <div key={row} className="marquee-container" style={row ? { marginTop: '16px' } : undefined}>
              <div className={`marquee-content ${row ? 'reverse' : ''}`}>
                {[0, 1].map((copy) => <span key={copy} aria-hidden={copy === 1}>{names.map((d) => <span key={d} className="strip-pill">{d}</span>)}</span>)}
              </div>
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <div style={{ background: '#1A1A1A', color: 'white', padding: '60px 24px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 700, marginBottom: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}><Logo size={36} small="#FADADD" large="#FF8A80" />Diagnex</div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#A0A0A0', maxWidth: '400px', margin: '0 auto 8px auto' }}>Not a substitute for professional medical advice. In an emergency, call your local emergency number.</p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#A0A0A0' }}>Made with ❤️ for better health awareness</p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}><IonRouterLink routerLink="/about" style={{ color: '#FADADD', textDecoration: 'underline' }}>How it works, limits and sources</IonRouterLink></p>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Landing;
