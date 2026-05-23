import React, { useState } from 'react';
import IntroScreen from './components/IntroScreen';
import Level1Intro from './components/Level1Intro';
import Level1Screen from './components/Level1Screen';
import './App.css';

function App() {
  const [screen, setScreen] = useState('intro');

  return (
    <div className="app">
      {screen === 'intro' && (
        <IntroScreen onStart={() => setScreen('level1intro')} />
      )}
      {screen === 'level1intro' && (
        <Level1Intro onComplete={() => setScreen('level1')} />
      )}
      {screen === 'level1' && (
        <Level1Screen
          onLevelComplete={() => setScreen('victory')}
          onGameOver={() => setScreen('intro')}
        />
      )}
      {screen === 'victory' && (
        <div className="victory-screen">
          <div className="victory-title">DESERT CLEARED!</div>
          <div className="victory-sub">The snakes have been silenced... for now.</div>
          <button className="victory-btn" onClick={() => setScreen('intro')}>
            MAIN MENU
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
