import React, { useEffect, useState } from 'react';
import './Level2Intro.css';

export default function Level2Intro({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400);
    const t2 = setTimeout(() => setPhase(2), 1900);
    const t3 = setTimeout(() => setPhase(3), 3400);
    const t4 = setTimeout(() => setPhase(4), 4900);
    const t5 = setTimeout(() => onComplete(), 7000);
    return () => [t1, t2, t3, t4, t5].forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="l2i-screen">
      <div className="l2i-sky" />
      <div className="l2i-moon" />

      {/* Background trees */}
      <div className="l2i-tree l2i-tree-b1" />
      <div className="l2i-tree l2i-tree-b2" />
      <div className="l2i-tree l2i-tree-b3" />

      <div className="l2i-ground" />
      <div className="l2i-fog" />

      {/* Foreground trees */}
      <div className="l2i-tree l2i-tree-f1" />
      <div className="l2i-tree l2i-tree-f2" />

      {/* Monkey silhouettes appear in phase 3 */}
      {phase >= 3 && (
        <>
          <div className="l2i-msil l2i-msil1" />
          <div className="l2i-msil l2i-msil2" />
          <div className="l2i-msil l2i-msil3" />
        </>
      )}

      {/* Monster walks in */}
      <div className={`l2i-monster${phase >= 2 ? ' l2i-monster-in' : ''}`}>
        <div className="l2im-head">
          <div className="l2im-brow l" />
          <div className="l2im-brow r" />
          <div className="l2im-eye l"><div className="l2im-pupil" /></div>
          <div className="l2im-eye r"><div className="l2im-pupil" /></div>
          <div className="l2im-mouth">
            <div className="l2im-teeth-row">
              <div className="l2im-fang" /><div className="l2im-fang" />
            </div>
            <div className="l2im-teeth-row">
              <div className="l2im-tooth-b" /><div className="l2im-tooth-b" />
            </div>
          </div>
        </div>
        <div className="l2im-body"><div className="l2im-gun" /></div>
        <div className="l2im-legs">
          <div className={`l2im-leg l${phase >= 2 ? ' walk' : ''}`} />
          <div className={`l2im-leg r${phase >= 2 ? ' walk-r' : ''}`} />
        </div>
      </div>

      <div className={`l2i-text${phase >= 1 ? ' l2i-text-in' : ''}`}>
        It IS the Karate Devil Death Monkeys. They found steroids. And they have questions.
      </div>

      <div className={`l2i-titlecard${phase >= 4 ? ' l2i-titlecard-in' : ''}`}>
        <div className="l2i-level-num">LEVEL 2</div>
        <div className="l2i-level-name">KARATE DEVIL FOREST</div>
      </div>
    </div>
  );
}
