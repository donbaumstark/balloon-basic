// 5.9.7: first playable side-scroller (?scroll=1). Time runs on the x axis; the camera
// auto-scrolls at clock speed. Standing still does not stop time. Forward-only: the left
// screen edge is a wall that pushes him. Same My Day data, balloons, counters and art;
// a separate mode, so the vertical Today board is unchanged.
// 5.10.0: fakes and 5.9.3-5.9.6 gear sit on the track; Path A/B autoplay is tuned; a path caption names the rules.
import { WIDTH, HEIGHT, FLOOR_Y, WALL, GUY, SCROLL, AIRPODS } from './config.js?v=20261201v5cju';
import { getHat, getGlasses } from './character.js?v=20261201v5cju';

export const scrollFlagOn = () => {
  try {
    const v = (new URLSearchParams(location.search).get(SCROLL.flag || 'scroll') || '').toLowerCase();
    return v === '1' || v === 'true' || v === 'on';
  } catch (e) { return false; }
};

const C = () => SCROLL;

export function attachScroll(proto) {
  const apply = proto.applyWorldBounds;
  const limits = proto.roomGuyLimits;
  const todayX = proto.mdTodayX;
  const drop = proto.mdTodayDrop;
  const step = proto.mdTodayStep;
  const load = proto.mdTodayLoad;
  const scale = proto.mdDrawScale;
  const storyOn = proto.mdStoryOn;
  const hop = proto.requestSideHop;

  proto.mdScrollOn = function () { return scrollFlagOn(); };

  proto.mdStoryOn = function () {
    if (this.mdScrollOn()) return false;   // playable scroller: Dean art still applies via the skin; the cinematic story director stays off
    return storyOn.call(this);
  };

  proto.requestSideHop = function (dir, info) {
    if (this.mdScrollOn()) return hop.call(this, dir, info);   // hops are allowed in the scroller, including Dean
    return hop.call(this, dir, info);
  };

  proto.applyWorldBounds = function () {
    if (this.mdScrollOn()) { this.mdScrollBounds(); return; }
    return apply.call(this);
  };
  proto.roomGuyLimits = function () {
    if (this.mdScrollOn()) return this.mdScrollLimits();
    return limits.call(this);
  };
  proto.mdTodayX = function (it) {
    if (this.mdScrollOn() && it) return this.mdScrollItemX(it);
    return todayX.call(this, it);
  };
  proto.mdTodayDrop = function (it) {
    const b = drop.call(this, it);
    if (b && this.mdScrollOn()) this.mdScrollSeat(b, it);
    return b;
  };
  proto.mdTodayStep = function (time, delta) {
    if (this.mdScrollOn()) this.mdScrollPre(time, delta);
    const r = step.call(this, time, delta);
    if (this.mdScrollOn()) this.mdScrollPost(time, delta);
    return r;
  };
  proto.mdTodayLoad = function (which, how) {
    if (this.mdScrollOn() && this.mdSkinDef && this.mdSkinDef() && this.mdSkinDef().story) {
      this.mdTodayMsg = '';
      this.mdTodayStart(this.mdDeanDay());
      if (this.today) this.mdTodaySet(this.today.wake);
      this.mdScrollBegin();
      return Promise.resolve();
    }
    const r = load.call(this, which, how);
    if (this.mdScrollOn() && r && typeof r.then === 'function') {
      return r.then((v) => { if (this.today) this.mdTodaySet(this.today.wake); this.mdScrollBegin(); return v; });
    }
    if (this.mdScrollOn()) this.mdScrollBegin();
    return r;
  };
  proto.mdDrawScale = function () {
    scale.call(this);
    if (this.mdScrollOn()) this.mdScrollHideScale();
  };

  proto.mdScrollWake = function () { const t = this.today; return (t && t.wake != null) ? t.wake : 5 * 60; };
  proto.mdScrollEndMin = function () { const t = this.today; return (t && t.end != null) ? t.end : 23 * 60; };
  proto.mdScrollWorldW = function () {
    const S = C();
    return Math.ceil(S.originX + Math.max(60, this.mdScrollEndMin() - this.mdScrollWake()) * S.pxPerMin + (S.endPad || 280));
  };
  proto.mdScrollX = function (min) {
    const S = C();
    return S.originX + (min - this.mdScrollWake()) * S.pxPerMin;
  };
  proto.mdScrollCamX = function () {
    const t = this.today, S = C();
    if (!t) return 0;
    const x = this.mdScrollX(t.clock);
    return Math.max(0, Math.min(this.mdScrollWorldW() - WIDTH, x - S.originX));
  };
  proto.mdScrollItemX = function (it) {
    const S = C();
    return this.mdScrollX(it.start != null ? it.start : this.mdScrollWake()) + (this.mdScrollHigh(it) ? (S.extraOff || 0) : 0);
  };
  proto.mdScrollMissX = function (it) {
    const S = C();
    if (S.holdUntilEnd !== false && it.end != null) return this.mdScrollX(it.end);
    return this.mdScrollItemX(it);
  };
  proto.mdScrollHigh = function (it) {
    if (!it) return false;
    if (it.mdFake) return true;   // 5.10.0: look-alike fakes sit higher; Path B walks under them, Path A hops to tend
    if (it.optional || it.flexible || it.mdScrollHigh) return true;
    if (it.isTv) return true;
    if (it.focus === 'background' && it.pay !== 'work') return true;
    const n = C().extraEvery || 0;
    if (n > 1 && it.idx != null && !it.pay && !it.anchor && (it.idx % n === n - 1) && this.mdSkinDef && this.mdSkinDef() && this.mdSkinDef().story) return true;
    return false;
  };
  proto.mdScrollLift = function (it) { const S = C(); return this.mdScrollHigh(it) ? (S.extraLift || 168) : (S.tendLift || 112); };
  proto.mdScrollLimits = function () {
    const S = C();
    const cam = this.cameras && this.cameras.main ? this.cameras.main.scrollX : this.mdScrollCamX();
    const half = (GUY.width || 28) / 2;
    return { lo: cam + (S.leftWall || 16) + half, hi: cam + WIDTH - (S.rightMargin || 22) - half };
  };
  proto.mdScrollBounds = function () {
    const w = this.mdScrollWorldW();
    this.worldExtApplied = 'scroll';
    this.playLeft = 0; this.playRight = w;
    this.physics.world.setBounds(0, 0, w, FLOOR_Y);
    const cam = this.cameras.main;
    cam.stopFollow();
    cam.setBounds(0, 0, w, HEIGHT);
    cam.setScroll(this.mdScrollCamX(), 0);
    this.redrawWorld();
    this.mdScrollDraw();
  };
  proto.mdScrollHideScale = function () {
    if (this.mdScaleGfx) this.mdScaleGfx.setVisible(false);
    if (this.mdScaleTexts) for (const t of this.mdScaleTexts) t.setVisible(false);
    if (this.mdAwakeText) this.mdAwakeText.setVisible(false);
  };
  proto.mdScrollBegin = function () {
    if (!this.mdScrollOn()) return;
    this.mdScrollHideScale();
    this.mdScrollBounds();
    const t = this.today, S = C();
    const gx = (S.originX || 72) + 10, gy = FLOOR_Y - GUY.height / 2;
    if (this.guy && this.guy.body) this.guy.body.reset(gx, gy);
    if (t) {
      for (const it of t.items || []) if (it.state === 'waiting') this.mdTodayDrop(it);
      this.mdScrollPlaceGear();
    }
    this.mdScrollEnding = { on: false, cleared: false, hold: 0, pile: [], robot: 0 };
    this.mdScrollPinHud();
    this.mdScrollDraw();
  };
  proto.mdScrollPlaceGear = function () {   // 5.10.0: park AirPods, glasses, beanie and the lighted hat on the track at their start times
    const park = (d) => { if (!d || d.start == null) return; d.x = Math.round(this.mdScrollX(d.start)); d.scroll = true; };
    for (const d of this.mdGearDrops || []) park(d);
    park(this.mdPodsDrop);
    const drops = this.mdFakes && this.mdFakes.drops;
    if (drops) for (const d of drops) park(d);
  };
  proto.mdScrollPickY = function () { return FLOOR_Y - (C().pickLift || 64); };
  proto.mdScrollPickupMove = function (d) {   // sit on the track until the left edge passes (no ceiling-to-floor fall)
    if (!d || d.state === 'got' || d.state === 'miss') return d;
    const t = this.today;
    if (d.state === 'wait') {
      if (!t || t.clock < d.start) return d;
      d.state = 'up';
    }
    if (d.start != null) d.x = Math.round(this.mdScrollX(d.start));
    d.y = this.mdScrollPickY();
    const S = C(), cam = this.mdScrollCamX();
    if (d.state === 'up' && cam + (S.leftWall || 16) > (d.x || 0) + 4) d.state = 'miss';
    return d;
  };
  proto.mdScrollSeat = function (b, it) {
    if (!b || !b.body) return;
    const x = this.mdScrollLiveX(it), y = FLOOR_Y - this.mdScrollLift(it);
    b.mdFalling = false; b.mdSlowFall = false; b.mdLockRise = false; b.mdScroll = true;
    b.pinned = true; b.drifting = false;
    b.body.setGravityY(0); b.body.setVelocity(0, 0);
    if (typeof b.body.reset === 'function') b.body.reset(x, y);
    else { b.body.x = x; b.body.y = y; }
  };
  proto.mdScrollLiveX = function (it) {
    const S = C(), startX = this.mdScrollItemX(it), missX = this.mdScrollMissX(it);
    const cam = this.cameras && this.cameras.main ? this.cameras.main.scrollX : this.mdScrollCamX();
    const r = (it && this.mdTodayBalloon && this.mdTodayBalloon(it) && this.mdTodayBalloon(it).r) || 28;
    if (S.holdUntilEnd === false) return startX;
    if (cam + (S.stayInset || 74) + r > startX && cam < missX) return Math.min(missX, Math.max(startX, cam + (S.stayInset || 74)));
    return startX;
  };
  proto.mdScrollPre = function (time, delta) {
    const t = this.today; if (!t) return;
    if (this.mdScrollGoldEnd() && !(this.mdScrollEnding && this.mdScrollEnding.cleared)) {
      const dt = Math.min(250, delta || 16.7) / 1000, spd = (typeof this.mdDaySpeed === 'function' ? this.mdDaySpeed() : 4) || 4;
      t.over = false;
      if (t.clock + dt * spd >= t.end - 0.02) t.clock = Math.max(t.wake, t.end - dt * spd - 0.05);
    }
  };
  proto.mdScrollPost = function (time, delta) {
    const t = this.today, S = C(); if (!t) return;
    const dt = Math.min(250, delta || 16.7) / 1000;
    this.mdScrollBounds();   // camera follows the clock (AirPods already scale mdDaySpeed, so the scroll slows with them)
    this.mdScrollPush();
    for (const it of t.items || []) {
      if (it.state === 'waiting') this.mdTodayDrop(it);
      const b = this.mdTodayBalloon && this.mdTodayBalloon(it);
      if (b && (it.state === 'up' || it.state === 'waiting')) this.mdScrollHover(b, it, time);
      if ((it.state === 'up' || it.state === 'waiting') && this.mdScrollCamX() + (S.leftWall || 16) > this.mdScrollMissX(it) + 4) {
        if (typeof this.mdTodayLeave === 'function') this.mdTodayLeave(it, false);
        it.state = 'lost'; it.missed = true;
        if (typeof this.mdTodayUi === 'function') this.mdTodayUi();
      }
    }
    this.mdScrollEndingStep(time, dt);
    this.mdScrollAuto(time, dt);
    this.mdScrollPinHud();
    this.mdScrollDraw();
    if (this.mdScrollGoldEnd() && this.mdScrollEnding && !this.mdScrollEnding.cleared) { t.over = false; if (t.summary) t.summary = null; }
  };
  proto.mdScrollHover = function (b, it, time) {
    if (!b || !b.body) return;
    const x = this.mdScrollLiveX(it), y = FLOOR_Y - this.mdScrollLift(it) + Math.sin((time || 0) / 280 + (it.idx || 0)) * (C().bob || 3);
    b.mdFalling = false; b.body.setGravityY(0); b.body.setVelocity(0, 0);
    if (typeof b.body.reset === 'function') b.body.reset(x, y);
  };
  proto.mdScrollPush = function () {
    const gb = this.guy && this.guy.body; if (!gb) return;
    const gl = this.mdScrollLimits();
    if (gb.center.x < gl.lo) {
      const y = gb.center.y;
      if (typeof gb.reset === 'function') gb.reset(gl.lo, y);
      if (gb.velocity.x < 0) gb.setVelocityX(Math.max(40, -gb.velocity.x * 0.2));
    }
    if (gb.center.x > gl.hi) {
      const y = gb.center.y;
      if (typeof gb.reset === 'function') gb.reset(gl.hi, y);
      if (gb.velocity.x > 0) gb.setVelocityX(0);
    }
  };
  proto.mdScrollGoldEnd = function () {
    if (!C().robotGold) return false;
    const d = this.mdSkinDef && this.mdSkinDef();
    return !!(d && d.story);
  };
  proto.mdScrollEndingStep = function (time, dt) {
    const t = this.today; if (!t || !this.mdScrollGoldEnd()) return;
    const endX = this.mdScrollX(t.end);
    const cam = this.mdScrollCamX();
    if (!this.mdScrollEnding) this.mdScrollEnding = { on: false, cleared: false, hold: 0, pile: [], robot: 0 };
    const E = this.mdScrollEnding;
    if (!E.on && (t.clock >= t.end - 0.2 || cam + WIDTH * 0.55 >= endX)) {
      E.on = true;
      E.robotX = endX + 40;
      E.pileX = endX + 8;
      if (!E.pile.length) {
        const n = Math.max(C().pileN || 5, (this.mdSplats && this.mdSplats.length) || 0);
        for (let i = 0; i < n; i++) E.pile.push({ x: E.pileX + (i - (n - 1) / 2) * 18, k: i });
      }
    }
    if (!E.on || E.cleared) return;
    const gx = this.guy && this.guy.body ? this.guy.body.center.x : 0;
    if (Math.abs(gx - E.pileX) <= (C().clearRange || 56)) E.hold += dt; else E.hold = Math.max(0, E.hold - dt * 0.5);
    E.robot = Math.min(1, (E.robot || 0) + dt / 0.8);
    if (E.hold >= (C().clearSecs || 0.85)) {
      E.cleared = true;
      if (this.mdSplats) this.mdSplats = [];
      t.clock = t.end;
      t.over = true;
      if (!t.summary && typeof this.mdTodayShowSummary === 'function') this.mdTodayShowSummary();
    }
  };
  proto.mdScrollAuto = function (time, dt) {
    const path = this.mdFakes && this.mdFakes.path;
    if (!(this.mdAutoOn || (this.mdFakesAuto && this.mdFakesAuto())) || !this.today || this.today.over) return;
    const E = this.mdScrollEnding;
    if (E && E.on && !E.cleared) {
      this.mdScrollSteerTo(E.pileX);
      return;
    }
    const t = this.today, g = this.guy && this.guy.body && this.guy.body.center.x;
    if (g == null) return;
    const cam = this.mdScrollCamX();
    let best = null, bestD = 1e9;
    for (const it of t.items || []) {
      if (it.state !== 'up' && it.state !== 'waiting') continue;
      if (path === 'b' && it.mdFake) continue;   // Path B skips fakes; Path A tends them
      if (this.mdWhoBlocked && this.mdWhoBlocked(it)) continue;   // 5.10.2: commute / exclusive work / serial morning
      const b = this.mdTodayBalloon(it); if (!b || !b.body) continue;
      const x = b.body.center.x;
      if (x < cam - 20) continue;
      const d = Math.abs(x - g) + (x < g - 10 ? 80 : 0);
      if (d < bestD) { bestD = d; best = b; }
    }
    let tx = best ? best.body.center.x : g + 160;
    if (path === 'b' && this.mdPathPickup) {   // grab affordable glasses or gear if a required balloon can still wait
      const bo = this.mdPathPickup();
      if (bo && bo.x != null && Math.abs(bo.x - g) >= 20) {
        const speed = (this.guySpeed && this.guySpeed({ runSpeed: 280 })) || 200;
        const travel = Math.abs(bo.x - g) / Math.max(40, speed);
        const back = best ? Math.abs(best.body.center.x - bo.x) / Math.max(40, speed) : 0;
        const missX = best && best.mdToday ? this.mdScrollMissX(best.mdToday) : 0;
        const left = best ? Math.max(0, (missX - (cam + 16)) / Math.max(1, (C().pxPerMin || 4) * ((typeof this.mdDaySpeed === 'function' ? this.mdDaySpeed() : 4) || 4))) : 9;
        if (left > travel + back + 0.4) tx = bo.x;
      }
    }
    this.mdScrollSteerTo(tx);
    if (best && this.mdScrollHigh(best.mdToday) && Math.abs(best.body.center.x - g) < 90 && this.onGround && this.onGround()) {
      this.requestSideHop(best.body.center.x >= g ? 1 : -1, { source: 'scroll-auto' });
    }
  };
  proto.mdScrollSteerTo = function (x) {
    if (!this.steer) this.steer = {};
    const g = this.guy.body.center.x, rem = x - g;
    this.steer.id = 99; this.steer.sx = Math.abs(rem) > 14 ? g + Math.sign(rem) * 160 : x;
  };

  proto.mdScrollPinHud = function () {   // clock, money, legend and tray stay on the screen while the world scrolls
    const pin = (o, vis) => { if (!o) return; if (typeof o.setScrollFactor === 'function') o.setScrollFactor(0); if (vis === false && typeof o.setVisible === 'function') o.setVisible(false); };
    pin(this.mdClockText); pin(this.mdSumText); pin(this.moneyText); pin(this.walletText); pin(this.mdStartText); pin(this.mdPathCaption);
    pin(this.mdTray); pin(this.mdTrayText);
    if (this.mdLegend) for (const x of this.mdLegend) pin(x);
    pin(this.mdLunchChip); pin(this.mdLunchChipText);
    if (this.mdLunchPanel) for (const x of this.mdLunchPanel) pin(x);
    pin(this.mdMarker, false);
    pin(this.mdScaleGfx, false); pin(this.mdScaleGfx2, false);
    if (this.mdScaleTexts) for (const x of this.mdScaleTexts) pin(x, false);
    pin(this.mdAwakeText, false);
  };
  proto.mdScrollDraw = function () {
    if (!this.mdScrollG) this.mdScrollG = this.add.graphics().setDepth(2.2);
    if (!this.mdScrollHud) this.mdScrollHud = this.add.graphics().setDepth(10.2);
    const g = this.mdScrollG, h = this.mdScrollHud, S = C(), t = this.today;
    g.clear(); h.clear();
    h.setScrollFactor(0);
    // moving left wall (forward-only)
    const wall = S.leftWall || 16;
    h.fillStyle(0x6f6d66, 1).fillRect(0, 0, wall, FLOOR_Y);
    h.fillStyle(0xc9a227, 1).fillRect(wall - 2, 0, 2, FLOOR_Y);
    // time marks on the floor in world space
    if (t) {
      const wake = this.mdScrollWake(), end = this.mdScrollEndMin(), step = S.markMins || 60;
      for (let m = wake; m <= end + 0.1; m += step) {
        const x = this.mdScrollX(m);
        g.lineStyle(2, 0xf2c94c, 0.28).lineBetween(x, FLOOR_Y - 18, x, FLOOR_Y + 10);
      }
    }
    const E = this.mdScrollEnding;
    if (E && E.on) this.mdScrollDrawEnd(g, E, this.time ? this.time.now : 0);
  };
  proto.mdScrollDrawEnd = function (g, E, time) {
    const fy = FLOOR_Y;
    for (const p of E.pile || []) {
      const a = E.cleared ? 0 : 1;
      if (a <= 0) continue;
      g.fillStyle(0x6b4423, 0.85 * a).fillEllipse(p.x, fy - 4, 34, 8);
      g.fillStyle(0x8a5a2b, a).fillCircle(p.x, fy - 12, 11);
      g.fillStyle(0x6b4423, a).fillCircle(p.x + 3, fy - 20, 7);
      g.fillStyle(0x5a3a1c, a).fillCircle(p.x - 2, fy - 26, 4.5);
    }
    if (C().robotGold) this.mdScrollDrawGoldRobot(g, E.robotX, Math.min(1, E.robot || 0), time);
  };
  proto.mdScrollDrawGoldRobot = function (n, x, k, time) {   // Optimus V3 gold: drawn in code, no photo, no logo, no name
    const fy = FLOOR_Y, face = -1, w = Math.sin((time || 0) / 180) * 5 * k, up = 0.35;
    const GOLD = 0xe0b23a, DEEP = 0x8a5a12, DARK = 0x3a2a10, GLOW = 0xffe08a;
    const line = (x1, y1, x2, y2, th, col) => n.lineStyle(th, col, 1).lineBetween(x1, y1, x2, y2);
    n.fillStyle(0x000000, 0.22 * k).fillEllipse(x, fy - 1, 36, 7);
    for (const s of [-1, 1]) {
      const sw = s * w, hx = x + s * 6;
      line(hx, fy - 40, hx + sw * 0.5, fy - 22, 7, DEEP);
      line(hx + sw * 0.5, fy - 22, hx + sw, fy - 5, 6, GOLD);
      n.fillStyle(DARK, 1).fillRoundedRect(hx + sw - 4, fy - 5, 11, 5, 2);
    }
    n.fillStyle(GOLD, 1).fillRoundedRect(x - 13, fy - 74, 26, 33, 8);
    n.lineStyle(1.3, DARK, 1).strokeRoundedRect(x - 13, fy - 74, 26, 33, 8);
    n.fillStyle(DEEP, 1).fillRoundedRect(x - 8, fy - 70, 16, 13, 4).fillRoundedRect(x - 9, fy - 46, 18, 6, 3);
    n.fillStyle(GLOW, 0.95).fillRect(x - 5, fy - 66, 10, 1.8);
    for (const s of [-1, 1]) {
      const sh = [x + s * 15, fy - 68], el = [x + s * 20, fy - 82], ha = [x + s * 12 + face * 6, fy - 94];
      line(sh[0], sh[1], el[0], el[1], 6, GOLD); line(el[0], el[1], ha[0], ha[1], 5, DEEP);
      n.fillStyle(DEEP, 1).fillCircle(sh[0], sh[1], 4.4).fillCircle(ha[0], ha[1], 3.6);
    }
    n.fillStyle(GOLD, 1).fillRoundedRect(x - 8, fy - 96, 16, 21, 7);
    n.lineStyle(1.3, DARK, 1).strokeRoundedRect(x - 8, fy - 96, 16, 21, 7);
    n.fillStyle(DEEP, 1).fillRoundedRect(x - 6.5 + face * 1.6, fy - 91, 13, 8.5, 4);
    n.fillStyle(GLOW, 1).fillCircle(x - 2.6 + face * 1.6, fy - 87, 1.4).fillCircle(x + 2.6 + face * 1.6, fy - 87, 1.4);
    const pu = 0.5 + 0.5 * Math.sin((time || 0) / 140);
    n.fillStyle(GLOW, 0.12 + 0.1 * pu * k).fillCircle(x + face * 8, fy - 100, 22 + 3 * pu);
  };
  proto.mdScrollState = function () {
    const t = this.today, cam = this.cameras && this.cameras.main ? this.cameras.main.scrollX : 0;
    const gl = this.mdScrollOn() ? this.mdScrollLimits() : null;
    const gx = this.guy && this.guy.body ? this.guy.body.center.x : null;
    const items = (t && t.items || []).map((it) => ({
      idx: it.idx, short: it.short, start: it.start, end: it.end, state: it.state,
      x: this.mdScrollItemX(it), missX: this.mdScrollMissX(it), high: this.mdScrollHigh(it),
      lift: this.mdScrollLift(it)
    }));
    const E = this.mdScrollEnding || {};
    return {
      on: this.mdScrollOn(), camX: cam, clock: t && t.clock, wake: t && t.wake, end: t && t.end,
      worldW: this.mdScrollWorldW(), pxPerMin: C().pxPerMin, originX: C().originX,
      limits: gl, guyX: gx, podsMul: (typeof this.mdDaySpeed === 'function' && this.today) ? this.mdDaySpeed() : null,
      hat: (typeof getHat === 'function') ? getHat() : null,
      glasses: (typeof getGlasses === 'function') ? getGlasses() : null,
      showGear: this.mdSkinDef && this.mdSkinDef() ? this.mdSkinDef().showGear : undefined,
      skin: this.mdSkinName || null, ending: { on: !!E.on, cleared: !!E.cleared, robotX: E.robotX, pileX: E.pileX, pile: (E.pile || []).length, hold: E.hold || 0 },
      items, over: !!(t && t.over), counts: this.mdTodayCounts ? this.mdTodayCounts() : null,
      fakes: !!(this.mdFakesOn && this.mdFakesOn()),
      nFake: (t && t.items || []).filter((i) => i.mdFake).length,
      path: this.mdFakes && this.mdFakes.path || null,
      caption: this.mdPathCaption ? this.mdPathCaption.text : (this.mdPathCaptionStr ? this.mdPathCaptionStr() : ''),
      gear: (this.mdGearDrops || []).map((d) => ({ id: d.id, state: d.state, start: d.start, x: d.x, y: d.y })),
      pods: this.mdPodsDrop ? { state: this.mdPodsDrop.state, start: this.mdPodsDrop.start, x: this.mdPodsDrop.x, y: this.mdPodsDrop.y } : null,
      boosts: (this.mdFakes && this.mdFakes.drops || []).map((d) => ({ i: d.i, state: d.state, start: d.start, x: d.x, y: d.y }))
    };
  };
}
