import React, { useState } from 'react';
import IntroScreen   from './components/IntroScreen';
import Level1Intro   from './components/Level1Intro';
import Level1Screen  from './components/Level1Screen';
import SunExplode    from './components/SunExplode';
import Level2Intro   from './components/Level2Intro';
import Level2Screen  from './components/Level2Screen';
import Level3Intro   from './components/Level3Intro';
import './App.css';

function App() {
  const [screen,        setScreen]        = useState('intro');
  const [gameOverScore, setGameOverScore] = useState(0);

  const handleGameOver = (score) => {
    setGameOverScore(score || 0);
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
      {screen === 'level3intro' && <Level3Intro onComplete={() => setScreen('victory')} />}
      {screen === 'gameover' && (
        <div className="gameover-screen">
          <div className="gameover-title">YOU DIED</div>
          <div className="gameover-score">SCORE: {gameOverScore}</div>
          <div className="gameover-sub">The monsters overwhelmed you…</div>
          <button className="gameover-btn" onClick={() => setScreen('intro')}>
            TRY AGAIN
          </button>
        </div>
      )}
      {screen === 'victory' && (
        <div className="victory-screen">
          <div className="victory-title">GAME CLEAR!</div>
          <div className="victory-sub">
            The desert and forest have been purged.<br />
            The monster rests… for now.
          </div>
          <button className="victory-btn" onClick={() => setScreen('intro')}>
            MAIN MENU
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
