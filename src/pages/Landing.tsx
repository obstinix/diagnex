import React from 'react';
import { IonPage, IonHeader, IonContent, IonIcon, useIonRouter, useIonViewWillEnter } from '@ionic/react';
import { arrowForwardOutline, arrowDownOutline } from 'ionicons/icons';
import { CONDITIONS, RULES, SYMPTOM_IDS } from '../engine/index.ts';
import BodyPicker from '../components/BodyPicker';
import { Alarm } from '../components/TopBar';
import { useSession } from '../session';
import Logo from '../components/Logo';
import PageLink from '../components/PageLink';
import { Roll, RollNumber } from '../components/Roll';
import Strips from '../components/Strips';
import '../theme/landing.css';

const FACTS = [[CONDITIONS.length, 'Conditions with NHS sources'], [RULES.length, 'Danger checks, run first'], [SYMPTOM_IDS.length, 'Symptoms it understands'], ['100%', 'Free, and works offline']] as const;

const Landing: React.FC = () => {
  const router = useIonRouter(), { now, flip } = useSession(), chosen = SYMPTOM_IDS.filter((id) => now.answers[id] === true).length;
  useIonViewWillEnter(() => { document.title = 'Diagnex: know what your body is telling you'; });
  return (
    <IonPage>
      <IonHeader className="ion-no-border landing-alarm"><Alarm /></IonHeader>
      <IonContent style={{ '--background': '#FFF5F7' }}>
        <PageLink to="/" className="brand landing-brand" aria-label="Diagnex, front page"><Logo className="beat" size={32} />Diagnex</PageLink>
        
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
                  style={{ background: '#E85A5A', color: 'white', border: 'none', borderRadius: '50px', padding: '16px 36px', fontFamily: 'var(--font-body)', fontSize: '18.7px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 8px 32px rgba(232,90,90,0.35)', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Roll>Analyze My Symptoms</Roll> <IonIcon className="go right" icon={arrowForwardOutline} aria-hidden="true" />
                </button>
                <button 
                  className="pill plain"
                  onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
                  style={{ background: 'transparent', color: 'var(--coral-text)', border: '2px solid #F0D6DA', borderRadius: '50px', padding: '16px 36px', fontFamily: 'var(--font-body)', fontSize: '16px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Roll>See How It Works</Roll> <IonIcon className="go down" icon={arrowDownOutline} aria-hidden="true" />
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
              <div data-tilt style={{ maxWidth: '340px', width: '100%', boxShadow: 'none' }} className="tilt-wrap" role="group" tabIndex={0} aria-label="An example of a result, not yours. Drag it, or use the arrow keys, to turn it."><div className="floating-card" style={{ background: 'white', border: '1px solid #F0D6DA', borderRadius: '24px', padding: '24px', boxShadow: '0 24px 48px rgba(232,90,90,0.15)', maxWidth: '340px', width: '100%' }}>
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
              </div></div>
            </div>
          </div>
        </div>

        {/* SECOND SLIDE: THE BODY */}
        <section className="body-slide" aria-labelledby="where">
          <div>
            <h2 id="where">Where does it bother you?</h2>
            <p className="body-lede">Point to it, and pick what you feel. Your choices go with you to the check.</p>
            <BodyPicker answers={now.answers} onToggle={flip}>
              <div className="body-go" aria-live="polite">{chosen > 0 && <button type="button" className="analyze-button" onClick={() => router.push('/home')}><Roll>{`Check ${chosen} symptom${chosen === 1 ? '' : 's'}`}</Roll></button>}</div>
            </BodyPicker>
          </div>
        </section>

        {/* STATS SECTION */}
        <div style={{ background: '#FFFFFF', padding: '80px 24px', borderBottom: '1px solid #F0D6DA' }}>
          <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '40px', textAlign: 'center' }}>
            {FACTS.map(([n, label]) => (
              <div key={label}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '56px', fontWeight: 700, color: '#E85A5A' }}><RollNumber value={String(n)} /></div>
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
              <div data-tilt className="step-card" style={{ background: 'white', border: '1px solid #F0D6DA', borderRadius: '20px', padding: '32px', position: 'relative', overflow: 'hidden' }}>
                <div aria-hidden="true" style={{ position: 'absolute', top: '-10px', right: '10px', fontFamily: 'var(--font-display)', fontSize: '120px', fontWeight: 700, color: '#FADADD', zIndex: 0, opacity: 0.5, lineHeight: 1 }}>1</div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h3 style={{ fontFamily: 'var(--font-body)', fontSize: '20px', fontWeight: 700, color: '#1A1A1A', marginBottom: '12px' }}>📝 Describe Symptoms</h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', lineHeight: 1.6 }}>Type what you feel in plain English, or tap it. Diagnex knows {SYMPTOM_IDS.length} symptoms, and it understands “no fever”.</p>
                </div>
              </div>
              
              <div data-tilt className="step-card" style={{ background: 'white', border: '1px solid #F0D6DA', borderRadius: '20px', padding: '32px', position: 'relative', overflow: 'hidden' }}>
                <div aria-hidden="true" style={{ position: 'absolute', top: '-10px', right: '10px', fontFamily: 'var(--font-display)', fontSize: '120px', fontWeight: 700, color: '#FADADD', zIndex: 0, opacity: 0.5, lineHeight: 1 }}>2</div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h3 style={{ fontFamily: 'var(--font-body)', fontSize: '20px', fontWeight: 700, color: '#1A1A1A', marginBottom: '12px' }}>🔬 Danger Signs First</h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', lineHeight: 1.6 }}>{RULES.length} fixed rules look for signs that need help now. Then your symptoms are compared with {CONDITIONS.length} conditions.</p>
                </div>
              </div>
              
              <div data-tilt className="step-card" style={{ background: 'white', border: '1px solid #F0D6DA', borderRadius: '20px', padding: '32px', position: 'relative', overflow: 'hidden' }}>
                <div aria-hidden="true" style={{ position: 'absolute', top: '-10px', right: '10px', fontFamily: 'var(--font-display)', fontSize: '120px', fontWeight: 700, color: '#FADADD', zIndex: 0, opacity: 0.5, lineHeight: 1 }}>3</div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h3 style={{ fontFamily: 'var(--font-body)', fontSize: '20px', fontWeight: 700, color: '#1A1A1A', marginBottom: '12px' }}>📊 See What to Do</h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', lineHeight: 1.6 }}>See how soon to get help and which conditions fit, with sources. Then download a PDF report for your doctor.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* DISEASE PREVIEW */}
        <div style={{ background: '#FFFFFF', padding: '80px 0', overflow: 'hidden' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 700, color: '#1A1A1A', textAlign: 'center', marginBottom: '40px' }}>What Diagnex Knows About</h2>
          
          <Strips />
        </div>

        {/* FOOTER */}
        <div className="landing-foot" style={{ background: '#1A1A1A', color: 'white', padding: '60px 24px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 700, marginBottom: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}><Logo size={36} small="#FADADD" large="#FF8A80" />Diagnex</div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#A0A0A0', maxWidth: '400px', margin: '0 auto 8px auto' }}>Not a substitute for professional medical advice. In an emergency, call your local emergency number.</p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#A0A0A0' }}>Made with ❤️ for better health awareness</p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}><PageLink to="/about" style={{ color: '#FADADD', textDecoration: 'underline' }}>How it works, limits and sources</PageLink></p>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Landing;
