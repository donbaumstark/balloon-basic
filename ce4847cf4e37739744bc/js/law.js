// 5.10.7: kid-friendly shortcuts (?law=1; on by default in ?fakes=1).
// Take one to save game time; there is a chance of a ticket (money and/or stress).
// Leaving it is always legal and safe. Gear never changes the catch chance.
// Path A takes them; Path B skips them. Dean is left alone. No violence.
import { WIDTH, HEIGHT, FLOOR_Y, WALL, GUY, LAW, SCROLL } from './config.js?v=20261201v5cki';
import { pathsRng } from './paths.js?v=20261201v5cki';
import { playTick } from './sound.js?v=20261201v5cki';

const C = () => LAW || {};

const flagVal = () => {
  try { return (new URLSearchParams(location.search).get((C().flag) || 'law') || '').toLowerCase(); } catch (e) { return ''; }
};

const seedFor = (id) => {
  let s = (C().seed || 5107) | 0;
  for (const ch of String(id || '')) s = (Math.imul(s, 33) + ch.charCodeAt(0)) | 0;
  return s >>> 0;
};

export function attachLaw(proto) {
  const placeGear = proto.mdScrollPlaceGear;
  const scrollAuto = proto.mdScrollAuto;
  const fakesPre = proto.mdFakesPre;

  proto.mdLawOn = function () {
    if (this.mdStoryOn && this.mdStoryOn()) return false;   // Dean is left alone
    const def = this.mdSkinDef && this.mdSkinDef();
    if (def && (def.wardrobe === false || def.noTech || def.story)) return false;
    const v = flagVal();
    if (v === '0' || v === 'false' || v === 'off') return false;
    if (v === '1' || v === 'true' || v === 'on') return true;
    return !!(C().fakesDefault && this.mdFakesOn && this.mdFakesOn());
  };

  proto.mdLawCfg = function (id) { return ((C().items) || []).find((it) => it.id === id) || null; };

  proto.mdLawAllowed = function (spec) {
    if (!spec) return false;
    if (spec.when === 'spark') {
      if (this.mdScrollSparkOn && this.mdScrollSparkOn()) return true;
      const items = (this.today && this.today.items) || [];
      return items.some((i) => i.pay === 'spark' || i.mdSparkReplaced);
    }
    return true;
  };

  proto.mdLawBegin = function () {
    this.mdLawClearCaption();
    this.mdLawTaken = 0; this.mdLawCaught = 0; this.mdLawSafe = 0; this.mdLawSavedMins = 0; this.mdLawFines = 0; this.mdLawStress = 0;
    this.mdLawDrops = [];
    if (!this.mdLawOn() || !this.today) return;
    const rng = pathsRng((C().seed || 5107) + 17);
    const lo = WALL + 48, hi = WIDTH - WALL - 48;
    for (const spec of (C().items) || []) {
      if (!this.mdLawAllowed(spec)) continue;
      const start = spec.startMin != null ? spec.startMin : ((this.today.wake || 360) + 60);
      const x = Math.round(lo + rng() * Math.max(8, hi - lo));
      this.mdLawDrops.push({
        id: spec.id, short: spec.short, caption: spec.caption, kind: spec.kind || spec.id,
        saveMins: Number(spec.saveMins) || 0, catchChance: Math.max(0, Math.min(1, Number(spec.catchChance) || 0)),
        fineCents: Math.max(0, Math.round(spec.fineCents || 0)), stress: Math.max(0, Number(spec.stress) || 0),
        start, color: spec.color || '#c9a227', state: 'wait', x, y: null, caught: false
      });
    }
    if (this.mdScrollOn && this.mdScrollOn()) this.mdLawPlace();
  };

  proto.mdLawPlace = function () {   // park each shortcut on the track at its start time
    if (!(this.mdScrollOn && this.mdScrollOn()) || !this.mdScrollX) return;
    for (const d of this.mdLawDrops || []) {
      if (d.start == null) continue;
      d.x = Math.round(this.mdScrollX(d.start));
      d.scroll = true;
    }
  };

  proto.mdLawPickup = function () {   // Path A only: the live shortcut he can still walk into
    if (!(this.mdLawOn() && this.mdLawDrops && this.mdLawDrops.length)) return null;
    if (this.mdFakesAuto && this.mdFakesAuto() && this.mdFakes && this.mdFakes.path === 'b') return null;
    const t = this.today;
    return (this.mdLawDrops || []).find((d) => d.state === 'up' || (d.state === 'wait' && t && t.clock >= (d.start || 0) - 8)) || null;
  };

  proto.mdLawWillCatch = function (d) {
    const chance = d ? d.catchChance : 0;
    // gear never changes this number (LAW.gearImmune is always treated as off)
    const rng = pathsRng(seedFor(d && d.id));
    return rng() < chance;
  };

  proto.mdLawTake = function (d, opts) {
    if (!d || d.state === 'got' || d.state === 'miss' || d.state === 'caught') return false;
    if (this.mdFakesAuto && this.mdFakesAuto() && this.mdFakes && this.mdFakes.path === 'b') return false;   // Path B skips shortcuts
    d.state = 'got';
    const t = this.today;
    const save = Math.max(0, Number(d.saveMins) || 0);
    if (save > 0) this.mdLawSavedMins = (this.mdLawSavedMins || 0) + save;
    // Hand play (and ?law=1) jumps the day clock. Fakes Path A/B keep the seeded balloon schedule so Path B stays 15/15 and Path A still misses required balloons.
    if (t && save > 0 && !t.over && !(this.mdFakesAuto && this.mdFakesAuto())) {
      t.clock = Math.min((t.end != null ? t.end - 0.05 : t.clock + save), t.clock + save);
    }
    this.mdLawTaken = (this.mdLawTaken || 0) + 1;
    const caught = (opts && Object.prototype.hasOwnProperty.call(opts, 'caught')) ? !!opts.caught : this.mdLawWillCatch(d);
    if (!caught) { this.mdLawSafe = (this.mdLawSafe || 0) + 1; return true; }
    d.caught = true; d.state = 'caught';
    this.mdLawCaught = (this.mdLawCaught || 0) + 1;
    const fine = Math.max(0, Math.round(d.fineCents || 0));
    if (fine > 0) {
      const pay = Math.min(fine, Math.max(0, this.dayCents || 0));
      this.dayCents = Math.max(0, (this.dayCents || 0) - pay);
      this.spentCents = (this.spentCents || 0) + pay;
      this.mdLawFines = (this.mdLawFines || 0) + pay;
      if (this.mdMoneyText) this.mdMoneyText();
    }
    const stress = Math.max(0, Number(d.stress) || 0);
    if (stress) {
      this.stress = (this.stress || 0) + stress;
      if (this.mdFakes) this.mdFakes.stress = (this.mdFakes.stress || 0) + stress;
      this.mdLawStress = (this.mdLawStress || 0) + stress;
    }
    this.mdLawShowCaption(d.caption || 'Ticket');
    try { playTick(); } catch (e) { /* no audio */ }
    return true;
  };

  proto.mdLawShowCaption = function (text) {
    this.mdLawClearCaption();
    const ms = C().captionMs || 2000;
    const tx = this.add.text(WIDTH / 2, HEIGHT * 0.22, String(text || 'Ticket'), {
      fontFamily: 'system-ui, sans-serif', fontSize: '18px', fontStyle: 'bold', color: '#f2c94c',
      stroke: '#1a1d1a', strokeThickness: 4, align: 'center'
    }).setOrigin(0.5).setDepth(16.2);
    tx.mdKeep = true; tx.mdLawCaption = true;
    try { if (tx.setScrollFactor) tx.setScrollFactor(0); } catch (e) { /* pin */ }
    this.mdLawCaption = tx;
    this.mdLawCaptionUntil = (this.time && this.time.now) ? this.time.now + ms : ms;
  };

  proto.mdLawClearCaption = function () {
    if (this.mdLawCaption) { try { this.mdLawCaption.destroy(); } catch (e) { /* gone */ } this.mdLawCaption = null; }
    this.mdLawCaptionUntil = 0;
  };

  proto.mdLawStep = function (time, delta) {
    const t = this.today;
    if (this.mdLawCaption && this.mdLawCaptionUntil && time >= this.mdLawCaptionUntil) this.mdLawClearCaption();
    if (!this.mdLawOn() || !t || !this.mdLawDrops) { this.mdLawDraw(); return; }
    const dt = Math.max(0, Math.min(0.05, (delta || 16) / 1000));
    const fall = C().fallSecs || 3.4;
    const y0 = 56, y1 = FLOOR_Y - 16, v = Math.max(40, (y1 - y0) / fall);
    const gb = this.guy && this.guy.body;
    const reach = C().catchPx || 58;
    const pathB = !!(this.mdFakesAuto && this.mdFakesAuto() && this.mdFakes && this.mdFakes.path === 'b');
    const scroll = !!(this.mdScrollOn && this.mdScrollOn());
    if (scroll) this.mdLawPlace();
    for (const d of this.mdLawDrops) {
      if (d.state === 'got' || d.state === 'miss' || d.state === 'caught') continue;
      if (scroll && this.mdScrollPickupMove) {
        this.mdScrollPickupMove(d);
        if (d.state === 'up' && gb && !pathB) {
          const wall = this.mdScrollWallX ? this.mdScrollWallX() : (this.mdScrollCamX && this.mdScrollCamX()) + ((SCROLL && SCROLL.leftWall) || 16);
          const ahead = (SCROLL && SCROLL.runAheadPx != null) ? SCROLL.runAheadPx : 24;
          if (gb.center.x >= wall + ahead && Math.abs((d.x || 0) - gb.center.x) <= reach) this.mdLawTake(d);
        }
        continue;
      }
      if (d.state === 'wait') {
        if (t.clock < d.start) continue;
        const spd = (typeof this.mdDaySpeed === 'function' ? this.mdDaySpeed() : 4) || 4;
        if (t.clock > d.start + fall * spd + 2) { d.state = 'miss'; continue; }
        d.state = 'up'; d.y = y0; d.v = v;
      }
      if (d.state === 'up') {
        d.y = (d.y || y0) + v * dt;
        if (gb && !pathB && Math.abs((d.x || 0) - gb.center.x) <= reach && Math.abs((d.y || 0) - gb.center.y) < GUY.height / 2 + 18) this.mdLawTake(d);
        if (d.state === 'up' && d.y >= y1) d.state = 'miss';
      }
    }
    this.mdLawDraw();
  };

  proto.mdLawDrawIcon = function (g, d) {
    const x = d.x, y = d.y, kind = d.kind;
    if (kind === 'stop') {
      g.fillStyle(0xffffff, 1); g.fillCircle(x, y, 17);
      g.fillStyle(0xc45c4a, 1); g.fillCircle(x, y, 14);
      g.fillStyle(0xffffff, 1); g.fillRect(x - 7, y - 2.5, 14, 5);
    } else if (kind === 'line') {
      g.lineStyle(4, 0x8b5a2b, 1); g.lineBetween(x - 16, y + 12, x - 16, y - 14); g.lineBetween(x + 16, y + 12, x + 16, y - 14);
      g.lineStyle(3, 0xd4a017, 1); g.lineBetween(x - 16, y - 4, x + 16, y - 8);
      g.lineStyle(3, 0xf2c94c, 1); g.lineBetween(x - 16, y + 2, x + 16, y - 2);
    } else if (kind === 'speed') {
      g.fillStyle(0xffffff, 1); g.fillCircle(x, y, 16);
      g.lineStyle(3, 0xc45c4a, 1); g.strokeCircle(x, y, 14);
      g.fillStyle(0xc45c4a, 1); g.fillRect(x - 6, y - 2, 12, 4);
    } else {
      g.fillStyle(0xf2c94c, 1); g.fillRect(x - 16, y - 10, 32, 20);
      g.lineStyle(1.5, 0x1a1d1a, 0.8); g.strokeRect(x - 16, y - 10, 32, 20);
    }
  };

  proto.mdLawDraw = function () {
    if (!this.mdLawG) { this.mdLawG = this.add.graphics().setDepth(8.7); this.mdLawG.mdKeep = true; }
    const g = this.mdLawG; g.clear();
    if (!(this.mdLawOn() && this.mdLawDrops)) return;
    for (const d of this.mdLawDrops) {
      if (d.state !== 'up' || d.y == null) continue;
      this.mdLawDrawIcon(g, d);
    }
    if (this.mdLawCaption && this.mdLawCaption.visible) { /* already a text object */ }
  };

  proto.mdLawState = function () {
    const drops = (this.mdLawDrops || []).map((d) => ({
      id: d.id, short: d.short, state: d.state, start: d.start, x: d.x, y: d.y, caught: !!d.caught,
      saveMins: d.saveMins, catchChance: d.catchChance, fineCents: d.fineCents, stress: d.stress, caption: d.caption
    }));
    return {
      on: !!(this.mdLawOn && this.mdLawOn()), fakesDefault: !!(C().fakesDefault),
      gearImmune: false, n: drops.length, drops,
      taken: this.mdLawTaken || 0, caught: this.mdLawCaught || 0, safe: this.mdLawSafe || 0,
      savedMins: this.mdLawSavedMins || 0, fines: this.mdLawFines || 0, stressHit: this.mdLawStress || 0,
      caption: !!(this.mdLawCaption && this.mdLawCaption.visible), captionText: this.mdLawCaption ? this.mdLawCaption.text : '',
      cfg: (C().items || []).map((it) => ({ id: it.id, saveMins: it.saveMins, catchChance: it.catchChance, fineCents: it.fineCents, stress: it.stress, caption: it.caption, when: it.when || null }))
    };
  };

  if (typeof placeGear === 'function') {
    proto.mdScrollPlaceGear = function () {
      const r = placeGear.apply(this, arguments);
      if (this.mdLawPlace) this.mdLawPlace();
      return r;
    };
  }
  if (typeof scrollAuto === 'function') {
    proto.mdScrollAuto = function (time, dt) {
      const pathA = !!(this.mdFakesAuto && this.mdFakesAuto() && this.mdFakes && this.mdFakes.path === 'a');
      const d = pathA && this.mdLawPickup && this.mdLawPickup();
      if (d && d.x != null && this.mdScrollSteerTo) {
        this.mdScrollSteerTo(d.x);
        return;   // Path A steps over to take the shortcut; Path B never sees one
      }
      return scrollAuto.call(this, time, dt);
    };
  }
  if (typeof fakesPre === 'function') {
    proto.mdFakesPre = function (time, delta) {
      const r = fakesPre.call(this, time, delta);
      const pathA = !!(this.mdFakes && this.mdFakes.path === 'a');
      const d = pathA && this.mdLawPickup && this.mdLawPickup();
      if (d && d.x != null && this.guy && this.guy.body) {
        const g = this.guy.body.center.x, rem = d.x - g;
        if (!this.steer) this.steer = {};
        this.steer.id = 99; this.steer.sx = Math.abs(rem) > 14 ? g + Math.sign(rem) * 160 : d.x;
      }
      return r;
    };
  }
}
