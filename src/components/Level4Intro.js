import React, { useEffect, useState } from 'react';
import './Level4Intro.css';

export default function Level4Intro({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),    // text in
      setTimeout(() => setPhase(2), 800),    // scene reveals
      setTimeout(() => setPhase(3), 3400),   // pope notices player
      setTimeout(() => setPhase(4), 5100),   // jaw drops
      setTimeout(() => setPhase(5), 6400),   // pope angry, raises staff
      setTimeout(() => setPhase(6), 7800),   // title card
      setTimeout(onComplete, 10600),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  const alarmed  = phase >= 3;
  const jawDrop  = phase === 4;
  const angry    = phase >= 5;

  return (
    <div className="l4i-screen">
      <div className="l4i-void" />

      {/* ── CATHEDRAL ENVIRONMENT ── */}
      <div className="l4i-ceiling" />
      <div className="l4i-arch-c" />
      <div className="l4i-window l4i-win-l" />
      <div className="l4i-window l4i-win-r" />
      <div className="l4i-col l4i-col-l" />
      <div className="l4i-col l4i-col-r" />
      <div className="l4i-chain l4i-chn1" />
      <div className="l4i-chain l4i-chn2" />
      <div className="l4i-chain l4i-chn3" />
      <div className="l4i-pew l4i-pew1" />
      <div className="l4i-pew l4i-pew2" />
      <div className="l4i-pew l4i-pew3" />
      <div className="l4i-pew l4i-pew4" />
      <div className="l4i-floor" />
      <div className="l4i-altar" />
      <div className="l4i-candle l4i-cnd1"><div className="l4i-flame" /></div>
      <div className="l4i-candle l4i-cnd2"><div className="l4i-flame" /></div>
      <div className="l4i-candle l4i-cnd3"><div className="l4i-flame" /></div>
      <div className="l4i-candle l4i-cnd4"><div className="l4i-flame" /></div>
      <div className="l4i-pentagram" />

      {/* ── CONGREGANT SKELETONS ── */}
      <div className="l4i-cong l4i-cong1" />
      <div className="l4i-cong l4i-cong2" />
      <div className="l4i-cong l4i-cong3" />
      <div className="l4i-cong l4i-cong4" />
      <div className="l4i-cong l4i-cong5" />
      <div className="l4i-cong l4i-cong6" />

      {/* ── LORD BONESAW ── */}
      <div className={`l4i-pope${alarmed ? ' l4i-pope-alarmed' : ''}${angry ? ' l4i-pope-angry' : ''}`}>

        <div className={`l4ip-mitre${jawDrop ? ' l4ip-mitre-tilt' : ''}`}>
          <div className="l4ip-peak-l" />
          <div className="l4ip-peak-r" />
          <div className="l4ip-band">
            <div className="l4ip-cross" />
          </div>
        </div>

        <div className="l4ip-head">
          <div className="l4ip-eye l4ip-eye-l" />
          <div className="l4ip-eye l4ip-eye-r" />
          <div className="l4ip-nose" />
          <div className="l4ip-cheek l4ip-ck-l" />
          <div className="l4ip-cheek l4ip-ck-r" />
          <div className={`l4ip-jaw${jawDrop ? ' l4ip-jaw-drop' : ''}`}>
            <div className="l4ip-tooth" /><div className="l4ip-tooth" />
            <div className="l4ip-tooth" /><div className="l4ip-tooth" />
            <div className="l4ip-tooth" />
          </div>
        </div>

        <div className="l4ip-collar" />

        <div className="l4ip-robe">
          <div className="l4ip-trim l4ip-trim-l" />
          <div className="l4ip-trim l4ip-trim-r" />
          <div className="l4ip-medal" />
        </div>

        <div className={`l4ip-arm l4ip-arm-l${angry ? ' l4ip-arm-up' : ''}`}>
          <div className="l4ip-hand" />
        </div>
        <div className={`l4ip-arm l4ip-arm-r${angry ? ' l4ip-arm-up' : ''}`}>
          <div className="l4ip-hand" />
        </div>

        <div className={`l4ip-staff${angry ? ' l4ip-staff-point' : ''}`}>
          <div className="l4ip-staff-shaft" />
          <div className="l4ip-staff-curl" />
          <div className="l4ip-staff-gem" />
        </div>
      </div>

      {/* ── TEXT ── */}
      <div className={`l4i-text${phase >= 1 ? ' l4i-text-in' : ''}${phase >= 6 ? ' l4i-text-out' : ''}`}>
        Deep in the Cathedral of Endless Screaming, Lord Bonesaw the Damned — a chicken skeleton in holy robes — was conducting the 666th Annual Black Mass. Nobody told him about you.
      </div>

      {/* ── TITLE CARD ── */}
      <div className={`l4i-titlecard${phase >= 6 ? ' l4i-titlecard-in' : ''}`}>
        <div className="l4i-lvl-num">LEVEL 4</div>
        <div className="l4i-lvl-name">CATHEDRAL OF ENDLESS SCREAMING</div>
      </div>
    </div>
  );
}
