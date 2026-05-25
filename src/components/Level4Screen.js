import React, { useEffect, useRef, useState } from 'react';
import './Level4Screen.css';
import { sfxShoot, sfxBulletHit, sfxPlayerHurt, sfxLevelClear,
         sfxExplosion, sfxJump, sfxBossLaugh, sfxBoltWhoosh } from '../sfx';

// ── Constants ──────────────────────────────────────────────────────────────
const GROUND_Y      = 80;
const BOSS_X        = 50;
const BOSS_Y        = 22;
const BOSS_HP_MAX   = 12;
const PLAYER_SPEED  = 0.65;
const BULLET_SPEED  = 2.6;
const FIRE_RATE     = 200;
const JUMP_VY       = -3.5;
const GRAVITY       = 0.12;
const SKULL_GRAV    = 0.09;
const BOLT_SPEED    = 1.35;
const HAT_SPEED     = 1.9;
const PLAYER_MIN_X  = 4;
const PLAYER_MAX_X  = 96;

function getPhase(hits) {
  if (hits >= 8) return 2;
  if (hits >= 4) return 1;
  return 0;
}

const PHASE_DATA = [
  { skullInterval: 2500, skullCount: 2, boltOn: false, hatOn: false },
  { skullInterval: 1800, skullCount: 3, boltOn: true,  hatOn: false, boltInterval: 3200 },
  { skullInterval: 1200, skullCount: 4, boltOn: true,  hatOn: true,  boltInterval: 2300, hatInterval: 4800 },
];

const PHASE_MSGS = [
  '',
  "THE LORD IS ENRAGED!!!",
  'UNHOLY CHAOS MODE!!!',
];

const BOSS_TAUNTS = [
  'HOW DARE YOU IN MY CATHEDRAL!',
  'SILENCE IN THE CHURCH!!!',
  'YOUR SOUL IS FORFEIT!',
  "I SHALL ADD YOUR SKULL TO MY COLLECTION!",
  'THIS IS CONSECRATED GROUND, FOOL!',
  'LORD BONESAW DOES NOT FORGIVE!',
  'THE DARK MASS MUST NOT BE INTERRUPTED!',
  "I HAVE KILLED PRETTIER THINGS!",
  'EXCOMMUNICATED. AND DEAD.',
];

const HURT_QUOTES_L4 = [
  'THAT SKULL HAD TEETH.',
  'WAS THE CHURCH ALWAYS THIS VIOLENT?',
  'THIS IS NOT WHAT I EXPECTED FROM CLERGY.',
  "TECHNICALLY I'M TRESPASSING.",
  'VERY UNHOLY OF ME TO TAKE THAT HIT.',
  'HIS HAT IS A WEAPON. HIS HAT.',
];

const GIB_COLORS = ['#cc00ff','#8800aa','#440066','#ff00cc','#220033','#aa00dd','#ff44ee'];

let _id = 9000;
const uid = () => _id++;

// ── Component ──────────────────────────────────────────────────────────────
export default function Level4Screen({ onLevelComplete, onGameOver }) {
  const [lives,       setLives]       = useState(3);
  const [bossHp,      setBossHp]      = useState(BOSS_HP_MAX);
  const [score,       setScore]       = useState(0);
  const [skulls,      setSkulls]      = useState([]);
  const [bolts,       setBolts]       = useState([]);
  const [hat,         setHat]         = useState(null);
  const [bullets,     setBullets]     = useState([]);
  const [playerPos,   setPlayerPos]   = useState({ x: 20, y: GROUND_Y });
  const [playerDir,   setPlayerDir]   = useState(1);
  const [playerWalk,  setPlayerWalk]  = useState(false);
  const [isJumping,   setIsJumping]   = useState(false);
  const [isHurt,      setIsHurt]      = useState(false);
  const [blinkOn,     setBlinkOn]     = useState(true);
  const [muzzle,      setMuzzle]      = useState(false);
  const [levelClear,  setLevelClear]  = useState(false);
  const [shaking,     setShaking]     = useState(false);
  const [bossFlash,   setBossFlash]   = useState(false);
  const [bossDead,    setBossDead]    = useState(false);
  const [bossEnraged, setBossEnraged] = useState(false);
  const [bossHatOff,  setBossHatOff]  = useState(false);
  const [phaseAlert,  setPhaseAlert]  = useState('');
  const [popups,      setPopups]      = useState([]);
  const [gibs,        setGibs]        = useState([]);

  const skullsRef    = useRef([]);
  const boltsRef     = useRef([]);
  const hatRef       = useRef(null);
  const bulletsRef   = useRef([]);
  const playerRef    = useRef({ x: 20, y: GROUND_Y, vy: 0, onGround: true });
  const dirRef       = useRef(1);
  const keysRef      = useRef({});
  const spaceRef     = useRef(false);
  const jumpPressRef = useRef(false);
  const livesRef     = useRef(3);
  const bossHpRef    = useRef(BOSS_HP_MAX);
  const scoreRef     = useRef(0);
  const invulRef     = useRef(false);
  const gameOverRef  = useRef(false);
  const clearRef     = useRef(false);
  const rafRef       = useRef(null);
  const fireRef      = useRef(null);
  const blinkRef     = useRef(null);
  const shakeTimerRef = useRef(null);
  const phaseTimerRef = useRef(null);
  const lastPhaseRef  = useRef(0);
  const lastSkullRef  = useRef(0);
  const lastBoltRef   = useRef(0);
  const lastHatRef    = useRef(0);

  // ── Key Input ──────────────────────────────────────────────────────────
  useEffect(() => {
    const fireBullet = () => {
      if (gameOverRef.current || clearRef.current) return;
      const p = playerRef.current;
      const dx = BOSS_X - p.x;
      const dy = BOSS_Y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const b = {
        id: uid(),
        x:  p.x + (dirRef.current > 0 ? 2 : -2),
        y:  p.y - 5,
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
      if (e.code === 'Space') { spaceRef.current = false; clearInterval(fireRef.current); }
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
      setTimeout(() => setPopups(ps => ps.filter(pp => pp.id !== p.id)), 1400);
    };

    const triggerShake = (ms = 300) => {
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
        HURT_QUOTES_L4[Math.floor(Math.random() * HURT_QUOTES_L4.length)], true);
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

    const spawnSkulls = (phase) => {
      const pd    = PHASE_DATA[phase];
      const count = pd.skullCount + (phase >= 2 ? Math.floor(Math.random() * 2) : 0);
      sfxBossLaugh();
      addPopup(BOSS_X - 10, BOSS_Y + 5, BOSS_TAUNTS[Math.floor(Math.random() * BOSS_TAUNTS.length)]);

      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          if (gameOverRef.current || clearRef.current) return;
          const spread = (i - (count - 1) / 2) * 9;
          const skull  = {
            id:  uid(),
            x:   BOSS_X + spread + (Math.random() - 0.5) * 3,
            y:   BOSS_Y + 6,
            vx:  spread * 0.055 + (Math.random() - 0.5) * 0.3,
            vy:  0.55 + Math.random() * 0.35,
            rot: Math.random() * 360,
          };
          skullsRef.current = [...skullsRef.current, skull];
          setSkulls([...skullsRef.current]);
        }, i * 220);
      }
    };

    const spawnBolt = () => {
      if (gameOverRef.current || clearRef.current) return;
      sfxBoltWhoosh();
      const fromLeft = Math.random() < 0.5;
      const bolt = {
        id: uid(),
        x:  fromLeft ? -5 : 105,
        y:  GROUND_Y,
        vx: fromLeft ? BOLT_SPEED : -BOLT_SPEED,
      };
      boltsRef.current = [...boltsRef.current, bolt];
      setBolts([...boltsRef.current]);
    };

    const spawnHat = () => {
      if (gameOverRef.current || clearRef.current || hatRef.current) return;
      sfxBossLaugh();
      setBossHatOff(true);
      addPopup(BOSS_X, BOSS_Y - 8, 'HAVE MY HAT, HERETIC!!!');
      const px = playerRef.current.x;
      const h  = {
        id:      uid(),
        x:       BOSS_X,
        y:       BOSS_Y + 4,
        vx:      (px > BOSS_X ? 1 : -1) * HAT_SPEED,
        vy:      0.4,
        bounces: 0,
        rot:     0,
      };
      hatRef.current = h;
      setHat(h);
    };

    const loop = ts => {
      if (gameOverRef.current || clearRef.current) return;

      const p     = playerRef.current;
      const keys  = keysRef.current;
      const hits  = BOSS_HP_MAX - bossHpRef.current;
      const phase = getPhase(hits);
      const pd    = PHASE_DATA[phase];

      // Phase transitions
      if (phase !== lastPhaseRef.current) {
        lastPhaseRef.current = phase;
        if (PHASE_MSGS[phase]) {
          clearTimeout(phaseTimerRef.current);
          setPhaseAlert(PHASE_MSGS[phase]);
          phaseTimerRef.current = setTimeout(() => setPhaseAlert(''), 2600);
        }
        if (phase >= 2) setBossEnraged(true);
      }

      // Spawn attacks
      if (bossHpRef.current > 0 && ts - lastSkullRef.current >= pd.skullInterval) {
        lastSkullRef.current = ts;
        spawnSkulls(phase);
      }
      if (pd.boltOn && ts - lastBoltRef.current >= pd.boltInterval) {
        lastBoltRef.current = ts;
        spawnBolt();
      }
      if (pd.hatOn && !hatRef.current && ts - lastHatRef.current >= pd.hatInterval) {
        lastHatRef.current = ts;
        spawnHat();
      }

      // Player movement
      let moved = false;
      if (keys['ArrowLeft'] || keys['KeyA']) {
        p.x = Math.max(PLAYER_MIN_X, p.x - PLAYER_SPEED);
        dirRef.current = -1;
        moved = true;
      }
      if (keys['ArrowRight'] || keys['KeyD']) {
        p.x = Math.min(PLAYER_MAX_X, p.x + PLAYER_SPEED);
        dirRef.current = 1;
        moved = true;
      }
      if (!moved) dirRef.current = p.x < BOSS_X ? 1 : -1;

      // Jump physics
      if (!p.onGround) {
        p.vy += GRAVITY;
        p.y  += p.vy;
        if (p.y >= GROUND_Y) {
          p.y = GROUND_Y; p.vy = 0; p.onGround = true;
          setIsJumping(false);
        }
      }

      setPlayerPos({ x: p.x, y: p.y });
      setPlayerDir(dirRef.current);
      setPlayerWalk(moved && p.onGround);

      // Move bullets
      bulletsRef.current = bulletsRef.current
        .map(b => ({ ...b, x: b.x + b.vx, y: b.y + b.vy }))
        .filter(b => b.y > -12 && b.x > -5 && b.x < 105);

      // Move skulls (fall with gravity)
      skullsRef.current = skullsRef.current
        .map(s => ({
          ...s,
          x:   s.x + s.vx,
          y:   s.y + s.vy,
          vy:  s.vy + SKULL_GRAV,
          rot: (s.rot + 3.5) % 360,
        }))
        .filter(s => s.y < GROUND_Y + 6 && s.x > -8 && s.x < 108);

      // Move brimstone bolts
      boltsRef.current = boltsRef.current
        .map(b => ({ ...b, x: b.x + b.vx }))
        .filter(b => b.x > -8 && b.x < 108);

      // Move hat
      if (hatRef.current) {
        const h = hatRef.current;
        let nx = h.x + h.vx;
        let nvy = h.vy + 0.035;
        let ny  = h.y + nvy;
        let nvx = h.vx;
        let bounces = h.bounces;
        let alive = true;

        if (ny >= GROUND_Y - 3) { ny = GROUND_Y - 3; nvy = -Math.abs(nvy) * 0.55; }
        if (nx <= 3)  { nx = 3;   nvx =  Math.abs(nvx); bounces++; }
        if (nx >= 97) { nx = 97;  nvx = -Math.abs(nvx); bounces++; }
        if (bounces >= 3 || ny > GROUND_Y + 8) alive = false;

        if (alive) {
          const nh = { ...h, x: nx, y: ny, vx: nvx, vy: nvy, bounces, rot: (h.rot + 9) % 360 };
          hatRef.current = nh;
          setHat(nh);
        } else {
          hatRef.current = null;
          setHat(null);
          setBossHatOff(false);
        }
      }

      // ── Bullet → Boss collision ──────────────────────────────────────
      if (bossHpRef.current > 0) {
        const hitIds = new Set();
        let dmg = 0;
        for (const b of bulletsRef.current) {
          const dx = b.x - BOSS_X;
          const dy = b.y - BOSS_Y;
          if (Math.sqrt(dx * dx + dy * dy) < 8.5) { hitIds.add(b.id); dmg++; }
        }
        if (dmg > 0) {
          bulletsRef.current = bulletsRef.current.filter(b => !hitIds.has(b.id));
          sfxBulletHit();
          const newHp = Math.max(0, bossHpRef.current - dmg);
          bossHpRef.current = newHp;
          setBossHp(newHp);
          setBossFlash(true);
          setTimeout(() => setBossFlash(false), 160);
          triggerShake(270);
          const gain = dmg * 300;
          scoreRef.current += gain;
          setScore(scoreRef.current);
          addPopup(BOSS_X - 8, BOSS_Y - 10, `UNHOLY HIT! +${gain}`, true);

          if (newHp <= 0) {
            clearRef.current = true;
            setBossDead(true);
            sfxExplosion();
            triggerShake(1800);
            const gbs = [];
            for (let i = 0; i < 24; i++) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 4 + Math.random() * 20;
              gbs.push({
                id:    uid(),
                x:     BOSS_X, y:     BOSS_Y,
                vx:    Math.cos(angle) * speed,
                vy:    Math.sin(angle) * speed,
                size:  0.4 + Math.random() * 1.6,
                color: GIB_COLORS[Math.floor(Math.random() * GIB_COLORS.length)],
              });
            }
            setGibs(gbs);
            setTimeout(() => setGibs([]), 1300);
            setTimeout(() => { setLevelClear(true); sfxLevelClear(); }, 2800);
            return;
          }
        }
      }

      // ── Hazard → Player collisions ───────────────────────────────────
      if (!invulRef.current) {
        // Skull hit
        const hitSkull = skullsRef.current.find(s => {
          const dx = s.x - p.x, dy = s.y - p.y;
          return Math.sqrt(dx * dx + dy * dy) < 5.5;
        });
        if (hitSkull) {
          skullsRef.current = skullsRef.current.filter(s => s.id !== hitSkull.id);
          handlePlayerHit();
        }

        // Brimstone bolt hit (floor-level, player must jump)
        if (!hitSkull) {
          const hitBolt = boltsRef.current.find(b => {
            const clearance = GROUND_Y - p.y;
            return Math.abs(b.x - p.x) < 5.5 && clearance < 9;
          });
          if (hitBolt) {
            boltsRef.current = boltsRef.current.filter(b => b.id !== hitBolt.id);
            handlePlayerHit();
          }
        }

        // Hat hit
        if (!hitSkull && hatRef.current) {
          const h = hatRef.current;
          const dx = h.x - p.x, dy = h.y - p.y;
          if (Math.sqrt(dx * dx + dy * dy) < 6.5) {
            hatRef.current = null;
            setHat(null);
            setBossHatOff(false);
            handlePlayerHit();
          }
        }
      }

      setSkulls([...skullsRef.current]);
      setBolts([...boltsRef.current]);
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
    <div className={`l4s-screen${shaking ? ' l4s-shake' : ''}${lives === 1 ? ' l4s-danger' : ''}`}>

      {/* ── ENVIRONMENT ──────────────────────────────────────────────── */}
      <div className="l4s-void" />
      <div className="l4s-ceiling-arch" />
      <div className="l4s-window l4s-win-l" />
      <div className="l4s-window l4s-win-r" />
      <div className="l4s-pillar l4s-pil-l" />
      <div className="l4s-pillar l4s-pil-r" />
      <div className="l4s-chain l4s-chn1" />
      <div className="l4s-chain l4s-chn2" />
      <div className="l4s-chain l4s-chn3" />
      <div className="l4s-altar-back" />
      <div className="l4s-altar-top" />
      <div className="l4s-candle l4s-cnd1"><div className="l4s-flame" /></div>
      <div className="l4s-candle l4s-cnd2"><div className="l4s-flame" /></div>
      <div className="l4s-candle l4s-cnd3"><div className="l4s-flame" /></div>
      <div className="l4s-candle l4s-cnd4"><div className="l4s-flame" /></div>
      <div className="l4s-floor" />
      <div className="l4s-floor-top" />
      <div className="l4s-tile l4s-tile1" /><div className="l4s-tile l4s-tile2" />
      <div className="l4s-tile l4s-tile3" /><div className="l4s-tile l4s-tile4" />
      <div className="l4s-tile l4s-tile5" /><div className="l4s-tile l4s-tile6" />
      <div className="l4s-penta" />
      <div className="l4s-vignette" />

      {/* ── GIB PARTICLES ────────────────────────────────────────────── */}
      {gibs.map(g => (
        <div key={g.id} className="l4s-gib" style={{
          left: `${g.x}%`, top: `${g.y}%`,
          width: `${g.size}vw`, height: `${g.size}vw`,
          background: g.color,
          '--gx': `${g.vx}vw`, '--gy': `${g.vy}vw`,
        }} />
      ))}

      {/* ── FALLING SKULLS ───────────────────────────────────────────── */}
      {skulls.map(s => (
        <div key={s.id} className="l4s-skull" style={{
          left: `${s.x}%`, top: `${s.y}%`,
          transform: `translate(-50%,-50%) rotate(${s.rot}deg)`,
        }}>
          <div className="l4sk-dome">
            <div className="l4sk-eye l4sk-eye-l" />
            <div className="l4sk-eye l4sk-eye-r" />
            <div className="l4sk-nose" />
          </div>
          <div className="l4sk-jaw">
            <div className="l4sk-tooth" /><div className="l4sk-tooth" />
            <div className="l4sk-tooth" /><div className="l4sk-tooth" />
          </div>
        </div>
      ))}

      {/* ── BRIMSTONE BOLTS ──────────────────────────────────────────── */}
      {bolts.map(b => (
        <div key={b.id} className="l4s-bolt" style={{
          left: `${b.x}%`, top: `${b.y}%`,
          transform: `translate(-50%,-50%) scaleX(${b.vx > 0 ? 1 : -1})`,
        }}>
          <div className="l4bt-trail" />
          <div className="l4bt-core" />
          <div className="l4bt-flame l4bt-f1" />
          <div className="l4bt-flame l4bt-f2" />
          <div className="l4bt-flame l4bt-f3" />
        </div>
      ))}

      {/* ── HAT BOOMERANG ────────────────────────────────────────────── */}
      {hat && (
        <div className="l4s-hat" style={{
          left: `${hat.x}%`, top: `${hat.y}%`,
          transform: `translate(-50%,-50%) rotate(${hat.rot}deg)`,
        }}>
          <div className="l4ht-peak-l" />
          <div className="l4ht-peak-r" />
          <div className="l4ht-band">
            <div className="l4ht-cross" />
          </div>
        </div>
      )}

      {/* ── BULLETS ──────────────────────────────────────────────────── */}
      {bullets.map(b => {
        const angle = Math.atan2(b.vy, b.vx) * 180 / Math.PI;
        return (
          <div key={b.id} className="l4s-bullet" style={{
            left: `${b.x}%`, top: `${b.y}%`,
            transform: `translate(-50%,-50%) rotate(${angle}deg)`,
          }} />
        );
      })}

      {/* ── LORD BONESAW BOSS ────────────────────────────────────────── */}
      {!bossDead && (
        <div
          className={`l4s-boss${bossFlash ? ' l4s-boss-flash' : ''}${bossEnraged ? ' l4s-boss-enraged' : ''}`}
          style={{ left: `${BOSS_X}%`, top: `${BOSS_Y}%` }}
        >
          {/* Mitre hat — hidden when hat is thrown */}
          {!bossHatOff && (
            <div className="l4b-mitre">
              <div className="l4b-peak-l" />
              <div className="l4b-peak-r" />
              <div className="l4b-band"><div className="l4b-cross" /></div>
            </div>
          )}

          {/* Skull head */}
          <div className="l4b-head">
            <div className="l4b-eye l4b-eye-l"><div className="l4b-pupil" /></div>
            <div className="l4b-eye l4b-eye-r"><div className="l4b-pupil" /></div>
            <div className="l4b-nose" />
            <div className="l4b-jaw">
              <div className="l4b-tooth" /><div className="l4b-tooth" />
              <div className="l4b-tooth" /><div className="l4b-tooth" />
              <div className="l4b-tooth" />
            </div>
          </div>

          {/* Collar */}
          <div className="l4b-collar" />

          {/* Robe */}
          <div className="l4b-robe">
            <div className="l4b-trim l4b-trim-l" />
            <div className="l4b-trim l4b-trim-r" />
            <div className="l4b-medal" />
          </div>

          {/* Arms */}
          <div className="l4b-arm l4b-arm-l"><div className="l4b-hand" /></div>
          <div className="l4b-arm l4b-arm-r"><div className="l4b-hand" /></div>

          {/* Staff */}
          <div className="l4b-staff">
            <div className="l4b-shaft" />
            <div className="l4b-curl" />
            <div className="l4b-gem" />
          </div>
        </div>
      )}

      {/* ── PLAYER ───────────────────────────────────────────────────── */}
      <div
        className={`l4s-player${isHurt ? ' l4s-player-hurt' : ''}${playerWalk ? ' walk-active' : ''}${isJumping ? ' l4s-player-jump' : ''}`}
        style={{
          left:      `${playerPos.x}%`,
          top:       `${playerPos.y}%`,
          transform: `translate(-50%,-100%) scaleX(${playerDir})`,
          opacity:   blinkOn ? 1 : 0.15,
        }}
      >
        <div className="l4sp-head">
          <div className="l4sp-brow l" /><div className="l4sp-brow r" />
          <div className="l4sp-eye l"><div className="l4sp-pupil" /></div>
          <div className="l4sp-eye r"><div className="l4sp-pupil" /></div>
          <div className="l4sp-mouth">
            <div className="l4sp-teeth-row">
              <div className="l4sp-fang" /><div className="l4sp-fang" />
            </div>
            <div className="l4sp-teeth-row">
              <div className="l4sp-tooth-b" /><div className="l4sp-tooth-b" />
            </div>
          </div>
        </div>
        <div className="l4sp-body">
          <div className="l4sp-shine" />
          <div className={`l4sp-gun${muzzle ? ' l4sp-gun-fire' : ''}`}>
            <div className="l4sp-stock" />
            <div className="l4sp-barrel" />
            {muzzle && <div className="l4sp-muzzle" />}
          </div>
        </div>
        <div className="l4sp-legs">
          <div className="l4sp-leg l" />
          <div className="l4sp-leg r" />
        </div>
      </div>

      {/* ── POPUPS ───────────────────────────────────────────────────── */}
      {popups.map(pp => (
        <div key={pp.id}
          className={`l4s-popup${pp.big ? ' l4s-popup-big' : ''}`}
          style={{ left: `${pp.x}%`, top: `${pp.y}%` }}>
          {pp.text}
        </div>
      ))}

      {phaseAlert && <div className="l4s-phase-alert">{phaseAlert}</div>}

      {/* ── HUD ──────────────────────────────────────────────────────── */}
      <div className="l4s-hud">
        <div className="l4s-hud-row">
          <div className="l4s-hud-lives">
            {[0,1,2].map(i => <span key={i}>{i < lives ? '❤️' : '🖤'}</span>)}
          </div>
          <div className="l4s-hud-boss-label">LORD BONESAW</div>
          <div className="l4s-hud-score">SCORE: {score}</div>
        </div>
        <div className="l4s-hp-bar-wrap">
          {Array.from({ length: BOSS_HP_MAX }).map((_, i) => (
            <div key={i} className={`l4s-hp-pip${i < bossHp ? ' full' : ''}`} />
          ))}
        </div>
        <div className="l4s-controls-hint">
          ↑ JUMP &nbsp;|&nbsp; SPACE SHOOT &nbsp;|&nbsp; ← → MOVE &nbsp;|&nbsp; DODGE THE SKULLS
        </div>
      </div>

      {/* ── HURT EFFECTS ─────────────────────────────────────────────── */}
      {isHurt && <div className="l4s-hurt-overlay" />}
      {isHurt && (
        <>
          <div className="l4s-blood-corner l4s-bc-tl" />
          <div className="l4s-blood-corner l4s-bc-tr" />
          <div className="l4s-blood-corner l4s-bc-bl" />
          <div className="l4s-blood-corner l4s-bc-br" />
        </>
      )}

      {/* ── LEVEL CLEAR ──────────────────────────────────────────────── */}
      {levelClear && (
        <div className="l4s-clear">
          <div className="l4s-clear-title">LORD BONESAW EXORCISED!</div>
          <div className="l4s-clear-sub">
            His holy robes? On the floor. His dignity? Gone. His jaw? Still somewhere.
            <br />Score: {score}
          </div>
          <button className="l4s-clear-btn" onClick={onLevelComplete}>FINISH →</button>
        </div>
      )}
    </div>
  );
}
