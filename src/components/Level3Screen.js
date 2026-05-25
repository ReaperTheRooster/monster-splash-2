import React, { useEffect, useRef, useState } from 'react';
import './Level3Screen.css';
import { sfxShoot, sfxBulletHit, sfxPlayerHurt, sfxLevelClear, sfxExplosion, sfxJump, sfxDogHowl } from '../sfx';

// ── Constants ──────────────────────────────────────────────────────────────
const GROUND_Y     = 80;   // % from top — flat ground level
const DOG_X        = 84;   // % from left — satan dog center x
const DOG_Y        = 41;   // % from top  — satan dog center y (on hill)
const SLOPE_BASE_X = 52;   // % — where slope meets flat ground
const DOG_HP_MAX   = 10;
const PLAYER_SPEED = 0.62;
const BULLET_SPEED = 2.1;
const FIRE_RATE    = 210;  // ms between auto-fire shots
const JUMP_VY      = -3.4; // initial jump velocity (% / frame, negative = up)
const GRAVITY      = 0.12; // gravity added to vy each frame
const PLAYER_MIN_X = 4;
const PLAYER_MAX_X = 46;

// Slope height formula: given x, return y on the slope line
function slopeY(x) {
  if (x >= DOG_X)        return DOG_Y;
  if (x <= SLOPE_BASE_X) return GROUND_Y;
  return DOG_Y + (GROUND_Y - DOG_Y) * (DOG_X - x) / (DOG_X - SLOPE_BASE_X);
}

function getBushPhase(hitsLanded) {
  if (hitsLanded >= 7) return 2;
  if (hitsLanded >= 4) return 1;
  return 0;
}

const BUSH_PHASES = [
  { interval: 2700, speed: 0.62, maxExtra: 0 }, // 0–3 hits
  { interval: 1750, speed: 0.95, maxExtra: 1 }, // 4–6 hits
  { interval: 1050, speed: 1.38, maxExtra: 2 }, // 7–9 hits (enraged)
];

const PHASE_MSGS = ['', "HE'S TAKING THIS PERSONALLY!", 'FULL DEVIL DOG ENGAGED!!!'];

const DOG_TAUNTS = [
  'ARF ARF SUFFER!',
  'ROLL, FLAMING DEATH, ROLL!',
  'HELL IS MY HOME!',
  'BURN, LITTLE CREATURE!',
  'YOU CANNOT KILL A GOD-DOG!',
  'THIS IS FINE.',
  'HAVE SOME FIRE, COWARD!',
];

const HURT_QUOTES_L3 = [
  'A BUSH. A FLAMING BUSH GOT ME.',
  'TECHNICALLY THIS IS ARSON.',
  'MY INSURANCE COVERS THIS, RIGHT?',
  'HOT. TOO HOT. THIS IS TOO HOT.',
  'I REGRET ENTERING THIS GORGE.',
];

let _id = 8000;
const uid = () => _id++;

const GIB_COLORS = ['#ee0000','#cc0000','#aa0000','#880000','#330000','#dd2200'];

// ── Component ──────────────────────────────────────────────────────────────
export default function Level3Screen({ onLevelComplete, onGameOver }) {
  const [lives,       setLives]       = useState(3);
  const [dogHp,       setDogHp]       = useState(DOG_HP_MAX);
  const [score,       setScore]       = useState(0);
  const [bushes,      setBushes]      = useState([]);
  const [bullets,     setBullets]     = useState([]);
  const [playerPos,   setPlayerPos]   = useState({ x: 15, y: GROUND_Y });
  const [playerDir,   setPlayerDir]   = useState(1);
  const [playerWalk,  setPlayerWalk]  = useState(false);
  const [isJumping,   setIsJumping]   = useState(false);
  const [isHurt,      setIsHurt]      = useState(false);
  const [blinkOn,     setBlinkOn]     = useState(true);
  const [muzzle,      setMuzzle]      = useState(false);
  const [levelClear,  setLevelClear]  = useState(false);
  const [shaking,     setShaking]     = useState(false);
  const [dogFlash,    setDogFlash]    = useState(false);
  const [dogDead,     setDogDead]     = useState(false);
  const [dogRolling,  setDogRolling]  = useState(false);
  const [enraged,     setEnraged]     = useState(false);
  const [phaseAlert,  setPhaseAlert]  = useState('');
  const [popups,      setPopups]      = useState([]);
  const [gibs,        setGibs]        = useState([]);

  const bushesRef     = useRef([]);
  const bulletsRef    = useRef([]);
  const playerRef     = useRef({ x: 15, y: GROUND_Y, vy: 0, onGround: true });
  const dirRef        = useRef(1);
  const keysRef       = useRef({});
  const spaceRef      = useRef(false);
  const jumpPressRef  = useRef(false);
  const livesRef      = useRef(3);
  const dogHpRef      = useRef(DOG_HP_MAX);
  const scoreRef      = useRef(0);
  const invulRef      = useRef(false);
  const gameOverRef   = useRef(false);
  const clearRef      = useRef(false);
  const rafRef        = useRef(null);
  const fireRef       = useRef(null);
  const blinkRef      = useRef(null);
  const shakeTimerRef = useRef(null);
  const phaseTimerRef = useRef(null);
  const lastPhaseRef  = useRef(0);
  const lastBushRef   = useRef(0);

  // ── Key Input ──────────────────────────────────────────────────────────
  useEffect(() => {
    const fireBullet = () => {
      if (gameOverRef.current || clearRef.current) return;
      const p = playerRef.current;
      // Aim toward the dog
      const dx = DOG_X - p.x;
      const dy = DOG_Y - p.y; // negative = dog is above player
      const dist = Math.sqrt(dx * dx + dy * dy);
      const b = {
        id: uid(),
        x:  p.x + 3.5,
        y:  p.y - 4,
        vx: (dx / dist) * BULLET_SPEED,
        vy: (dy / dist) * BULLET_SPEED,
      };
      bulletsRef.current = [...bulletsRef.current, b];
      setBullets(bs => [...bs, b]);
      sfxShoot();
      setMuzzle(true);
      setTimeout(() => setMuzzle(false), 72);
    };

    const onDown = e => {
      keysRef.current[e.code] = true;

      if (e.code === 'Space' && !spaceRef.current) {
        spaceRef.current = true;
        fireBullet();
        fireRef.current = setInterval(fireBullet, FIRE_RATE);
      }

      if ((e.code === 'ArrowUp' || e.code === 'KeyW') && !jumpPressRef.current) {
        jumpPressRef.current = true;
        if (playerRef.current.onGround) {
          playerRef.current.vy = JUMP_VY;
          playerRef.current.onGround = false;
          setIsJumping(true);
          sfxJump();
        }
      }

      if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))
        e.preventDefault();
    };

    const onUp = e => {
      delete keysRef.current[e.code];
      if (e.code === 'Space') {
        spaceRef.current = false;
        clearInterval(fireRef.current);
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') jumpPressRef.current = false;
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup',   onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup',   onUp);
      clearInterval(fireRef.current);
    };
  }, []);

  // ── Game Loop ──────────────────────────────────────────────────────────
  useEffect(() => {
    const addPopup = (x, y, text, big = false) => {
      const p = { id: uid(), x, y, text, big };
      setPopups(ps => [...ps, p]);
      setTimeout(() => setPopups(ps => ps.filter(pp => pp.id !== p.id)), 1300);
    };

    const triggerShake = (ms = 320) => {
      clearTimeout(shakeTimerRef.current);
      setShaking(true);
      shakeTimerRef.current = setTimeout(() => setShaking(false), ms);
    };

    const handlePlayerHit = () => {
      if (invulRef.current || gameOverRef.current) return;
      invulRef.current = true;
      sfxPlayerHurt();
      setIsHurt(true);
      setTimeout(() => setIsHurt(false), 380);
      addPopup(playerRef.current.x, playerRef.current.y - 10,
        HURT_QUOTES_L3[Math.floor(Math.random() * HURT_QUOTES_L3.length)], true);
      const nl = livesRef.current - 1;
      livesRef.current = nl;
      setLives(nl);
      if (nl <= 0) {
        gameOverRef.current = true;
        setTimeout(() => onGameOver(scoreRef.current), 900);
        return;
      }
      let blink = true;
      blinkRef.current = setInterval(() => { blink = !blink; setBlinkOn(blink); }, 120);
      setTimeout(() => {
        clearInterval(blinkRef.current);
        setBlinkOn(true);
        invulRef.current = false;
      }, 1800);
    };

    const spawnBushWave = phase => {
      const pd = BUSH_PHASES[phase];
      const extra = pd.maxExtra > 0 ? Math.floor(Math.random() * (pd.maxExtra + 1)) : 0;
      const count = 1 + extra;

      setDogRolling(true);
      sfxDogHowl();
      setTimeout(() => setDogRolling(false), 550);
      addPopup(DOG_X - 10, DOG_Y - 9, DOG_TAUNTS[Math.floor(Math.random() * DOG_TAUNTS.length)]);

      for (let i = 0; i < count; i++) {
        const delay = i * 520;
        setTimeout(() => {
          if (gameOverRef.current || clearRef.current) return;
          const speed = pd.speed + (Math.random() - 0.5) * 0.15;
          const bush = {
            id:  uid(),
            x:   DOG_X - 5,
            y:   DOG_Y + 4,
            vx:  -speed,
            rot: Math.random() * 360,
          };
          bushesRef.current = [...bushesRef.current, bush];
          setBushes([...bushesRef.current]);
        }, delay);
      }
    };

    const loop = ts => {
      if (gameOverRef.current || clearRef.current) return;

      const p     = playerRef.current;
      const keys  = keysRef.current;
      const hits  = DOG_HP_MAX - dogHpRef.current;
      const phase = getBushPhase(hits);

      // Phase transitions
      if (phase !== lastPhaseRef.current) {
        lastPhaseRef.current = phase;
        if (PHASE_MSGS[phase]) {
          clearTimeout(phaseTimerRef.current);
          setPhaseAlert(PHASE_MSGS[phase]);
          phaseTimerRef.current = setTimeout(() => setPhaseAlert(''), 2500);
        }
        if (phase >= 2) setEnraged(true);
      }

      // Bush spawn timer
      if (dogHpRef.current > 0 && ts - lastBushRef.current >= BUSH_PHASES[phase].interval) {
        lastBushRef.current = ts;
        spawnBushWave(phase);
      }

      // Player horizontal movement
      let moved = false;
      if (keys['ArrowLeft'] || keys['KeyA']) {
        p.x = Math.max(PLAYER_MIN_X, p.x - PLAYER_SPEED);
        moved = true;
      }
      if (keys['ArrowRight'] || keys['KeyD']) {
        p.x = Math.min(PLAYER_MAX_X, p.x + PLAYER_SPEED);
        moved = true;
      }
      // Player always faces the dog (right)
      dirRef.current = 1;

      // Jump physics
      if (!p.onGround) {
        p.vy += GRAVITY;
        p.y  += p.vy;
        if (p.y >= GROUND_Y) {
          p.y        = GROUND_Y;
          p.vy       = 0;
          p.onGround = true;
          setIsJumping(false);
        }
      }

      setPlayerPos({ x: p.x, y: p.y });
      setPlayerDir(1);
      setPlayerWalk(moved && p.onGround);

      // Move bullets
      bulletsRef.current = bulletsRef.current
        .map(b => ({ ...b, x: b.x + b.vx, y: b.y + b.vy }))
        .filter(b => b.x < 112 && b.y > -12 && b.x > -5);

      // Move bushes along slope then flat ground
      bushesRef.current = bushesRef.current
        .map(bush => {
          const nx  = bush.x + bush.vx;
          const ny  = Math.min(GROUND_Y, slopeY(nx));
          const spd = Math.abs(bush.vx);
          return { ...bush, x: nx, y: ny, rot: (bush.rot + spd * 5) % 360 };
        })
        .filter(b => b.x > -8);

      // ── Bullet → Dog collision ──────────────────────────────────────
      if (dogHpRef.current > 0) {
        const hitBulletIds = new Set();
        let dmg = 0;
        for (const b of bulletsRef.current) {
          const dx = b.x - DOG_X;
          const dy = b.y - DOG_Y;
          if (Math.sqrt(dx * dx + dy * dy) < 8) {
            hitBulletIds.add(b.id);
            dmg++;
          }
        }

        if (dmg > 0) {
          bulletsRef.current = bulletsRef.current.filter(b => !hitBulletIds.has(b.id));
          sfxBulletHit();
          const newHp = Math.max(0, dogHpRef.current - dmg);
          dogHpRef.current = newHp;
          setDogHp(newHp);
          setDogFlash(true);
          setTimeout(() => setDogFlash(false), 160);
          triggerShake(260);
          const gain = dmg * 250;
          scoreRef.current += gain;
          setScore(scoreRef.current);
          addPopup(DOG_X - 8, DOG_Y - 7, `HIT! +${gain}`, true);

          if (newHp <= 0) {
            // Satan Dog dies
            clearRef.current = true;
            setDogDead(true);
            sfxExplosion();
            triggerShake(1400);
            // Gib particles
            const gbs = [];
            for (let i = 0; i < 18; i++) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 5 + Math.random() * 16;
              gbs.push({
                id:    uid(),
                x:     DOG_X,
                y:     DOG_Y,
                vx:    Math.cos(angle) * speed,
                vy:    Math.sin(angle) * speed,
                size:  0.4 + Math.random() * 1.2,
                color: GIB_COLORS[Math.floor(Math.random() * GIB_COLORS.length)],
              });
            }
            setGibs(gbs);
            setTimeout(() => setGibs([]), 1100);
            setTimeout(() => {
              setLevelClear(true);
              sfxLevelClear();
            }, 2400);
            return;
          }
        }
      }

      // ── Bush → Player collision ─────────────────────────────────────
      if (!invulRef.current) {
        const hitBush = bushesRef.current.find(bush => {
          // Only bushes rolling on (or near) the flat ground can hit the player
          if (bush.y < GROUND_Y - 6) return false;
          const dx        = Math.abs(bush.x - p.x);
          const clearance = GROUND_Y - p.y; // how high above ground player is
          return dx < 4.5 && clearance < 9;
        });
        if (hitBush) {
          bushesRef.current = bushesRef.current.filter(b => b.id !== hitBush.id);
          handlePlayerHit();
        }
      }

      setBushes([...bushesRef.current]);
      setBullets([...bulletsRef.current]);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearInterval(blinkRef.current);
      clearTimeout(shakeTimerRef.current);
      clearTimeout(phaseTimerRef.current);
    };
  }, [onGameOver]);

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className={`l3s-screen${shaking ? ' l3s-shake' : ''}${lives === 1 ? ' l3s-danger' : ''}`}>

      {/* ── GORGE ENVIRONMENT ──────────────────────────────────────── */}
      <div className="l3s-sky" />

      {/* ── BACKGROUND CASTLE ─────────────────────────────────────── */}
      <div className="l3s-castle">
        <div className="l3sc-tower-l">
          <div className="l3sc-battlements">
            <div className="l3sc-merlon" /><div className="l3sc-merlon" /><div className="l3sc-merlon" />
          </div>
          <div className="l3sc-window l3sc-twin" />
        </div>
        <div className="l3sc-wall">
          <div className="l3sc-battlements">
            <div className="l3sc-merlon" /><div className="l3sc-merlon" /><div className="l3sc-merlon" />
          </div>
          <div className="l3sc-gate" />
          <div className="l3sc-window l3sc-win-l" />
          <div className="l3sc-window l3sc-win-r" />
        </div>
        <div className="l3sc-tower-r">
          <div className="l3sc-battlements">
            <div className="l3sc-merlon" /><div className="l3sc-merlon" />
          </div>
          <div className="l3sc-window l3sc-twin" />
        </div>
      </div>

      <div className="l3s-fog-top" />
      <div className="l3s-left-wall" />
      <div className="l3s-right-wall" />
      <div className="l3s-stal l3s-stal1" />
      <div className="l3s-stal l3s-stal2" />
      <div className="l3s-stal l3s-stal3" />
      <div className="l3s-stal l3s-stal4" />
      <div className="l3s-stal l3s-stal5" />
      <div className="l3s-stal l3s-stal6" />
      <div className="l3s-hill" />
      <div className="l3s-hill-edge" />
      <div className="l3s-ground" />
      <div className="l3s-ground-top" />
      <div className="l3s-rock l3s-rock1" />
      <div className="l3s-rock l3s-rock2" />
      <div className="l3s-rock l3s-rock3" />
      <div className="l3s-lava-crack l3s-lc1" />
      <div className="l3s-lava-crack l3s-lc2" />
      <div className="l3s-lava-crack l3s-lc3" />
      <div className="l3s-vignette" />

      {/* ── GIB PARTICLES ──────────────────────────────────────────── */}
      {gibs.map(g => (
        <div key={g.id} className="l3s-gib" style={{
          left:     `${g.x}%`,
          top:      `${g.y}%`,
          width:    `${g.size}vw`,
          height:   `${g.size}vw`,
          background: g.color,
          '--gx':   `${g.vx}vw`,
          '--gy':   `${g.vy}vw`,
        }} />
      ))}

      {/* ── ROLLING BUSHES ─────────────────────────────────────────── */}
      {bushes.map(bush => (
        <div key={bush.id} className="l3s-bush" style={{
          left:      `${bush.x}%`,
          top:       `${bush.y}%`,
          transform: `translate(-50%, -50%) rotate(${bush.rot}deg)`,
        }}>
          <div className="l3sb-core" />
          <div className="l3sb-leaf l3sb-l1" />
          <div className="l3sb-leaf l3sb-l2" />
          <div className="l3sb-leaf l3sb-l3" />
          <div className="l3sb-flame l3sb-f1" />
          <div className="l3sb-flame l3sb-f2" />
          <div className="l3sb-flame l3sb-f3" />
          <div className="l3sb-flame l3sb-f4" />
        </div>
      ))}

      {/* ── BULLETS ────────────────────────────────────────────────── */}
      {bullets.map(b => {
        const angle = Math.atan2(b.vy, b.vx) * 180 / Math.PI;
        return (
          <div key={b.id} className="l3s-bullet" style={{
            left:      `${b.x}%`,
            top:       `${b.y}%`,
            transform: `translate(-50%,-50%) rotate(${angle}deg)`,
          }} />
        );
      })}

      {/* ── SATAN DOG ──────────────────────────────────────────────── */}
      {!dogDead && (
        <div
          className={`l3s-dog${dogFlash ? ' l3s-dog-flash' : ''}${dogRolling ? ' l3s-dog-roll' : ''}${enraged ? ' l3s-dog-enraged' : ''}`}
          style={{ left: `${DOG_X}%`, top: `${DOG_Y}%` }}
        >
          {/* Tail (on right side before flip; appears right after scaleX(-1)) */}
          <div className="l3sd-tail">
            <div className="l3sd-tail-shaft" />
            <div className="l3sd-tail-fork l3sd-tf1" />
            <div className="l3sd-tail-fork l3sd-tf2" />
          </div>
          {/* Body */}
          <div className="l3sd-body">
            <div className="l3sd-mark" />
          </div>
          {/* Head (on left side after flip → faces player) */}
          <div className="l3sd-head">
            {/* Two distinct devil horns */}
            <div className="l3sd-horn l3sd-horn1" />
            <div className="l3sd-horn l3sd-horn2" />
            {/* Brows */}
            <div className="l3sd-brow l3sd-brow-l" />
            <div className="l3sd-brow l3sd-brow-r" />
            {/* Glowing eyes */}
            <div className="l3sd-eye l3sd-eye-l"><div className="l3sd-pupil" /></div>
            <div className="l3sd-eye l3sd-eye-r"><div className="l3sd-pupil" /></div>
            {/* Snout with fangs */}
            <div className="l3sd-snout">
              <div className="l3sd-fang" />
              <div className="l3sd-fang" />
            </div>
          </div>
          {/* Legs */}
          <div className="l3sd-leg l3sd-leg1" />
          <div className="l3sd-leg l3sd-leg2" />
          {/* Roll arm — animates when rolling a bush */}
          <div className={`l3sd-arm${dogRolling ? ' l3sd-arm-roll' : ''}`} />
        </div>
      )}

      {/* ── PLAYER ─────────────────────────────────────────────────── */}
      <div
        className={`l3s-player${isHurt ? ' l3s-player-hurt' : ''}${playerWalk ? ' walk-active' : ''}${isJumping ? ' l3s-player-jump' : ''}`}
        style={{
          left:      `${playerPos.x}%`,
          top:       `${playerPos.y}%`,
          transform: `translate(-50%,-100%) scaleX(${playerDir})`,
          opacity:   blinkOn ? 1 : 0.15,
        }}
      >
        <div className="l3sp-head">
          <div className="l3sp-brow l" /><div className="l3sp-brow r" />
          <div className="l3sp-eye l"><div className="l3sp-pupil" /></div>
          <div className="l3sp-eye r"><div className="l3sp-pupil" /></div>
          <div className="l3sp-mouth">
            <div className="l3sp-teeth-row">
              <div className="l3sp-fang" /><div className="l3sp-fang" />
            </div>
            <div className="l3sp-teeth-row">
              <div className="l3sp-tooth-b" /><div className="l3sp-tooth-b" />
            </div>
          </div>
        </div>
        <div className="l3sp-body">
          <div className="l3sp-body-shine" />
          <div className={`l3sp-gun${muzzle ? ' l3sp-gun-fire' : ''}`}>
            <div className="l3sp-stock" />
            <div className="l3sp-barrel" />
            {muzzle && <div className="l3sp-muzzle" />}
          </div>
        </div>
        <div className="l3sp-legs">
          <div className="l3sp-leg l" />
          <div className="l3sp-leg r" />
        </div>
      </div>

      {/* ── POPUPS ─────────────────────────────────────────────────── */}
      {popups.map(pp => (
        <div key={pp.id} className={`l3s-popup${pp.big ? ' l3s-popup-big' : ''}`}
          style={{ left: `${pp.x}%`, top: `${pp.y}%` }}>
          {pp.text}
        </div>
      ))}

      {phaseAlert && <div className="l3s-phase-alert">{phaseAlert}</div>}

      {/* ── HUD ────────────────────────────────────────────────────── */}
      <div className="l3s-hud">
        <div className="l3s-hud-row">
          <div className="l3s-hud-lives">
            {[0,1,2].map(i => <span key={i}>{i < lives ? '❤️' : '🖤'}</span>)}
          </div>
          <div className="l3s-hud-dog-label">DEMON DOG</div>
          <div className="l3s-hud-score">SCORE: {score}</div>
        </div>
        <div className="l3s-hp-bar-wrap">
          {Array.from({ length: DOG_HP_MAX }).map((_, i) => (
            <div key={i} className={`l3s-hp-pip${i < dogHp ? ' full' : ''}`} />
          ))}
        </div>
        <div className="l3s-controls-hint">↑ JUMP &nbsp;|&nbsp; SPACE SHOOT &nbsp;|&nbsp; ← → MOVE</div>
      </div>

      {/* ── HURT EFFECTS ───────────────────────────────────────────── */}
      {isHurt && <div className="l3s-hurt-overlay" />}
      {isHurt && (
        <>
          <div className="l3s-blood-corner l3s-bc-tl" />
          <div className="l3s-blood-corner l3s-bc-tr" />
          <div className="l3s-blood-corner l3s-bc-bl" />
          <div className="l3s-blood-corner l3s-bc-br" />
        </>
      )}

      {/* ── LEVEL CLEAR ────────────────────────────────────────────── */}
      {levelClear && (
        <div className="l3s-clear">
          <div className="l3s-clear-title">SATAN DOG DESTROYED!</div>
          <div className="l3s-clear-sub">The devil dog is gone. You did that. Score: {score}</div>
          <button className="l3s-clear-btn" onClick={onLevelComplete}>FINISH →</button>
        </div>
      )}
    </div>
  );
}
