import React, { useState } from 'react';
import IntroScreen   from './components/IntroScreen';
import Level1Intro   from './components/Level1Intro';
import Level1Screen  from './components/Level1Screen';
import SunExplode    from './components/SunExplode';
import Level2Intro   from './components/Level2Intro';
import Level2Screen  from './components/Level2Screen';
import Level3Intro   from './components/Level3Intro';
import Level3Screen  from './components/Level3Screen';
import Level4Intro   from './components/Level4Intro';
import Level4Screen  from './components/Level4Screen';
import './App.css';

const GAMEOVER_MSGS = [
  'Your corpse is already being looted.',
  'The monsters have resumed normal operations.',
  'You had a gun. They had numbers. Math wins again.',
  'At least your blood is fertilising something.',
  'The snakes sent their condolences. In the form of more venom.',
  'The Karate Monkeys are doing victory flips over your remains.',
  'Satan Dog is not even slightly impressed.',
  'On the bright side: respawning is free.',
  'The desert has claimed you. The desert keeps everything.',
  'Try dying less next time. Revolutionary strategy.',
  'Your gun is still out there. Somewhere. The snakes have it now.',
  'You were so close. You were actually not that close.',
  'Lord Bonesaw has resumed the Black Mass. You were a minor interruption.',
  'He is writing your name in the Book of the Damned. With your bones.',
  'The Cathedral of Endless Screaming now has one more screamer.',
  'His beak is still intact. Yours is questionable.',
];

function App() {
  const [screen,        setScreen]        = useState('intro');
  const [gameOverScore, setGameOverScore] = useState(0);
  const [gameOverMsg,   setGameOverMsg]   = useState('');

  const handleGameOver = (score) => {
    setGameOverScore(score || 0);
    setGameOverMsg(GAMEOVER_MSGS[Math.floor(Math.random() * GAMEOVER_MSGS.length)]);
    setScreen('gameover');
  };

  return (
    <div className="app">
      {screen === 'intro'       && <IntroScreen  onStart={() => setScreen('level1intro')} onSkipTo={setScreen} />}
      {screen === 'level1intro' && <Level1Intro  onComplete={() => setScreen('level1')} />}
      {screen === 'level1'      && (
        <Level1Screen
          onLevelComplete={() => setScreen('sunexplode')}
          onGameOver={handleGameOver}
        />
      )}
      {screen === 'sunexplode'  && <SunExplode   onComplete={() => setScreen('level2intro')} />}
      {screen === 'level2intro' && <Level2Intro  onComplete={() => setScreen('level2')} />}
      {screen === 'level2'      && (
        <Level2Screen
          onLevelComplete={() => setScreen('level3intro')}
          onGameOver={handleGameOver}
        />
      )}
      {screen === 'level3intro' && <Level3Intro onComplete={() => setScreen('level3')} />}
      {screen === 'level3' && (
        <Level3Screen
          onLevelComplete={() => setScreen('level4intro')}
          onGameOver={handleGameOver}
        />
      )}
      {screen === 'level4intro' && <Level4Intro onComplete={() => setScreen('level4')} />}
      {screen === 'level4' && (
        <Level4Screen
          onLevelComplete={() => setScreen('victory')}
          onGameOver={handleGameOver}
        />
      )}
      {screen === 'gameover' && (
        <div className="gameover-screen">
          <div className="gameover-title">YOU DIED</div>
          <div className="gameover-score">SCORE: {gameOverScore}</div>
          <div className="gameover-sub">{gameOverMsg}</div>
          <button className="gameover-btn" onClick={() => setScreen('intro')}>
            TRY AGAIN
          </button>
        </div>
      )}
      {screen === 'victory' && (
        <div className="victory-screen">
          <div className="victory-eyebrow">CONGRATULATIONS, PROBABLY</div>
          <div className="victory-title">ALL HORRORS ANNIHILATED!</div>
          <div className="victory-sub">
            Snakes. Karate Devil Monkeys. A literal Satan Dog. A Skeletal Chicken Lord.<br />
            You shot all of them. Every. Single. One.<br />
            Four ecosystems destroyed. One Black Mass interrupted. Property damage: incalculable.<br />
            Lord Bonesaw's beak is still somewhere out there. Unattached.
          </div>
          <div className="victory-quote">"He came. He shot. He left before anyone could ask questions."</div>
          <button className="victory-btn" onClick={() => setScreen('intro')}>
            MAIN MENU
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
