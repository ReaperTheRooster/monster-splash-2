import React, { useEffect, useState } from 'react';
import './Level1Intro.css';

export default function Level1Intro({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400);
    const t2 = setTimeout(() => setPhase(2), 1800);
    const t3 = setTimeout(() => setPhase(3), 3200);
    const t4 = setTimeout(() => setPhase(4), 4600);
    const t5 = setTimeout(() => onComplete(), 6000);
    return () => [t1, t2, t3, t4, t5].forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="l1i-screen">
      <div className="l1i-sky" />
      <div className="l1i-sun" />
      <div className="l1i-dune l1i-dune1" />
      <div className="l1i-dune l1i-dune2" />
      <div className="l1i-ground" />

      <div className="l1i-cactus l1i-cactus1">
        <div className="l1ic-body" /><div className="l1ic-arm l" /><div className="l1ic-arm r" />
      </div>
      <div className="l1i-cactus l1i-cactus2">
        <div className="l1ic-body" /><div className="l1ic-arm l" />
      </div>

      {phase >= 3 && (
        <>
          <div className="l1i-snake l1i-snake1" />
          <div className="l1i-snake l1i-snake2" />
          <div className="l1i-snake l1i-snake3" />
        </>
      )}

      <div className={`l1i-monster ${phase >= 2 ? 'l1i-monster-in' : ''}`}>
        <div className="l1im-head">
          <div className="l1im-brow l" />
          <div className="l1im-brow r" />
          <div className="l1im-eye l"><div className="l1im-pupil" /></div>
          <div className="l1im-eye r"><div className="l1im-pupil" /></div>
          <div className="l1im-mouth">
            <div className="l1im-teeth-row">
              <div className="l1im-fang" /><div className="l1im-fang" />
            </div>
            <div className="l1im-teeth-row">
              <div className="l1im-tooth-b" /><div className="l1im-tooth-b" />
            </div>
          </div>
        </div>
        <div className="l1im-body">
          <div className="l1im-gun" />
        </div>
        <div className="l1im-legs">
          <div className={`l1im-leg l ${phase >= 2 ? 'walk' : ''}`} />
          <div className={`l1im-leg r ${phase >= 2 ? 'walk-r' : ''}`} />
        </div>
      </div>

      <div className={`l1i-text ${phase >= 1 ? 'l1i-text-in' : ''}`}>
        The desert crawls with venomous serpents. Nobody invited them. Nobody can make them leave.
      </div>

      <div className={`l1i-titlecard ${phase >= 4 ? 'l1i-titlecard-in' : ''}`}>
        <div className="l1i-level-num">LEVEL 1</div>
        <div className="l1i-level-name">DESERT DUNES</div>
      </div>
    </div>
  );
}
