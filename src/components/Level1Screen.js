import React, { useEffect, useRef, useState } from 'react';
import './Level1Screen.css';
import { sfxShoot, sfxBulletHit, sfxPlayerHurt, sfxVenomHit, sfxLevelClear, sfxMissileLaunch, sfxExplosion } from '../sfx';

const GOAL                = 15;
const MAX_SNAKES          = 6;
const PLAYER_SPEED        = 0.65;
const BULLET_SPEED        = 1.8;
const FIRE_RATE           = 110;
const MISSILE_SPEED       = 1.6;
const MISSILE_TURN        = 0.13;
const MISSILES_PER_LEVEL  = 2;
const EXPLOSION_RADIUS    = 16;
const MAX_EXPLOSION_KILLS = 3;
const VENOM_SPEED         = 0.85;

const SNAKE_BASE_SPEEDS = [0.050, 0.066, 0.084];
const VENOM_INTERVALS   = [2600, 2000, 1550];
const SPAWN_COOLDOWNS   = [1900, 1500, 1150];

const GIB_COLORS = ['#ee0000','#cc0000','#aa0000','#dd1100','#881100','#ff2200'];

const SHOOT_BUBBLES = [
  'EAT BULLETS, REPTILE!',
  'GET BACK IN YOUR HOLE!',
  'I PAID FOR THESE BULLETS!',
  'THIS IS FOR MY CAT!',
  'NOT IN MY DESERT!!!',
  'HOMING MISSILE, BABY!!!',
  'TASTE THE RAINBOW OF PAIN!',
  'SURPRISE, SNAKE!!!',
];

const HURT_QUOTES = [
  'WHO AUTHORIZED THAT?!',
  'I FELT THAT IN MY SOUL.',
  'MY TAXES PAY FOR THIS??',
  'RUDE. EXTREMELY RUDE.',
  'COMPLETELY UNNECESSARY!',
];

const SNAKE_QUIPS = [
  'SLITHERED WRONG!',
  'NOPED OUT!',
  'HISS-TERICALLY DEAD!',
  'DE-FANGED!',
  'RIP SNEK!',
  'TERMINATED!',
  'VENTILATED!',
];

let _id = 1;
const uid = () => _id++;

function spawnPos() {
  const edge = Math.floor(Math.random() * 4);
  if (edge === 0) return { x: 8  + Math.random() * 84, y: 7  };
  if (edge === 1) return { x: 94, y: 12 + Math.random() * 72 };
  if (edge === 2) return { x: 8  + Math.random() * 84, y: 88 };
  return           { x: 4,  y: 12 + Math.random() * 72 };
}

function getPhase(kills) {
  if (kills >= 10) return 2;
  if (kills >= 5)  return 1;
  return 0;
}

export default function Level1Screen({ onLevelComplete, onGameOver }) {
  const [score,        setScore]        = useState(0);
  const [killCount,    setKillCount]    = useState(0);
  const [lives,        setLives]        = useState(3);
  const [snakes,       setSnakes]       = useState([]);
  const [bullets,      setBullets]      = useState([]);
  const [venom,        setVenom]        = useState([]);
  const [missiles,     setMissiles]     = useState([]);
  const [missilesLeft, setMissilesLeft] = useState(MISSILES_PER_LEVEL);
  const [explosions,   setExplosions]   = useState([]);
  const [dyingSnakes,  setDyingSnakes]  = useState([]);
  const [bloodSplats,  setBloodSplats]  = useState([]);
  const [gibs,         setGibs]         = useState([]);
  const [popups,       setPopups]       = useState([]);
  const [streakMsg,    setStreakMsg]     = useState('');
  const [streakKey,    setStreakKey]     = useState(0);
  const [shaking,      setShaking]      = useState(false);
  const [phaseAlert,   setPhaseAlert]   = useState('');
  const [playerPos,    setPlayerPos]    = useState({ x: 50, y: 65 });
  const [playerDir,    setPlayerDir]    = useState(1);
  const [playerWalk,   setPlayerWalk]   = useState(false);
  const [isHurt,       setIsHurt]       = useState(false);
  const [blinkOn,      setBlinkOn]      = useState(true);
  const [muzzle,       setMuzzle]       = useState(false);
  const [levelClear,   setLevelClear]   = useState(false);
  const [showBubble,   setShowBubble]   = useState(false);
  const [bubbleKey,    setBubbleKey]    = useState(0);
  const [bubbleText,   setBubbleText]   = useState('');

  const snakesRef        = useRef([]);
  const bulletsRef       = useRef([]);
  const venomRef         = useRef([]);
  const missilesRef      = useRef([]);
  const missilesLeftRef  = useRef(MISSILES_PER_LEVEL);
  const playerRef        = useRef({ x: 50, y: 65 });
  const dirRef           = useRef(1);
  const keysRef          = useRef({});
  const spaceRef         = useRef(false);
  const enterRef         = useRef(false);
  const livesRef         = useRef(3);
  const killsRef         = useRef(0);
  const scoreRef         = useRef(0);
  const invulRef         = useRef(false);
  const gameOverRef      = useRef(false);
  const clearRef         = useRef(false);
  const rafRef           = useRef(null);
  const fireRef          = useRef(null);
  const blinkRef         = useRef(null);
  const lastSpawnRef     = useRef(0);
  const lastPhaseRef     = useRef(0);
  const recentKillsRef   = useRef([]);
  const streakTimerRef   = useRef(null);
  const shakeTimerRef    = useRef(null);
  const phaseTimerRef    = useRef(null);

  useEffect(() => {
    const fireBullet = () => {
      if (gameOverRef.current || clearRef.current) return;
      const dir = dirRef.current;
      const p   = playerRef.current;
      const b   = { id: uid(), x: p.x + dir * 4.5, y: p.y - 1, vx: dir * BULLET_SPEED, vy: 0 };
      bulletsRef.current = [...bulletsRef.current, b];
      setBullets(bs => [...bs, b]);
      sfxShoot();
      setMuzzle(true);
      setTimeout(() => setMuzzle(false), 80);
    };

    const fireMissile = () => {
      if (gameOverRef.current || clearRef.current) return;
      if (missilesLeftRef.current <= 0) return;
      const dir = dirRef.current;
      const p   = playerRef.current;
      const m   = { id: uid(), x: p.x + dir * 5.5, y: p.y - 1.5, vx: dir * MISSILE_SPEED, vy: 0 };
      missilesRef.current = [...missilesRef.current, m];
      setMissiles([...missilesRef.current]);
      missilesLeftRef.current -= 1;
      setMissilesLeft(missilesLeftRef.current);
      sfxMissileLaunch();
      setBubbleText(SHOOT_BUBBLES[Math.floor(Math.random() * SHOOT_BUBBLES.length)]);
      setShowBubble(true);
      setBubbleKey(k => k + 1);
      setTimeout(() => setShowBubble(false), 1800);
    };

    const onDown = (e) => {
      keysRef.current[e.code] = true;
      if (e.code === 'Space' && !spaceRef.current) {
        spaceRef.current = true;
        fireBullet();
        fireRef.current = setInterval(fireBullet, FIRE_RATE);
      }
      if (e.code === 'Enter' && !enterRef.current) {
        enterRef.current = true;
        fireMissile();
      }
      if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.code)) e.preventDefault();
    };
    const onUp = (e) => {
      delete keysRef.current[e.code];
      if (e.code === 'Space') { spaceRef.current = false; clearInterval(fireRef.current); }
      if (e.code === 'Enter') { enterRef.current = false; }
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup',   onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup',   onUp);
      clearInterval(fireRef.current);
    };
  }, []);

  useEffect(() => {
    const venomTimers = {};

    const addPopup = (x, y, text, big = false) => {
      const p = { id: uid(), x, y, text, big };
      setPopups(ps => [...ps, p]);
      setTimeout(() => setPopups(ps => ps.filter(pp => pp.id !== p.id)), 1300);
    };

    const showStreak = (msg) => {
      clearTimeout(streakTimerRef.current);
      setStreakKey(k => k + 1);
      setStreakMsg(msg);
      streakTimerRef.current = setTimeout(() => setStreakMsg(''), 1700);
    };

    const triggerExplosion = (x, y, killCt) => {
      sfxExplosion();
      const exp = { id: uid(), x, y };
      setExplosions(exps => [...exps, exp]);
      setTimeout(() => setExplosions(exps => exps.filter(e => e.id !== exp.id)), 750);
      clearTimeout(shakeTimerRef.current);
      setShaking(true);
      shakeTimerRef.current = setTimeout(() => setShaking(false), 380);
      const bonus = killCt * 100;
      const label = killCt >= 3 ? `+${bonus} TRIPLE!` : killCt >= 2 ? `+${bonus} BOOM!` : `+${bonus}`;
      addPopup(x, y - 5, label, killCt >= 2);
    };

    const handleHit = (type) => {
      if (invulRef.current || gameOverRef.current) return;
      invulRef.current = true;
      if (type === 'venom') sfxVenomHit(); else sfxPlayerHurt();
      setIsHurt(true);
      setTimeout(() => setIsHurt(false), 380);
      addPopup(playerRef.current.x, playerRef.current.y - 10,
        HURT_QUOTES[Math.floor(Math.random() * HURT_QUOTES.length)], true);
      const nl = livesRef.current - 1;
      livesRef.current = nl;
      setLives(nl);
      if (nl <= 0) {
        gameOverRef.current = true;
        setTimeout(() => onGameOver(scoreRef.current), 900);
        return;
      }
      let b = true;
      blinkRef.current = setInterval(() => { b = !b; setBlinkOn(b); }, 120);
      setTimeout(() => { clearInterval(blinkRef.current); setBlinkOn(true); invulRef.current = false; }, 1380);
    };

    const loop = (ts) => {
      if (gameOverRef.current || clearRef.current) return;

      const keys  = keysRef.current;
      const p     = playerRef.current;
      const phase = getPhase(killsRef.current);

      if (phase !== lastPhaseRef.current) {
        lastPhaseRef.current = phase;
        const msgs = ['', 'SNAKES TOOK STEROIDS!', 'ABSOLUTE SNAKE HELL!!!'];
        if (msgs[phase]) {
          clearTimeout(phaseTimerRef.current);
          setPhaseAlert(msgs[phase]);
          phaseTimerRef.current = setTimeout(() => setPhaseAlert(''), 2200);
        }
      }

      if (ts - lastSpawnRef.current >= SPAWN_COOLDOWNS[phase] &&
          snakesRef.current.length < MAX_SNAKES &&
          killsRef.current < GOAL) {
        lastSpawnRef.current = ts;
        const pos = spawnPos();
        const spd = SNAKE_BASE_SPEEDS[phase] + (Math.random() - 0.5) * 0.01;
        const s   = { id: uid(), x: pos.x, y: pos.y, speed: spd, hp: 2 };
        snakesRef.current = [...snakesRef.current, s];
        setSnakes([...snakesRef.current]);
      }

      let moved = false;
      if (keys['ArrowLeft']  || keys['KeyA']) { p.x = Math.max(3,  p.x - PLAYER_SPEED); dirRef.current = -1; moved = true; }
      if (keys['ArrowRight'] || keys['KeyD']) { p.x = Math.min(93, p.x + PLAYER_SPEED); dirRef.current =  1; moved = true; }
      if (keys['ArrowUp']    || keys['KeyW']) { p.y = Math.max(8,  p.y - PLAYER_SPEED); moved = true; }
      if (keys['ArrowDown']  || keys['KeyS']) { p.y = Math.min(85, p.y + PLAYER_SPEED); moved = true; }
      if (moved) { setPlayerPos({ x: p.x, y: p.y }); setPlayerDir(dirRef.current); }
      setPlayerWalk(moved);

      const venomInterval = VENOM_INTERVALS[phase];
      const newVenom = [];
      snakesRef.current = snakesRef.current.map(s => {
        const dx   = p.x - s.x;
        const dy   = p.y - s.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const spd  = s.speed || SNAKE_BASE_SPEEDS[0];
        let nx = dist > 0.01 ? s.x + (dx / dist) * spd : s.x;
        let ny = dist > 0.01 ? s.y + (dy / dist) * spd : s.y;

        for (const other of snakesRef.current) {
          if (other.id === s.id) continue;
          const sdx = nx - other.x, sdy = ny - other.y;
          const sd  = Math.sqrt(sdx * sdx + sdy * sdy);
          if (sd < 8 && sd > 0.01) { const push = ((8 - sd) / 8) * 0.14; nx += (sdx / sd) * push; ny += (sdy / sd) * push; }
        }

        if (!venomTimers[s.id]) venomTimers[s.id] = ts + 800 + Math.random() * 1200;
        if (ts - venomTimers[s.id] >= venomInterval) {
          venomTimers[s.id] = ts;
          if (dist > 2) {
            const baseAngle = Math.atan2(dy, dx);
            [-0.35, 0.35].forEach(offset => {
              const a = baseAngle + offset;
              newVenom.push({ id: uid(), x: nx, y: ny, vx: Math.cos(a) * VENOM_SPEED, vy: Math.sin(a) * VENOM_SPEED });
            });
          }
        }
        return { ...s, x: nx, y: ny };
      });
      if (newVenom.length) venomRef.current = [...venomRef.current, ...newVenom];

      bulletsRef.current = bulletsRef.current
        .map(b => ({ ...b, x: b.x + b.vx, y: b.y + b.vy }))
        .filter(b => b.x > -2 && b.x < 102 && b.y > -2 && b.y < 102);

      venomRef.current = venomRef.current
        .map(v => ({ ...v, x: v.x + v.vx, y: v.y + v.vy }))
        .filter(v => v.x > -2 && v.x < 102 && v.y > -2 && v.y < 102);

      missilesRef.current = missilesRef.current
        .map(m => {
          if (snakesRef.current.length === 0) return { ...m, x: m.x + m.vx, y: m.y + m.vy };
          let nearest = snakesRef.current[0], nearDist = Infinity;
          for (const s of snakesRef.current) {
            const ddx = s.x - m.x, ddy = s.y - m.y;
            const d = Math.sqrt(ddx * ddx + ddy * ddy);
            if (d < nearDist) { nearDist = d; nearest = s; }
          }
          const ddx = nearest.x - m.x, ddy = nearest.y - m.y;
          const d = Math.sqrt(ddx * ddx + ddy * ddy);
          if (d < 0.01) return { ...m, x: m.x + m.vx, y: m.y + m.vy };
          const tvx = (ddx / d) * MISSILE_SPEED, tvy = (ddy / d) * MISSILE_SPEED;
          let nvx = m.vx + (tvx - m.vx) * MISSILE_TURN;
          let nvy = m.vy + (tvy - m.vy) * MISSILE_TURN;
          const spd = Math.sqrt(nvx * nvx + nvy * nvy);
          if (spd > 0.01) { nvx = (nvx / spd) * MISSILE_SPEED; nvy = (nvy / spd) * MISSILE_SPEED; }
          return { ...m, x: m.x + nvx, y: m.y + nvy, vx: nvx, vy: nvy };
        })
        .filter(m => m.x > -5 && m.x < 105 && m.y > -5 && m.y < 105);

      // Collision detection
      const deadFromBullets    = new Set();
      const deadFromExplosions = new Set();
      const hurtFromBullets    = new Set();
      const hurtBullets        = new Set();
      const usedBullets        = new Set();
      const usedMissiles       = new Set();

      for (const b of bulletsRef.current) {
        for (const s of snakesRef.current) {
          if (deadFromBullets.has(s.id) || hurtFromBullets.has(s.id)) continue;
          const dx = b.x - s.x, dy = b.y - s.y;
          if (Math.sqrt(dx * dx + dy * dy) < 6) {
            if ((s.hp || 2) > 1) { hurtFromBullets.add(s.id); hurtBullets.add(b.id); }
            else                 { deadFromBullets.add(s.id);  usedBullets.add(b.id); }
          }
        }
      }

      // First-hit injury: slow snake, mark injured, consume bullet
      if (hurtFromBullets.size > 0) {
        sfxBulletHit();
        snakesRef.current = snakesRef.current.map(s =>
          hurtFromBullets.has(s.id) ? { ...s, hp: 1, speed: s.speed * 0.6, injured: true } : s
        );
        bulletsRef.current = bulletsRef.current.filter(b => !hurtBullets.has(b.id));
      }

      for (const m of missilesRef.current) {
        if (usedMissiles.has(m.id)) continue;
        for (const s of snakesRef.current) {
          if (deadFromBullets.has(s.id) || deadFromExplosions.has(s.id)) continue;
          const dx = m.x - s.x, dy = m.y - s.y;
          if (Math.sqrt(dx * dx + dy * dy) < 5) {
            usedMissiles.add(m.id);
            let kc = 0;
            for (const s2 of snakesRef.current) {
              if (deadFromBullets.has(s2.id) || deadFromExplosions.has(s2.id)) continue;
              if (kc >= MAX_EXPLOSION_KILLS) break;
              const dx2 = m.x - s2.x, dy2 = m.y - s2.y;
              if (Math.sqrt(dx2 * dx2 + dy2 * dy2) < EXPLOSION_RADIUS) { deadFromExplosions.add(s2.id); kc++; }
            }
            triggerExplosion(m.x, m.y, kc);
            break;
          }
        }
      }

      const allDead = new Set([...deadFromBullets, ...deadFromExplosions]);

      if (allDead.size > 0) {
        const pg = playerRef.current;

        // Streak (before popups so we have the multiplier)
        recentKillsRef.current.push(...Array(allDead.size).fill(ts));
        recentKillsRef.current = recentKillsRef.current.filter(t => ts - t < 2200);
        const streak = recentKillsRef.current.length;
        const multiplier = streak >= 3 ? 3 : streak >= 2 ? 2 : 1;
        if      (streak >= 8) showStreak('SNAKEPOCALYPSE!!!');
        else if (streak >= 5) showStreak('SNAKE MASSACRE!');
        else if (streak >= 3) showStreak('TRIPLE KILL! 3×');
        else if (streak >= 2) showStreak('DOUBLE KILL! 2×');

        // Death visuals
        const dyingData = snakesRef.current
          .filter(s => allDead.has(s.id))
          .map(s => ({ dieId: uid(), x: s.x, y: s.y, dir: s.x < pg.x ? 1 : -1 }));
        if (dyingData.length > 0) {
          setDyingSnakes(ds => [...ds, ...dyingData]);
          const dieIds = dyingData.map(d => d.dieId);
          setTimeout(() => setDyingSnakes(ds => ds.filter(d => !dieIds.includes(d.dieId))), 450);
        }

        // Blood splats — persistent 8 seconds
        const splatData = snakesRef.current
          .filter(s => allDead.has(s.id))
          .map(s => ({ splatId: uid(), x: s.x, y: s.y, rot: Math.floor(Math.random() * 360) }));
        if (splatData.length > 0) {
          setBloodSplats(sp => [...sp, ...splatData]);
          const splatIds = splatData.map(d => d.splatId);
          setTimeout(() => setBloodSplats(sp => sp.filter(s => !splatIds.includes(s.splatId))), 3000);
        }

        // Gib particles
        const newGibs = [];
        snakesRef.current.filter(s => allDead.has(s.id)).forEach(s => {
          for (let i = 0; i < 7; i++) {
            const angle = (i / 7) * Math.PI * 2 + (Math.random() - 0.5) * 0.7;
            const speed = 4 + Math.random() * 9;
            newGibs.push({ id: uid(), x: s.x, y: s.y,
              vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
              size: 0.35 + Math.random() * 0.75,
              color: GIB_COLORS[Math.floor(Math.random() * GIB_COLORS.length)] });
          }
        });
        if (newGibs.length > 0) {
          setGibs(gs => [...gs, ...newGibs]);
          const gibIds = newGibs.map(g => g.id);
          setTimeout(() => setGibs(gs => gs.filter(g => !gibIds.includes(g.id))), 800);
        }

        // Score popups with multiplier + snake death quips
        snakesRef.current.filter(s => deadFromBullets.has(s.id)).forEach(s => {
          sfxBulletHit();
          addPopup(s.x, s.y - 4, `+${100 * multiplier}`);
          addPopup(s.x, s.y - 10, SNAKE_QUIPS[Math.floor(Math.random() * SNAKE_QUIPS.length)]);
        });

        allDead.forEach(id => delete venomTimers[id]);
        bulletsRef.current  = bulletsRef.current.filter(b => !usedBullets.has(b.id));
        missilesRef.current = missilesRef.current.filter(m => !usedMissiles.has(m.id));
        snakesRef.current   = snakesRef.current.filter(s => !allDead.has(s.id));

        const nk = killsRef.current + allDead.size;
        killsRef.current = nk;
        setKillCount(nk);
        const scoreGain = allDead.size * 100 * multiplier;
        scoreRef.current += scoreGain;
        setScore(scoreRef.current);

        if (nk >= GOAL) {
          clearRef.current = true;
          setLevelClear(true);
          sfxLevelClear();
          return;
        }
      } else if (usedMissiles.size > 0) {
        missilesRef.current = missilesRef.current.filter(m => !usedMissiles.has(m.id));
      }

      if (!invulRef.current) {
        const hv = venomRef.current.find(v => {
          const dx = v.x - p.x, dy = v.y - p.y;
          return Math.sqrt(dx * dx + dy * dy) < 5;
        });
        if (hv) { venomRef.current = venomRef.current.filter(v => v.id !== hv.id); handleHit('venom'); }
      }

      if (!invulRef.current) {
        const bs = snakesRef.current.find(s => {
          const dx = s.x - p.x, dy = s.y - p.y;
          return Math.sqrt(dx * dx + dy * dy) < 7;
        });
        if (bs) handleHit('bite');
      }

      setSnakes([...snakesRef.current]);
      setBullets([...bulletsRef.current]);
      setVenom([...venomRef.current]);
      setMissiles([...missilesRef.current]);

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearInterval(blinkRef.current);
      clearTimeout(streakTimerRef.current);
      clearTimeout(shakeTimerRef.current);
      clearTimeout(phaseTimerRef.current);
    };
  }, [onLevelComplete, onGameOver]);

  const phase = getPhase(killCount);
  const phaseLabels = ['', 'FASTER!', 'DANGER!'];

  const snakeBody = (
    <div className="l1s-slither">
      <div className="l1s-head">
        <div className="l1s-horn l1s-horn-1" />
        <div className="l1s-horn l1s-horn-2" />
        <div className="l1s-brow l1s-brow-l" />
        <div className="l1s-brow l1s-brow-r" />
        <div className="l1s-eye l1s-eye-l"><div className="l1s-pupil" /></div>
        <div className="l1s-eye l1s-eye-r"><div className="l1s-pupil" /></div>
        <div className="l1s-nostril" />
        <div className="l1s-tongue" />
      </div>
      <div className="l1s-body"><div className="l1s-scales" /></div>
      <div className="l1s-midseg"><div className="l1s-scales" /></div>
      <div className="l1s-taper" />
      <div className="l1s-tail" />
    </div>
  );

  return (
    <div className={`l1-screen${shaking ? ' l1-shaking' : ''}${lives === 1 ? ' l1-danger' : ''}`}>
      {/* Environment */}
      <div className="l1-sky" />
      <div className="l1-stars" />
      <div className="l1-sun" />
      <div className="l1-sun-glow" />
      <div className="l1-cloud l1-cloud1" />
      <div className="l1-cloud l1-cloud2" />
      <div className="l1-dune l1-dune1" />
      <div className="l1-dune l1-dune2" />
      <div className="l1-dune l1-dune3" />
      <div className="l1-ground" />
      <div className="l1-ground-detail" />
      <div className="l1-cactus l1-cactus1"><div className="l1c-body"/><div className="l1c-arm l"/><div className="l1c-arm r"/></div>
      <div className="l1-cactus l1-cactus2"><div className="l1c-body"/><div className="l1c-arm l"/></div>
      <div className="l1-cactus l1-cactus3"><div className="l1c-body l1c-body-sm"/><div className="l1c-arm r l1c-arm-sm"/></div>
      <div className="l1-rock l1-rock1" />
      <div className="l1-rock l1-rock2" />
      <div className="l1-rock l1-rock3" />
      <div className="l1-vignette" />

      {/* Gib particles */}
      {gibs.map(g => (
        <div key={g.id} className="l1-gib" style={{
          left: `${g.x}%`, top: `${g.y}%`,
          width: `${g.size}vw`, height: `${g.size}vw`,
          background: g.color,
          '--gx': `${g.vx}vw`, '--gy': `${g.vy}vw`,
        }} />
      ))}

      {/* Blood splats */}
      {bloodSplats.map(s => (
        <div key={s.splatId} className="l1-blood-splat" style={{
          left: `${s.x}%`, top: `${s.y}%`,
          transform: `translate(-50%, -50%) rotate(${s.rot}deg)`,
        }} />
      ))}

      {/* Explosions */}
      {explosions.map(e => (
        <div key={e.id} className="l1-explosion" style={{ left: `${e.x}%`, top: `${e.y}%` }} />
      ))}

      {/* Venom */}
      {venom.map(v => (
        <div key={v.id} className="l1-venom" style={{ left: `${v.x}%`, top: `${v.y}%` }} />
      ))}

      {/* Bullets */}
      {bullets.map(b => (
        <div key={b.id} className="l1-bullet" style={{ left: `${b.x}%`, top: `${b.y}%` }} />
      ))}

      {/* Missiles */}
      {missiles.map(m => {
        const angle = Math.atan2(m.vy, m.vx) * 180 / Math.PI;
        return (
          <div key={m.id} className="l1-missile" style={{
            left: `${m.x}%`, top: `${m.y}%`,
            transform: `translate(-50%,-50%) rotate(${angle}deg)`,
          }} />
        );
      })}

      {/* Dying snakes */}
      {dyingSnakes.map(s => (
        <div key={s.dieId} className="l1-snake-dying-wrap" style={{
          left: `${s.x}%`, top: `${s.y}%`,
          transform: `translate(-50%,-50%) scaleX(${s.dir}) scale(0.9)`,
        }}>
          <div className="l1-snake l1-snake-dying">{snakeBody}</div>
        </div>
      ))}

      {/* Live snakes */}
      {snakes.map(s => (
        <div key={s.id}
          className={`l1-snake${s.injured ? ' l1-snake-injured' : ''}`}
          style={{
            left: `${s.x}%`, top: `${s.y}%`,
            transform: `translate(-50%,-50%) scaleX(${s.x < playerRef.current.x ? 1 : -1}) scale(0.9)`,
            filter: [
              phase >= 2     ? 'drop-shadow(0 0 0.9vw rgba(255,30,0,0.9))' : '',
              s.injured      ? 'drop-shadow(0 0 0.6vw rgba(255,160,0,0.9))' : '',
              'drop-shadow(0 0.3vw 0.6vw rgba(0,0,0,0.55))',
            ].filter(Boolean).join(' '),
          }}>
          {snakeBody}
        </div>
      ))}

      {/* Player */}
      <div
        className={`l1-player${isHurt ? ' l1-player-hurt' : ''}${playerWalk ? ' walk-active' : ''}`}
        style={{
          left:      `${playerPos.x}%`,
          top:       `${playerPos.y}%`,
          transform: `translate(-50%,-100%) scaleX(${playerDir})`,
          opacity:   blinkOn ? 1 : 0.15,
        }}
      >
        <div className="l1p-head">
          <div className="l1p-brow l" /><div className="l1p-brow r" />
          <div className="l1p-eye l"><div className="l1p-pupil" /></div>
          <div className="l1p-eye r"><div className="l1p-pupil" /></div>
          <div className="l1p-mouth">
            <div className="l1p-teeth-row">
              <div className="l1p-fang" /><div className="l1p-fang" />
            </div>
            <div className="l1p-teeth-row">
              <div className="l1p-tooth-b" /><div className="l1p-tooth-b" />
            </div>
          </div>
        </div>
        <div className="l1p-body">
          <div className="l1p-body-shine" />
          <div className={`l1p-gun${muzzle ? ' l1p-gun-fire' : ''}`}>
            <div className="l1p-stock" />
            <div className="l1p-barrel" />
            {muzzle && <div className="l1p-muzzle" />}
          </div>
        </div>
        <div className="l1p-legs">
          <div className="l1p-leg l" />
          <div className="l1p-leg r" />
        </div>
      </div>

      {showBubble && (
        <div key={bubbleKey} className="l1-speech-bubble" style={{
          left: `${playerPos.x + playerDir * 5}%`,
          top:  `${playerPos.y - 16}%`,
        }}>
          {bubbleText}
        </div>
      )}

      {popups.map(pp => (
        <div key={pp.id} className={`l1-popup${pp.big ? ' l1-popup-big' : ''}`}
          style={{ left: `${pp.x}%`, top: `${pp.y}%` }}>
          {pp.text}
        </div>
      ))}

      {streakMsg && <div key={streakKey} className="l1-streak">{streakMsg}</div>}
      {phaseAlert && <div className="l1-phase-alert">{phaseAlert}</div>}

      {/* HUD */}
      <div className="l1-hud">
        <div className="l1-hud-content">
          <div className="l1-hud-lives">
            {[0,1,2].map(i => <span key={i}>{i < lives ? '❤️' : '🖤'}</span>)}
          </div>
          <div className="l1-hud-kills">
            KILLS: {killCount} / {GOAL}
            {phase > 0 && <span className={`l1-hud-phase p${phase}`}> [{phaseLabels[phase]}]</span>}
          </div>
          <div className={`l1-hud-missiles${missilesLeft === 0 ? ' empty' : ''}`}>
            {'\u{1F680}'} {missilesLeft > 0 ? Array(missilesLeft).fill('●').join(' ') : '—'}
          </div>
          <div className="l1-hud-score">SCORE: {score}</div>
        </div>
        <div className="l1-progress-bar">
          <div className="l1-progress-fill" style={{ width: `${(killCount / GOAL) * 100}%` }} />
        </div>
      </div>

      {isHurt && <div className="l1-hurt-overlay" />}
      {isHurt && (
        <>
          <div className="l1-blood-corner l1-bc-tl" />
          <div className="l1-blood-corner l1-bc-tr" />
          <div className="l1-blood-corner l1-bc-bl" />
          <div className="l1-blood-corner l1-bc-br" />
        </>
      )}
      {levelClear && (
        <div className="l1-clear">
          <div className="l1-clear-title">DESERT CLEARED!</div>
          <div className="l1-clear-sub">{GOAL} snakes deleted from existence. Score: {score}</div>
          <button className="l1-clear-btn" onClick={onLevelComplete}>CONTINUE →</button>
        </div>
      )}
    </div>
  );
}
