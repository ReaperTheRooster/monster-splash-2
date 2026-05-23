import React, { useEffect, useState } from 'react';
import './SunExplode.css';

export default function SunExplode({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 350);
    const t2 = setTimeout(() => setPhase(2), 1050);
    const t3 = setTimeout(() => setPhase(3), 1700);
    const t4 = setTimeout(() => onComplete(), 3400);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className={`se-screen se-p${phase}`}>
      <div className="se-sky" />
      <div className="se-ground" />
      <div className="se-sun-wrap">
        <div className={`se-sun${phase >= 1 ? ' se-sun-boom' : ''}`} />
      </div>
      {phase >= 2 && <div className="se-flash" />}
      {phase >= 3 && <div className="se-dark" />}
    </div>
  );
}
