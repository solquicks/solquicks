'use client';

import { useState } from 'react';

// The Games tab: one card for Moon Rangers FPS. Same inline styles as the old page.

export default function Games() {
  const [hover, setHover] = useState(false);
  const chip = { background: 'rgba(255,255,255,0.08)', color: 'rgba(180,200,255,0.7)', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '.05em', padding: '3px 9px', borderRadius: 8, textTransform: 'uppercase' as const };
  return (
    <>
      <p className="section-label">Games</p>
      <div className="games">
        <a
          href="/games/moon-rangers/"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          style={{
            display: 'block', textDecoration: 'none', background: 'linear-gradient(135deg,#0a0a1a 0%,#1a1040 50%,#0d2040 100%)', borderRadius: 16,
            overflow: 'hidden', border: '1.5px solid rgba(100,170,255,0.18)', boxShadow: hover ? '0 8px 32px rgba(0,0,0,0.4)' : '0 4px 24px rgba(0,0,0,0.3)',
            transition: 'transform .15s,box-shadow .15s', transform: hover ? 'translateY(-3px)' : undefined,
          }}
        >
          <img src="/img/home/moon.webp" alt="In-game view of Moon Rangers FPS" style={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }} />
          <div style={{ position: 'relative', padding: '28px 24px 0', display: 'flex', alignItems: 'flex-start', gap: 16 }}>
            <div style={{ fontSize: '3rem', filter: 'drop-shadow(0 0 16px #4af)' }}>🚀</div>
            <div>
              <div style={{ fontFamily: "'Baloo 2',sans-serif", fontSize: '1.35rem', fontWeight: 800, color: '#fff', marginBottom: 4 }}>Moon Rangers FPS</div>
              <div style={{ color: 'rgba(180,200,255,0.7)', fontSize: '0.88rem', fontWeight: 700, lineHeight: 1.5 }}>
                5v5 hero shooter in your browser. Zero-G gunfights, 9 weapons, 5 hero classes. No download needed.
              </div>
            </div>
            <div style={{ position: 'absolute', top: 16, right: 16, background: '#F0821E', color: '#fff', fontFamily: "'Baloo 2',sans-serif", fontSize: '0.72rem', fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', padding: '3px 9px', borderRadius: 8 }}>
              Live
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, padding: '16px 24px' }}>
            <span style={chip}>FPS</span>
            <span style={chip}>5v5</span>
            <span style={{ marginLeft: 'auto', fontWeight: 800, fontSize: '0.85rem', color: '#F0821E' }}>+25 FP / match</span>
          </div>
          <div style={{ background: '#F0821E', color: '#fff', fontFamily: "'Baloo 2',sans-serif", fontSize: '1rem', fontWeight: 800, textAlign: 'center', padding: 12, letterSpacing: '.04em' }}>
            Play Now →
          </div>
        </a>
        <a href="/games/going-postal/" style={{ display:'block', marginTop: 20, textDecoration:'none', background:'linear-gradient(135deg,#14202a,#292a29)', borderRadius:16, overflow:'hidden', border:'1.5px solid rgba(225,185,127,0.3)', boxShadow:'0 4px 24px rgba(0,0,0,0.3)' }}>
          <img src="/games/going-postal/preview.webp" width={800} height={450} alt="In-game view of the Going Postal loading docks" style={{ display:'block', width:'100%', height:'auto', objectFit:'cover' }} />
          <div style={{ padding:'18px 24px', color:'#f5efe5' }}>
            <div style={{ fontFamily:"'Baloo 2',sans-serif", fontSize:'1.35rem', fontWeight:800 }}>Going Postal</div>
            <div style={{ color:'#c5c5ba', fontSize:'0.88rem', fontWeight:700, lineHeight:1.5, marginTop:4 }}>Eight-area third-person action prototype. Enter the Courtyard under a helicopter searchlight. Desktop only. Mature fictional violence. Standalone playtest, no Fox Points rewards.</div>
            <div style={{ display:'flex', gap:10, marginTop:12 }}>
              <span style={chip}>Prototype</span>
              <span style={chip}>Single player</span>
            </div>
          </div>
          <div style={{ background:'#b77b42', color:'#fff', fontFamily:"'Baloo 2',sans-serif", fontSize:'1rem', fontWeight:800, textAlign:'center', padding:12 }}>Play Now →</div>
        </a>
        <p style={{ marginTop: 16, color: 'var(--muted,#7A6E8A)', fontSize: '0.85rem', fontWeight: 700, textAlign: 'center' }}>
          More games in development. Play early, earn Fox Points.
        </p>
      </div>
    </>
  );
}
