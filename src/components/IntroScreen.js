import React, { useEffect, useState } from 'react';
import './IntroScreen.css';

export default function IntroScreen({ onStart, onSkipTo }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 300);
    const t2 = setTimeout(() => setPhase(2), 1100);
    const t3 = setTimeout(() => setPhase(3), 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <div className="intro-screen">
      <div className="intro-sky" />
      <div className="intro-sun" />
      <div className="intro-sun-rays" />

      <div className="intro-stars" />
      <div className="intro-moon" />
      <div className="intro-storm-cloud intro-storm-cloud1" />
      <div className="intro-storm-cloud intro-storm-cloud2" />
      <div className="intro-lightning" />

      <div className="intro-dune intro-dune-back1" />
      <div className="intro-dune intro-dune-back2" />
      <div className="intro-dune intro-dune-front1" />
      <div className="intro-dune intro-dune-front2" />
      <div className="intro-ground" />

      <div className="intro-bg-snake intro-bg-snake1" />
      <div className="intro-bg-snake intro-bg-snake2" />

      <div className="intro-cactus intro-cactus-left">
        <div className="ic-body" />
        <div className="ic-arm ic-arm-l" />
        <div className="ic-arm ic-arm-r" />
      </div>
      <div className="intro-cactus intro-cactus-right">
        <div className="ic-body" />
        <div className="ic-arm ic-arm-l" />
      </div>
      <div className="intro-cactus intro-cactus-far">
        <div className="ic-body ic-body-small" />
        <div className="ic-arm ic-arm-r ic-arm-small" />
      </div>

      <div className="intro-rock intro-rock1" />
      <div className="intro-rock intro-rock2" />
      <div className="intro-rock intro-rock3" />
      <div className="intro-ember intro-ember-1" />
      <div className="intro-ember intro-ember-2" />
      <div className="intro-ember intro-ember-3" />
      <div className="intro-ember intro-ember-4" />
      <div className="intro-ember intro-ember-5" />

      <div className={`intro-monster ${phase >= 2 ? 'intro-monster-in' : ''}`}>
        <div className="im-head">
          <div className="im-brow im-brow-l" />
          <div className="im-brow im-brow-r" />
          <div className="im-eye im-eye-l"><div className="im-pupil" /></div>
          <div className="im-eye im-eye-r"><div className="im-pupil" /></div>
          <div className="im-mouth">
            <div className="im-teeth-row im-teeth-top">
              <div className="im-fang" />
              <div className="im-fang" />
              <div className="im-fang" />
              <div className="im-fang" />
            </div>
            <div className="im-teeth-row im-teeth-bot">
              <div className="im-tooth-b" />
              <div className="im-tooth-b" />
              <div className="im-tooth-b" />
            </div>
          </div>
        </div>
        <div className="im-body">
          <div className="im-gun">
            <div className="im-barrel" />
          </div>
        </div>
        <div className="im-legs">
          <div className="im-leg im-leg-l" />
          <div className="im-leg im-leg-r" />
        </div>
      </div>

      <div className={`intro-title-wrap ${phase >= 1 ? 'intro-title-in' : ''}`}>
        <div className="intro-title">MONSTER SMASH<br />AND SPLASH TWO</div>
        <div className="intro-subtitle">"WINTERTIME IN HELL"</div>
        <div className="intro-tagline">Snakes. Karate monkeys. A literal Satan Dog.<br />You asked for this.</div>
      </div>

      {phase >= 3 && (
        <button className="intro-start-btn" onClick={onStart}>
          PRESS START
        </button>
      )}

      <div className="intro-controls">
        MOVE: ARROWS / WASD &nbsp;|&nbsp; SHOOT: SPACE &nbsp;|&nbsp; MISSILE: ENTER (×2) &nbsp;|&nbsp; JUMP: UP (Level 3)
      </div>

      {onSkipTo && (
        <div className="intro-dev-panel">
          <span className="intro-dev-label">DEV SKIP:</span>
          <button className="intro-dev-btn" onClick={() => onSkipTo('level1intro')}>L1 Intro</button>
          <button className="intro-dev-btn" onClick={() => onSkipTo('level1')}>Level 1</button>
          <button className="intro-dev-btn" onClick={() => onSkipTo('sunexplode')}>Sun</button>
          <button className="intro-dev-btn" onClick={() => onSkipTo('level2intro')}>L2 Intro</button>
          <button className="intro-dev-btn" onClick={() => onSkipTo('level2')}>Level 2</button>
          <button className="intro-dev-btn" onClick={() => onSkipTo('level3intro')}>L3 Intro</button>
          <button className="intro-dev-btn" onClick={() => onSkipTo('level3')}>Level 3</button>
          <button className="intro-dev-btn" onClick={() => onSkipTo('level4intro')}>L4 Intro</button>
          <button className="intro-dev-btn" onClick={() => onSkipTo('level4')}>Level 4</button>
          <button className="intro-dev-btn" onClick={() => onSkipTo('victory')}>Victory</button>
        </div>
      )}
    </div>
  );
}
