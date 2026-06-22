import React, { useEffect, useRef, useState } from 'react';
import './Level2Screen.css';
import { sfxShoot, sfxBulletHit, sfxPlayerHurt, sfxVenomHit, sfxLevelClear, sfxMissileLaunch, sfxExplosion } from '../sfx';

const GOAL                = 15;
const MAX_MONKEYS         = 10;
const PLAYER_SPEED        = 0.65;
const BULLET_SPEED        = 1.8;
const FIRE_RATE           = 110;
const MISSILE_SPEED       = 1.6;
const MISSILE_TURN        = 0.13;
const MISSILES_PER_LEVEL  = 2;
const EXPLOSION_RADIUS    = 16;
const MAX_EXPLOSION_KILLS = 3;
const CHUCK_SPEED         = 1.0;

const MONKEY_BASE_SPEEDS = [0.062, 0.082, 0.104];
const CHUCK_INTERVALS    = [1300, 900, 600];
const SPAWN_COOLDOWNS    = [1350, 1000, 750];

const GIB_COLORS = ['#ee0000','#cc0000','#aa0000','#dd1100','#881100','#ff2200'];

const SHOOT_BUBBLES_L2 = [
  'KARATE THIS, MONKEY!',
  'BULLETS BEAT BANANAS!',
  'NOT EVEN CLOSE, PRIMATE!',
  'FLIP ON THIS, IDIOT!',
  'WHO TAUGHT YOU KARATE??',
  'HOMING MISSILE, SUCKERS!!!',
  'GO BACK TO THE ZOO!!!',
  'TAKE THAT, APE BRAIN!',
];

const HURT_QUOTES_L2 = [
  'A MONKEY HIT ME. A MONKEY.',
  'THAT WAS A BANANA??',
  'ABSOLUTE DISRESPECT.',
  'I AM GOING TO LOSE IT.',
  'NOT THE FACE. NOT THE FACE.',
];

const MONKEY_QUIPS = [
  'OOH OOH AHHHHH... DEAD.',
  'NO MORE FLIPPING!',
  'DEFUNDED!',
  'PRIMATE DOWN!',
  'DE-MONKEYFIED!',
  'KARATE FAILED HIM!',
  'GONE BANANAS... PERMANENTLY.',
];

const NUKE_BLOOD_COLORS  = ['#ee0000','#cc0000','#aa0000','#ff2200','#dd1100','#ff4400','#bb0000'];
const NUKE_FLESH_COLORS  = ['#ffaa77','#ee8855','#dd7744','#cc6633','#bb5522','#e8906a'];
const NUKE_BONE_COLORS   = ['#f5f0e8','#eceae0','#dddbd0','#d0cdc4','#e8e5da','#f0ece0'];

// Pre-computed rain drop data (no recalculation on render)
const RAIN_DROPS = Array.from({ length: 44 }, (_, i) => ({
  id: i,
  left: parseFloat(((i * 261.8) % 115 - 5).toFixed(1)),
  delay: parseFloat(((i * 1.618) % 2.4).toFixed(2)),
  dur:   parseFloat((1.1 + (i % 7) * 0.11).toFixed(2)),
  opa:   parseFloat((0.10 + (i % 5) * 0.06).toFixed(2)),
  h:     parseFloat((1.6 + (i % 4) * 0.38).toFixed(1)),
}));

let _id = 1000;
const uid = () => _id++;

function spawnPos() {
  const fromLeft = Math.random() < 0.5;
  return { x: fromLeft ? 3 : 97, y: 18 + Math.random() * 56 };
}

function getPhase(kills) {
  if (kills >= 10) return 2;
  if (kills >= 5)  return 1;
  return 0;
}

export default function Level2Screen({ onLevelComplete, onGameOver }) {
  const [score,        setScore]        = useState(0);
  const [killCount,    setKillCount]    = useState(0);
  const [lives,        setLives]        = useState(3);
  const [monkeys,      setMonkeys]      = useState([]);
  const [bullets,      setBullets]      = useState([]);
  const [chucks,       setChucks]       = useState([]);
  const [missiles,     setMissiles]     = useState([]);
  const [missilesLeft, setMissilesLeft] = useState(MISSILES_PER_LEVEL);
  const [explosions,   setExplosions]   = useState([]);
  const [dyingMonkeys, setDyingMonkeys] = useState([]);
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
  const [showBubble,         setShowBubble]         = useState(false);
  const [bubbleKey,          setBubbleKey]          = useState(0);
  const [bubbleText,         setBubbleText]         = useState('');
  const [secretWeaponBubble, setSecretWeaponBubble] = useState(false);
  const [nukeActive,         setNukeActive]         = useState(false);
  const [nukeHint,           setNukeHint]           = useState(false);

  const monkeysRef       = useRef([]);
  const bulletsRef       = useRef([]);
  const chucksRef        = useRef([]);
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
  const gamePhaseRef     = useRef('normal');
  const nukeRef          = useRef(false);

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
      setBubbleText(SHOOT_BUBBLES_L2[Math.floor(Math.random() * SHOOT_BUBBLES_L2.length)]);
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
        if (gamePhaseRef.current === 'finalWave') {
          nukeRef.current = true;
        } else {
          fireMissile();
        }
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
    const chuckTimers = {};
    const flipTimers  = {};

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
      if (type === 'chuck') sfxVenomHit(); else sfxPlayerHurt();
      setIsHurt(true);
      setTimeout(() => setIsHurt(false), 380);
      addPopup(playerRef.current.x, playerRef.current.y - 10,
        HURT_QUOTES_L2[Math.floor(Math.random() * HURT_QUOTES_L2.length)], true);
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
        const msgs = ['', 'MONKEYS FOUND THE PROTEIN SHAKES!', 'ABSOLUTE BANANA CHAOS!!!'];
        if (msgs[phase]) {
          clearTimeout(phaseTimerRef.current);
          setPhaseAlert(msgs[phase]);
          phaseTimerRef.current = setTimeout(() => setPhaseAlert(''), 2200);
        }
      }

      if (ts - lastSpawnRef.current >= SPAWN_COOLDOWNS[phase] &&
          monkeysRef.current.length < MAX_MONKEYS &&
          killsRef.current < GOAL &&
          gamePhaseRef.current === 'normal') {
        lastSpawnRef.current = ts;
        const pos = spawnPos();
        const spd = MONKEY_BASE_SPEEDS[phase] + (Math.random() - 0.5) * 0.012;
        const m   = { id: uid(), x: pos.x, y: pos.y, speed: spd, hp: 2 };
        monkeysRef.current = [...monkeysRef.current, m];
        setMonkeys([...monkeysRef.current]);
      }

      let moved = false;
      if (keys['ArrowLeft']  || keys['KeyA']) { p.x = Math.max(3,  p.x - PLAYER_SPEED); dirRef.current = -1; moved = true; }
      if (keys['ArrowRight'] || keys['KeyD']) { p.x = Math.min(93, p.x + PLAYER_SPEED); dirRef.current =  1; moved = true; }
      if (keys['ArrowUp']    || keys['KeyW']) { p.y = Math.max(8,  p.y - PLAYER_SPEED); moved = true; }
      if (keys['ArrowDown']  || keys['KeyS']) { p.y = Math.min(85, p.y + PLAYER_SPEED); moved = true; }
      if (moved) { setPlayerPos({ x: p.x, y: p.y }); setPlayerDir(dirRef.current); }
      setPlayerWalk(moved);

      const chuckInterval = CHUCK_INTERVALS[phase];
      const newChucks = [];
      monkeysRef.current = monkeysRef.current.map(m => {
        const dx   = p.x - m.x;
        const dy   = p.y - m.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const spd  = m.speed || MONKEY_BASE_SPEEDS[0];
        let nx = dist > 0.01 ? m.x + (dx / dist) * spd : m.x;
        let ny = dist > 0.01 ? m.y + (dy / dist) * spd : m.y;

        for (const other of monkeysRef.current) {
          if (other.id === m.id) continue;
          const sdx = nx - other.x, sdy = ny - other.y;
          const sd  = Math.sqrt(sdx * sdx + sdy * sdy);
          if (sd < 8 && sd > 0.01) { const push = ((8 - sd) / 8) * 0.14; nx += (sdx / sd) * push; ny += (sdy / sd) * push; }
        }

        if (!chuckTimers[m.id]) chuckTimers[m.id] = ts + 800 + Math.random() * 1200;
        if (ts - chuckTimers[m.id] >= chuckInterval) {
          chuckTimers[m.id] = ts;
          if (dist > 2) {
            const baseAngle = Math.atan2(dy, dx);
            const a1 = baseAngle + (Math.random() - 0.5) * 0.3;
            const a2 = baseAngle + (Math.random() > 0.5 ? 1 : -1) * (0.9 + Math.random() * 0.8);
            newChucks.push(
              { id: uid(), x: nx, y: ny, vx: Math.cos(a1) * CHUCK_SPEED, vy: Math.sin(a1) * CHUCK_SPEED },
              { id: uid(), x: nx, y: ny, vx: Math.cos(a2) * CHUCK_SPEED, vy: Math.sin(a2) * CHUCK_SPEED },
            );
          }
        }

        if (!flipTimers[m.id]) flipTimers[m.id] = ts + 800 + Math.random() * 1200;
        if (ts > flipTimers[m.id] && !m.flipping) {
          flipTimers[m.id] = ts + 1200 + Math.random() * 1500;
          const mid = m.id;
          setTimeout(() => {
            monkeysRef.current = monkeysRef.current.map(mk => mk.id === mid ? { ...mk, flipping: false } : mk);
            setMonkeys([...monkeysRef.current]);
          }, 580);
          if (dist > 2) {
            const throwAngle = Math.atan2(dy, dx);
            newChucks.push(
              { id: uid(), x: nx, y: ny, vx: Math.cos(throwAngle - 0.45) * CHUCK_SPEED * 1.3, vy: Math.sin(throwAngle - 0.45) * CHUCK_SPEED * 1.3 },
              { id: uid(), x: nx, y: ny, vx: Math.cos(throwAngle + 0.45) * CHUCK_SPEED * 1.3, vy: Math.sin(throwAngle + 0.45) * CHUCK_SPEED * 1.3 },
            );
          }
          return { ...m, x: nx, y: ny, flipping: true };
        }
        return { ...m, x: nx, y: ny };
      });
      if (newChucks.length) chucksRef.current = [...chucksRef.current, ...newChucks];

      bulletsRef.current = bulletsRef.current
        .map(b => ({ ...b, x: b.x + b.vx, y: b.y + b.vy }))
        .filter(b => b.x > -2 && b.x < 102 && b.y > -2 && b.y < 102);

      chucksRef.current = chucksRef.current
        .map(c => ({ ...c, x: c.x + c.vx, y: c.y + c.vy }))
        .filter(c => c.x > -2 && c.x < 102 && c.y > -2 && c.y < 102);

      missilesRef.current = missilesRef.current
        .map(m => {
          if (monkeysRef.current.length === 0) return { ...m, x: m.x + m.vx, y: m.y + m.vy };
          let nearest = monkeysRef.current[0], nearDist = Infinity;
          for (const mk of monkeysRef.current) {
            const ddx = mk.x - m.x, ddy = mk.y - m.y;
            const d = Math.sqrt(ddx * ddx + ddy * ddy);
            if (d < nearDist) { nearDist = d; nearest = mk; }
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

      const invincibleHitBullets = new Set();
      for (const b of bulletsRef.current) {
        for (const mk of monkeysRef.current) {
          if (deadFromBullets.has(mk.id) || hurtFromBullets.has(mk.id)) continue;
          const dx = b.x - mk.x, dy = b.y - mk.y;
          if (Math.sqrt(dx * dx + dy * dy) < 6) {
            if (mk.invincible) { invincibleHitBullets.add(b.id); continue; }
            if ((mk.hp || 2) > 1) { hurtFromBullets.add(mk.id); hurtBullets.add(b.id); }
            else                  { deadFromBullets.add(mk.id);  usedBullets.add(b.id); }
          }
        }
      }
      if (invincibleHitBullets.size > 0) {
        bulletsRef.current = bulletsRef.current.filter(b => !invincibleHitBullets.has(b.id));
      }

      // First-hit injury
      if (hurtFromBullets.size > 0) {
        sfxBulletHit();
        monkeysRef.current = monkeysRef.current.map(mk =>
          hurtFromBullets.has(mk.id) ? { ...mk, hp: 1, speed: mk.speed * 0.6, injured: true } : mk
        );
        bulletsRef.current = bulletsRef.current.filter(b => !hurtBullets.has(b.id));
      }

      for (const m of missilesRef.current) {
        if (usedMissiles.has(m.id)) continue;
        for (const mk of monkeysRef.current) {
          if (deadFromBullets.has(mk.id) || deadFromExplosions.has(mk.id)) continue;
          const dx = m.x - mk.x, dy = m.y - mk.y;
          if (Math.sqrt(dx * dx + dy * dy) < 5) {
            usedMissiles.add(m.id);
            let kc = 0;
            for (const mk2 of monkeysRef.current) {
              if (deadFromBullets.has(mk2.id) || deadFromExplosions.has(mk2.id) || mk2.invincible) continue;
              if (kc >= MAX_EXPLOSION_KILLS) break;
              const dx2 = m.x - mk2.x, dy2 = m.y - mk2.y;
              if (Math.sqrt(dx2 * dx2 + dy2 * dy2) < EXPLOSION_RADIUS) { deadFromExplosions.add(mk2.id); kc++; }
            }
            triggerExplosion(m.x, m.y, kc);
            break;
          }
        }
      }

      const allDead = new Set([...deadFromBullets, ...deadFromExplosions]);

      if (allDead.size > 0) {
        const pg = playerRef.current;

        // Streak (before popups for multiplier)
        recentKillsRef.current.push(...Array(allDead.size).fill(ts));
        recentKillsRef.current = recentKillsRef.current.filter(t => ts - t < 2200);
        const streak = recentKillsRef.current.length;
        const multiplier = streak >= 3 ? 3 : streak >= 2 ? 2 : 1;
        if      (streak >= 8) showStreak('PRIMATE GENOCIDE!!!');
        else if (streak >= 5) showStreak('MONKICIDE!');
        else if (streak >= 3) showStreak('TRIPLE KILL! 3×');
        else if (streak >= 2) showStreak('DOUBLE KILL! 2×');

        // Death visuals
        const dyingData = monkeysRef.current
          .filter(mk => allDead.has(mk.id))
          .map(mk => ({ dieId: uid(), x: mk.x, y: mk.y, dir: mk.x < pg.x ? 1 : -1 }));
        if (dyingData.length > 0) {
          setDyingMonkeys(ds => [...ds, ...dyingData]);
          const dieIds = dyingData.map(d => d.dieId);
          setTimeout(() => setDyingMonkeys(ds => ds.filter(d => !dieIds.includes(d.dieId))), 450);
        }

        // Blood splats — persistent 8 seconds
        const splatData = monkeysRef.current
          .filter(mk => allDead.has(mk.id))
          .map(mk => ({ splatId: uid(), x: mk.x, y: mk.y, rot: Math.floor(Math.random() * 360) }));
        if (splatData.length > 0) {
          setBloodSplats(sp => [...sp, ...splatData]);
          const splatIds = splatData.map(d => d.splatId);
          setTimeout(() => setBloodSplats(sp => sp.filter(s => !splatIds.includes(s.splatId))), 3000);
        }

        // Gib particles
        const newGibs = [];
        monkeysRef.current.filter(mk => allDead.has(mk.id)).forEach(mk => {
          for (let i = 0; i < 7; i++) {
            const angle = (i / 7) * Math.PI * 2 + (Math.random() - 0.5) * 0.7;
            const speed = 4 + Math.random() * 9;
            newGibs.push({ id: uid(), x: mk.x, y: mk.y,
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

        // Score popups with multiplier + monkey death quips
        monkeysRef.current.filter(mk => deadFromBullets.has(mk.id)).forEach(mk => {
          sfxBulletHit();
          addPopup(mk.x, mk.y - 4, `+${100 * multiplier}`);
          addPopup(mk.x, mk.y - 10, MONKEY_QUIPS[Math.floor(Math.random() * MONKEY_QUIPS.length)]);
        });

        allDead.forEach(id => { delete chuckTimers[id]; delete flipTimers[id]; });
        bulletsRef.current  = bulletsRef.current.filter(b => !usedBullets.has(b.id));
        missilesRef.current = missilesRef.current.filter(m => !usedMissiles.has(m.id));
        monkeysRef.current  = monkeysRef.current.filter(mk => !allDead.has(mk.id));

        const nk = killsRef.current + allDead.size;
        killsRef.current = nk;
        setKillCount(nk);
        const scoreGain = allDead.size * 100 * multiplier;
        scoreRef.current += scoreGain;
        setScore(scoreRef.current);

        if (nk >= GOAL && gamePhaseRef.current === 'normal') {
          gamePhaseRef.current = 'secretWeapon';
          setSecretWeaponBubble(true);
          setTimeout(() => {
            if (gameOverRef.current) return;
            setSecretWeaponBubble(false);
            const finalMonkeys = Array.from({ length: 10 }, () => {
              const pos = spawnPos();
              return { id: uid(), x: pos.x, y: pos.y, speed: MONKEY_BASE_SPEEDS[2] * 1.3, hp: 999, invincible: true };
            });
            monkeysRef.current = finalMonkeys;
            setMonkeys([...finalMonkeys]);
            gamePhaseRef.current = 'finalWave';
            setNukeHint(true);
          }, 2800);
        }
      } else if (usedMissiles.size > 0) {
        missilesRef.current = missilesRef.current.filter(m => !usedMissiles.has(m.id));
      }

      if (!invulRef.current) {
        const hc = chucksRef.current.find(c => {
          const dx = c.x - p.x, dy = c.y - p.y;
          return Math.sqrt(dx * dx + dy * dy) < 5;
        });
        if (hc) { chucksRef.current = chucksRef.current.filter(c => c.id !== hc.id); handleHit('chuck'); }
      }

      if (!invulRef.current) {
        const bm = monkeysRef.current.find(mk => {
          const dx = mk.x - p.x, dy = mk.y - p.y;
          return Math.sqrt(dx * dx + dy * dy) < 7;
        });
        if (bm) handleHit('bite');
      }

      if (gamePhaseRef.current === 'finalWave' && nukeRef.current) {
        nukeRef.current = false;
        gamePhaseRef.current = 'nukeSequence';
        setNukeHint(false);
        setNukeActive(true);
        sfxExplosion();
        setTimeout(() => sfxExplosion(), 350);
        setTimeout(() => sfxExplosion(), 750);
        clearTimeout(shakeTimerRef.current);
        setShaking(true);
        shakeTimerRef.current = setTimeout(() => setShaking(false), 3200);

        const allNukedMonkeys = [...monkeysRef.current];
        monkeysRef.current = [];
        chucksRef.current  = [];
        bulletsRef.current = [];
        setMonkeys([]);
        setChucks([]);
        setBullets([]);

        // Stagger each monkey's destruction for dramatic sequential vaporization
        allNukedMonkeys.forEach((mk, i) => {
          const delay = i * 55;

          // Dying flash
          setTimeout(() => {
            const d = { dieId: uid(), x: mk.x, y: mk.y, dir: 1 };
            setDyingMonkeys(ds => [...ds, d]);
            setTimeout(() => setDyingMonkeys(ds => ds.filter(dd => dd.dieId !== d.dieId)), 450);
          }, delay);

          // Massive blood splat on the ground
          setTimeout(() => {
            setBloodSplats(sp => [...sp, {
              splatId: uid(), x: mk.x, y: mk.y,
              rot: Math.floor(Math.random() * 360), big: true,
            }]);
          }, delay + 100);

          // Gore: blood spray + flesh chunks + bone fragments
          setTimeout(() => {
            const monkeyGibs = [];
            // Blood — fast, many, small
            for (let j = 0; j < 18; j++) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 12 + Math.random() * 26;
              monkeyGibs.push({
                id: uid(), x: mk.x, y: mk.y,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                size: 0.25 + Math.random() * 0.85,
                color: NUKE_BLOOD_COLORS[Math.floor(Math.random() * NUKE_BLOOD_COLORS.length)],
              });
            }
            // Flesh chunks — medium, slower
            for (let j = 0; j < 9; j++) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 6 + Math.random() * 15;
              monkeyGibs.push({
                id: uid(), x: mk.x, y: mk.y,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                size: 0.7 + Math.random() * 1.4,
                color: NUKE_FLESH_COLORS[Math.floor(Math.random() * NUKE_FLESH_COLORS.length)],
              });
            }
            // Bone shards — white, jagged (rendered as rectangles via CSS)
            for (let j = 0; j < 8; j++) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 8 + Math.random() * 20;
              monkeyGibs.push({
                id: uid(), x: mk.x, y: mk.y,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                size: 0.4 + Math.random() * 1.0,
                color: NUKE_BONE_COLORS[Math.floor(Math.random() * NUKE_BONE_COLORS.length)],
                bone: true,
              });
            }
            setGibs(gs => [...gs, ...monkeyGibs]);
            const gibIds = monkeyGibs.map(g => g.id);
            setTimeout(() => setGibs(gs => gs.filter(g => !gibIds.includes(g.id))), 5000);
          }, delay);
        });

        setTimeout(() => {
          setNukeActive(false);
          clearRef.current = true;
          setLevelClear(true);
          sfxLevelClear();
        }, 4200);
        return;
      }

      setMonkeys([...monkeysRef.current]);
      setBullets([...bulletsRef.current]);
      setChucks([...chucksRef.current]);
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
  const phaseLabels = ['', 'FASTER!', 'CHAOS!'];

  const monkeyBody = (
    <div className="l2mk-flying">
      <div className="l2mk-head">
        <div className="l2mk-ear l" />
        <div className="l2mk-ear r" />
        <div className="l2mk-horn l" />
        <div className="l2mk-horn r" />
        <div className="l2mk-brow l" />
        <div className="l2mk-brow r" />
        <div className="l2mk-eye l"><div className="l2mk-pupil" /></div>
        <div className="l2mk-eye r"><div className="l2mk-pupil" /></div>
        <div className="l2mk-mouth">
          <div className="l2mk-fang" />
          <div className="l2mk-fang" />
          <div className="l2mk-fang" />
        </div>
      </div>
      <div className="l2mk-gi">
        <div className="l2mk-belt" />
        <div className="l2mk-arm l" />
        <div className="l2mk-arm r" />
        <div className="l2mk-tail" />
      </div>
    </div>
  );

  return (
    <div className={`l2-screen${shaking ? ' l2-shaking' : ''}${lives === 1 ? ' l2-danger' : ''}`}>
      {/* Forest Environment */}
      <div className="l2-sky" />
      <div className="l2-stars" />
      <div className="l2-moon" />
      <div className="l2-tree l2-tree-b1" />
      <div className="l2-tree l2-tree-b2" />
      <div className="l2-tree l2-tree-b3" />
      <div className="l2-tree l2-tree-b4" />
      <div className="l2-ground" />
      <div className="l2-fog" />
      <div className="l2-tree l2-tree-f1" />
      <div className="l2-tree l2-tree-f2" />

      {/* Rain */}
      {RAIN_DROPS.map(d => (
        <div key={d.id} className="l2-rain-drop" style={{
          left:              `${d.left}%`,
          opacity:           d.opa,
          height:            `${d.h}vh`,
          animationDuration: `${d.dur}s`,
          animationDelay:    `-${d.delay}s`,
        }} />
      ))}

      <div className="l2-vignette" />

      {/* Gib particles */}
      {gibs.map(g => (
        <div key={g.id} className={`l2-gib${g.bone ? ' l2-gib-bone' : ''}`} style={{
          left: `${g.x}%`, top: `${g.y}%`,
          width: `${g.size}vw`, height: `${g.bone ? g.size * 0.45 + 'vw' : g.size + 'vw'}`,
          background: g.color,
          '--gx': `${g.vx}vw`, '--gy': `${g.vy}vw`,
        }} />
      ))}

      {/* Blood splats */}
      {bloodSplats.map(s => (
        <div key={s.splatId} className={`l2-blood-splat${s.big ? ' l2-blood-splat-nuke' : ''}`} style={{
          left: `${s.x}%`, top: `${s.y}%`,
          transform: `translate(-50%, -50%) rotate(${s.rot}deg)`,
        }} />
      ))}

      {/* Explosions */}
      {explosions.map(e => (
        <div key={e.id} className="l2-explosion" style={{ left: `${e.x}%`, top: `${e.y}%` }} />
      ))}

      {/* Chucks */}
      {chucks.map(c => (
        <div key={c.id} className="l2-chuck" style={{ left: `${c.x}%`, top: `${c.y}%` }} />
      ))}

      {/* Bullets */}
      {bullets.map(b => (
        <div key={b.id} className="l2-bullet" style={{ left: `${b.x}%`, top: `${b.y}%` }} />
      ))}

      {/* Missiles */}
      {missiles.map(m => {
        const angle = Math.atan2(m.vy, m.vx) * 180 / Math.PI;
        return (
          <div key={m.id} className="l2-missile" style={{
            left: `${m.x}%`, top: `${m.y}%`,
            transform: `translate(-50%,-50%) rotate(${angle}deg)`,
          }} />
        );
      })}

      {/* Dying monkeys */}
      {dyingMonkeys.map(m => (
        <div key={m.dieId} className="l2-monkey-dying-wrap" style={{
          left: `${m.x}%`, top: `${m.y}%`,
          transform: `translate(-50%,-50%) scaleX(${m.dir})`,
        }}>
          <div className="l2-monkey l2-monkey-dying">{monkeyBody}</div>
        </div>
      ))}

      {/* Live monkeys */}
      {monkeys.map(m => (
        <div key={m.id}
          className={`l2-monkey${m.injured ? ' l2-monkey-injured' : ''}${m.flipping ? ' l2-monkey-flip' : ''}`}
          style={{
            left: `${m.x}%`, top: `${m.y}%`,
            transform: `translate(-50%,-50%) scaleX(${m.x < playerRef.current.x ? 1 : -1})`,
            filter: [
              m.invincible ? 'drop-shadow(0 0 1.5vw rgba(180,0,255,1)) drop-shadow(0 0 3vw rgba(100,0,200,0.8))' : '',
              phase >= 2 && !m.invincible ? 'drop-shadow(0 0 0.9vw rgba(255,30,0,0.9))' : '',
              m.injured    ? 'drop-shadow(0 0 0.6vw rgba(255,160,0,0.9))' : '',
              'drop-shadow(0 0.35vw 0.7vw rgba(0,0,0,0.6))',
            ].filter(Boolean).join(' '),
          }}>
          {monkeyBody}
        </div>
      ))}

      {/* Player */}
      <div
        className={`l2-player${isHurt ? ' l2-player-hurt' : ''}${playerWalk ? ' walk-active' : ''}`}
        style={{
          left:      `${playerPos.x}%`,
          top:       `${playerPos.y}%`,
          transform: `translate(-50%,-100%) scaleX(${playerDir})`,
          opacity:   blinkOn ? 1 : 0.15,
        }}
      >
        <div className="l2p-head">
          <div className="l2p-brow l" /><div className="l2p-brow r" />
          <div className="l2p-eye l"><div className="l2p-pupil" /></div>
          <div className="l2p-eye r"><div className="l2p-pupil" /></div>
          <div className="l2p-mouth">
            <div className="l2p-teeth-row">
              <div className="l2p-fang" /><div className="l2p-fang" />
            </div>
            <div className="l2p-teeth-row">
              <div className="l2p-tooth-b" /><div className="l2p-tooth-b" />
            </div>
          </div>
        </div>
        <div className="l2p-body">
          <div className="l2p-body-shine" />
          <div className={`l2p-gun${muzzle ? ' l2p-gun-fire' : ''}`}>
            <div className="l2p-stock" />
            <div className="l2p-barrel" />
            {muzzle && <div className="l2p-muzzle" />}
          </div>
        </div>
        <div className="l2p-legs">
          <div className="l2p-leg l" />
          <div className="l2p-leg r" />
        </div>
      </div>

      {showBubble && (
        <div key={bubbleKey} className="l2-speech-bubble" style={{
          left: `${playerPos.x + playerDir * 5}%`,
          top:  `${playerPos.y - 16}%`,
        }}>
          {bubbleText}
        </div>
      )}

      {secretWeaponBubble && (
        <div className="l2-speech-bubble long" style={{
          left: `${playerPos.x + playerDir * 5}%`,
          top:  `${playerPos.y - 18}%`,
        }}>
          I have a NUKE for exactly this situation.
        </div>
      )}

      {nukeHint && <div className="l2-nuke-hint">PRESS [ENTER] — NUKE THE REMAINING PRIMATES</div>}
      {nukeActive && (
        <>
          <div className="l2-nuke-overlay" />
          <div className="l2-mushroom-cloud">
            <div className="l2-mc-cap" />
            <div className="l2-mc-stem" />
            <div className="l2-mc-fireball" />
          </div>
        </>
      )}

      {popups.map(pp => (
        <div key={pp.id} className={`l2-popup${pp.big ? ' l2-popup-big' : ''}`}
          style={{ left: `${pp.x}%`, top: `${pp.y}%` }}>
          {pp.text}
        </div>
      ))}

      {streakMsg && <div key={streakKey} className="l2-streak">{streakMsg}</div>}
      {phaseAlert && <div className="l2-phase-alert">{phaseAlert}</div>}

      <div className="l2-hud">
        <div className="l2-hud-content">
          <div className="l2-hud-lives">
            {[0,1,2].map(i => <span key={i}>{i < lives ? '❤️' : '🖤'}</span>)}
          </div>
          <div className="l2-hud-kills">
            KILLS: {killCount} / {GOAL}
            {phase > 0 && <span className={`l2-hud-phase p${phase}`}> [{phaseLabels[phase]}]</span>}
          </div>
          <div className={`l2-hud-missiles${missilesLeft === 0 ? ' empty' : ''}`}>
            {'\u{1F680}'} {missilesLeft > 0 ? Array(missilesLeft).fill('●').join(' ') : '—'}
          </div>
          <div className="l2-hud-score">SCORE: {score}</div>
        </div>
        <div className="l2-progress-bar">
          <div className="l2-progress-fill" style={{ width: `${(killCount / GOAL) * 100}%` }} />
        </div>
      </div>

      {isHurt && <div className="l2-hurt-overlay" />}
      {isHurt && (
        <>
          <div className="l2-blood-corner l2-bc-tl" />
          <div className="l2-blood-corner l2-bc-tr" />
          <div className="l2-blood-corner l2-bc-bl" />
          <div className="l2-blood-corner l2-bc-br" />
        </>
      )}
      {levelClear && (
        <div className="l2-clear">
          <div className="l2-clear-title">FOREST CLEARED!</div>
          <div className="l2-clear-sub">{GOAL} karate monkeys vaporized. No regrets. Score: {score}</div>
          <button className="l2-clear-btn" onClick={onLevelComplete}>FINISH →</button>
        </div>
      )}
    </div>
  );
}
