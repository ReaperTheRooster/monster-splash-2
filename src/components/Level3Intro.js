import React, { useEffect, useState } from 'react';
import './Level3Intro.css';

export default function Level3Intro({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),    // text fades in
      setTimeout(() => setPhase(2), 1000),   // dog walks in
      setTimeout(() => setPhase(3), 4000),   // dog stops, lifts leg, fire piss
      setTimeout(() => setPhase(4), 5600),   // desert catches fire
      setTimeout(() => setPhase(5), 7800),   // dog runs off
      setTimeout(() => setPhase(6), 8800),   // title card
      setTimeout(onComplete, 11200),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  const walking = phase === 2;
  const pissing = phase === 3 || phase === 4;
  const running = phase >= 5;

  return (
    <div className="l3i-screen">
      <div className="l3i-sky" />
      <div className="l3i-sun" />
      <div className="l3i-heat-haze" />

      <div className="l3i-dune l3i-dune1" />
      <div className="l3i-dune l3i-dune2" />
      <div className="l3i-dune l3i-dune3" />
      <div className="l3i-ground" />
      <div className="l3i-crack l3i-crack1" />
      <div className="l3i-crack l3i-crack2" />
      <div className="l3i-crack l3i-crack3" />

      {/* Desert ground fire — spreads after piss hits */}
      {phase >= 4 && (
        <>
          <div className="l3i-gfire l3i-gf1" />
          <div className="l3i-gfire l3i-gf2" />
          <div className="l3i-gfire l3i-gf3" />
          <div className="l3i-gfire l3i-gf4" />
          <div className="l3i-gfire l3i-gf5" />
          <div className="l3i-gfire l3i-gf6" />
          <div className="l3i-gfire l3i-gf7" />
          <div className="l3i-gfire l3i-gf8" />
          <div className="l3i-gfire l3i-gf9" />
          <div className="l3i-gfire l3i-gf10" />
          <div className="l3i-gfire l3i-gf11" />
          <div className="l3i-gfire l3i-gf12" />
          <div className="l3i-gfire l3i-gf13" />
          <div className="l3i-gfire l3i-gf14" />
          <div className="l3i-gfire l3i-gf15" />
          <div className="l3i-gfire l3i-gf16" />
          <div className="l3i-gfire l3i-gf17" />
          <div className="l3i-gfire l3i-gf18" />
          <div className="l3i-gfire l3i-gf19" />
          <div className="l3i-gfire l3i-gf20" />
        </>
      )}

      {/* THE HELL DEMON DOG */}
      <div className={`l3i-dog${phase >= 2 ? ' l3i-dog-in' : ''}${running ? ' l3i-dog-run' : ''}`}>

        {/* Tail (rear/left end) */}
        <div className="l3id-tail">
          <div className="l3id-tail-shaft" />
          <div className="l3id-tail-fork l3id-tf1" />
          <div className="l3id-tail-fork l3id-tf2" />
          <div className="l3id-tail-flame" />
        </div>

        {/* Body with spine spikes */}
        <div className="l3id-body">
          <div className="l3id-spike l3id-sk1" />
          <div className="l3id-spike l3id-sk2" />
          <div className="l3id-spike l3id-sk3" />
          <div className="l3id-spike l3id-sk4" />
          <div className="l3id-spike l3id-sk5" />
        </div>

        {/* Neck */}
        <div className="l3id-neck" />

        {/* Head (front/right end) */}
        <div className="l3id-head">
          <div className="l3id-horn l3id-horn-l" />
          <div className="l3id-horn l3id-horn-r" />
          <div className="l3id-ear l3id-ear-l" />
          <div className="l3id-ear l3id-ear-r" />
          <div className="l3id-brow l3id-brow-l" />
          <div className="l3id-brow l3id-brow-r" />
          <div className="l3id-eye l3id-eye-l"><div className="l3id-pupil" /></div>
          <div className="l3id-eye l3id-eye-r"><div className="l3id-pupil" /></div>
          <div className="l3id-snout">
            <div className="l3id-nostril l3id-nos-l" />
            <div className="l3id-nostril l3id-nos-r" />
            <div className="l3id-jaw">
              <div className="l3id-fang" />
              <div className="l3id-fang" />
              <div className="l3id-fang" />
              <div className="l3id-fang" />
            </div>
          </div>
        </div>

        {/* Legs — back pair left, front pair right */}
        <div className={`l3id-leg l3id-leg-bl${walking || running ? ' l3id-wa' : ''}`} />
        <div className={`l3id-leg l3id-leg-br${pissing ? ' l3id-lifted' : walking || running ? ' l3id-wb' : ''}`} />
        <div className={`l3id-leg l3id-leg-fl${walking || running ? ' l3id-wb' : ''}`} />
        <div className={`l3id-leg l3id-leg-fr${walking || running ? ' l3id-wa' : ''}`} />

        {/* Fire piss stream */}
        {pissing && (
          <div className="l3id-piss">
            <div className="l3id-piss-stream" />
            <div className="l3id-piss-inner" />
            <div className="l3id-piss-ground" />
          </div>
        )}
      </div>

      <div className={`l3i-text${phase >= 1 ? ' l3i-text-in' : ''}${phase >= 5 ? ' l3i-text-out' : ''}`}>
        A Satan Dog. From hell. Rolling flaming bushes downhill. This is your problem now.
      </div>

      <div className={`l3i-titlecard${phase >= 6 ? ' l3i-titlecard-in' : ''}`}>
        <div className="l3i-lvl-num">LEVEL 3</div>
        <div className="l3i-lvl-name">HELLFIRE DESERT</div>
      </div>
    </div>
  );
}
