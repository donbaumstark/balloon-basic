// 5.9.7: first playable side-scroller (?scroll=1). Time runs on the x axis; the camera
// auto-scrolls at clock speed. Standing still does not stop time. Forward-only: the left
// screen edge is a wall that pushes him. Same My Day data, balloons, counters and art;
// a separate mode, so the vertical Today board is unchanged.
// 5.10.0: fakes and 5.9.3-5.9.6 gear sit on the track; Path A/B autoplay is tuned; a path caption names the rules.
import { WIDTH, HEIGHT, FLOOR_Y, WALL, GUY, SCROLL, AIRPODS, SPARK, FLOAT } from './config.js?v=20261201v5clq';
import { getHat, getGlasses } from './character.js?v=20261201v5clq';

export const scrollFlagOn = () => {
  try {
    const v = (new URLSearchParams(location.search).get(SCROLL.flag || 'scroll') || '').toLowerCase();
    return v === '1' || v === 'true' || v === 'on';
  } catch (e) { return false; }
};

// 5.10.16: ?autoscroll=0 (or SCROLL.autoscroll false) = no auto-scroll: the camera follows him (small dead zone), no moving left wall, misses by the clock.
export const scrollAutoOn = () => {
  try {
    if (SCROLL.autoscroll === false) return false;
    const v = (new URLSearchParams(location.search).get('autoscroll') || '').toLowerCase();
    return !(v === '0' || v === 'off' || v === 'false');
  } catch (e) { return true; }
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
  const hitFn = proto.checkHit;

  proto.mdScrollOn = function () { return scrollFlagOn(); };
  proto.mdScrollAutoOn = function () { return scrollAutoOn(); };
  proto.mdScrollWallX = function () { return this.mdScrollAutoOn() ? this.mdScrollCamX() + (C().leftWall || 16) : 0; };   // 5.10.16: with no auto-scroll the only wall is the world's left edge
  proto.mdScrollPassed = function (x, it) {   // 5.10.16: the left edge has passed x (auto-scroll) / the clock has passed it (no auto-scroll: an event ends at its own end)
    const S = C(), t = this.today;
    if (this.mdScrollAutoOn() || !t) return this.mdScrollCamX() + (S.leftWall || 16) > x + 4;
    if (it && it.end != null) return t.clock >= it.end;
    return this.mdScrollX(t.clock) - S.originX + (S.leftWall || 16) > x + 4;
  };

  proto.mdStoryOn = function () {
    if (this.mdScrollOn()) return false;   // playable scroller: Dean art still applies via the skin; the cinematic story director stays off
    return storyOn.call(this);
  };

  proto.checkHit = function (time, s, b, body, who, hc) {
    const r = hitFn.call(this, time, s, b, body, who, hc);
    if (r && who === 'guy' && this.mdScrollOn() && this.mdScrollBounceOn() && b && b.mdToday && b.mdScroll && !b.mdScrollFree) {   // 5.10.10: a real hit frees the balloon (no more snapping back to the hover)
      b.mdScrollFree = true; b.mdSafe = true; b.pinned = false; b.drifting = false;
    }
    return r;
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
    if (it && it.mdSparkReplaced) return null;   // 5.10.5: the Spark block is a delivery run on the track, not one balloon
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
    if (!this.mdScrollAutoOn()) return this.mdScrollCamPos || 0;   // 5.10.16: follows him (mdScrollCamFollow)
    const x = this.mdScrollX(t.clock);
    return Math.max(0, Math.min(this.mdScrollWorldW() - WIDTH, x - S.originX));
  };
  proto.mdScrollCamFollow = function () {
    if (this.mdScrollAutoOn() || !this.guy || !this.guy.body) return;
    const S = C(), gx = this.guy.body.center.x, cam = this.mdScrollCamPos || 0, dz = S.followDeadPx != null ? S.followDeadPx : 60;
    let want = cam;
    if (gx - cam > WIDTH / 2 + dz) want = gx - WIDTH / 2 - dz;
    else if (gx - cam < WIDTH / 2 - dz) want = gx - WIDTH / 2 + dz;
    const next = cam + (want - cam) * Math.min(1, S.followLerp != null ? S.followLerp : 0.25);
    this.mdScrollCamPos = Math.max(0, Math.min(this.mdScrollWorldW() - WIDTH, next));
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
    if (this.mdCompareOn && this.mdCompareOn() && !it.mdWhoRoutine && !it.mdWhoCommute) return false;   // 5.10.6: compare required balloons stay on the tend path (simplify marks them flexible)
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
    if (!this.mdScrollAutoOn()) return { lo: half + 2, hi: this.mdScrollWorldW() - half - 2 };   // 5.10.16: free both ways inside the world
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
    this.mdScrollCamFollow();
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
    this.mdScrollCamPos = 0;   // 5.10.16 (no auto-scroll): the camera starts at the world's left edge
    this.mdScrollBounds();
    const t = this.today, S = C();
    const gx = (S.originX || 72) + 10, gy = FLOOR_Y - GUY.height / 2;
    if (this.guy && this.guy.body) this.guy.body.reset(gx, gy);
    if (t) {
      if (this.mdScrollSparkBegin) this.mdScrollSparkBegin();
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
    if (d.state === 'up' && this.mdScrollPassed(d.x || 0)) d.state = 'miss';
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
    if (S.holdUntilEnd === false || !this.mdScrollAutoOn()) return startX;   // 5.10.16: no auto-scroll: balloons sit at their time positions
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
    if (this.mdScrollSparkStep) this.mdScrollSparkStep(dt);
    if (this.mdScrollTryCatch) this.mdScrollTryCatch();   // 5.10.6: collect before the left edge can mark a miss
    for (const it of t.items || []) {
      if (it.mdSparkReplaced) continue;
      if (it.state === 'waiting') this.mdTodayDrop(it);
      const b = this.mdTodayBalloon && this.mdTodayBalloon(it);
      if (b && (it.state === 'up' || it.state === 'waiting')) { if (b.mdScrollFree) this.mdScrollFreeKeep(b); else this.mdScrollHover(b, it, time); }
      if ((it.state === 'up' || it.state === 'waiting') && !(b && b.mdScrollFree && (S.bounce || {}).freeNoMiss !== false && this.mdScrollGoldEnd()) && this.mdScrollPassed(this.mdScrollMissX(it), it)) {   // 5.10.14: on Dean's scroller, a bounced (free) balloon stays in play until it is caught (SCROLL.bounce.freeNoMiss); other scrollers unchanged
        if (b && b.mdScrollFree && it.state === 'up' && FLOAT && FLOAT.on !== false && FLOAT.scrollCatchWins === false && FLOAT.scrollFreePastEdge !== false && this.mdFloatOn && this.mdFloatOn() && typeof this.mdTodayEnd === 'function') { this.mdTodayEnd(it); continue; }   // 5.11.2: a floating balloon still up when its window / the left edge passes is won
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
    // 5.10.10: body.reset zeroed his velocity AND cleared blocked/touching (so onGround() read false and a hop was refused) on every frame at an edge. Shift the position only: velocity and ground flags stay.
    const shift = (x) => {
      const dx = x - gb.center.x;
      gb.position.x += dx; if (gb.prev) gb.prev.x += dx;
      if (typeof gb.updateCenter === 'function') gb.updateCenter();
      if (gb.gameObject) gb.gameObject.x += dx;
    };
    if (gb.center.x < gl.lo) {
      shift(gl.lo);
      if (gb.velocity.x < 0) gb.setVelocityX(Math.max(40, -gb.velocity.x * 0.2));
    }
    if (gb.center.x > gl.hi) {
      shift(gl.hi);
      if (gb.velocity.x > 0) gb.setVelocityX(0);
    }
  };
  proto.mdScrollBounceOn = function () { const B = C().bounce; return !!(B && B.on !== false); };
  proto.mdScrollBounce = function (b) {   // 5.10.10: pop a hovering balloon up like a vertical hit; it then lives in real physics (falls, rebounds off the floor) until it is caught
    if (!b || !b.body) return;
    b.mdScrollFree = true; b.mdSafe = true; b.pinned = false; b.drifting = false; b.mdFalling = false; b.mdSlowFall = false; b.mdLockRise = false;
    this.mdRebound(b);
    if (this.mdCatchFx) this.mdCatchFx(b, b.body.center.y, this.time ? this.time.now : 0);
  };
  proto.mdScrollFreeKeep = function (b) {   // a bounced balloon stays inside the view (the left wall pushes it too)
    const cam = this.cameras.main.scrollX, S = C(), B = S.bounce || {}, bb = b.body;
    if (B.followPxPerSec > 0 && b.mdScrollFree && this.guy && this.guy.body && !(this.mdFloatOn && this.mdFloatOn())) {   // 5.11.2: Board 1 float has no auto-follow (FLOAT.follow)   // 5.10.16: a free balloon drifts toward him (soft near him) so it never sticks on the left side
      const dx = this.guy.body.center.x - bb.center.x, f = B.followPxPerSec;
      bb.setVelocityX(Math.max(-f, Math.min(f, dx * 3)));
    }
    const lo = cam + (this.mdScrollAutoOn() ? (S.leftWall || 16) : 0) + (B.wallPad || 0) + b.r, hi = cam + WIDTH - 6 - b.r;
    if (bb.center.x < lo) { bb.x += lo - bb.center.x; bb.setVelocityX(Math.max(bb.velocity.x, 0)); }
    else if (bb.center.x > hi) { bb.x -= bb.center.x - hi; bb.setVelocityX(Math.min(bb.velocity.x, 0)); }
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
    if (E.cleared) { this.mdScrollReplayStep(dt); return; }
    if (!E.on) return;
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
  // 5.10.14: Dean on the scroller ends like his vertical story: after the pile clears and a short hold, the unlabeled replay icon (pinned to the screen) restarts the day.
  proto.mdScrollReplayStep = function (dt) {
    const E = this.mdScrollEnding, secs = C().replaySecs;
    if (!E || !E.cleared || !(secs > 0) || typeof this.mdReplayDraw !== 'function') return;
    E.after = (E.after || 0) + dt;
    if (E.after < secs) return;
    const st = this.mdStoryGet();
    if (!st.replay) st.replay = true;
    this.mdReplayDraw();
    if (this.mdReplayG && this.mdReplayG.scrollFactorX !== 0) this.mdReplayG.setScrollFactor(0);
    if (this.mdReplayZone && this.mdReplayZone.scrollFactorX !== 0) this.mdReplayZone.setScrollFactor(0);
  };
  const scrollReplayFn = proto.mdStoryReplay;
  proto.mdStoryReplay = function () {
    if (this.mdScrollOn() && this.mdScrollGoldEnd() && this.mdScrollEnding && this.mdScrollEnding.cleared) {   // 5.10.14: restart the Dean scroller day from wake
      this.mdStoryGet().replay = false; this.mdReplayHide();
      this.steer.id = null;
      return this.mdTodayLoad();
    }
    return scrollReplayFn.call(this);
  };
  proto.mdScrollAuto = function (time, dt) {
    const whoAuto = !!(this.mdWhoAuto && this.mdWhoAuto());
    const path = (this.mdFakes && this.mdFakes.path) || (whoAuto ? 'b' : null);   // 5.10.6: compare on the scroller steers like Path B (skip blocked / fakes)
    if (!(this.mdAutoOn || (this.mdFakesAuto && this.mdFakesAuto()) || whoAuto) || !this.today || this.today.over) return;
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
    if (this.mdScrollSparkOn && this.mdScrollSparkOn()) {
      const run = this.mdScrollSpark, cam0 = this.mdScrollCamX();
      for (const d of (run && run.drops) || []) {
        if (d.state !== 'up' && d.state !== 'wait') continue;
        if (d.kind === 'drop' && run.carry == null) continue;
        if (d.kind === 'drop' && run.carry != null && d.pair !== run.carry) continue;
        if ((d.x || 0) < cam0 - 20) continue;
        const dd = Math.abs((d.x || 0) - g) + ((d.x || 0) < g - 10 ? 80 : 0);
        if (dd < bestD) { bestD = dd; best = { body: { center: { x: d.x } }, mdSparkStop: true }; }
      }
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
    const world = Math.abs(rem) > 14 ? g + Math.sign(rem) * 160 : x;
    const cam = (this.cameras && this.cameras.main && this.cameras.main.scrollX) || 0;
    this.steer.id = 99; this.steer.sx = world - cam;   // 5.10.6: steer.sx is screen px; steerTargetX adds camera scroll
  };

  proto.mdScrollTryCatch = function () {   // 5.10.6: walk into a track balloon to win it (the vertical board still uses keep-up until the window ends)
    const t = this.today, S = C(), gb = this.guy && this.guy.body;
    if (!t || !gb || (this.mdStoryOn && this.mdStoryOn())) return;
    const wall = this.mdScrollWallX();
    const ahead = (S.runAheadPx != null) ? S.runAheadPx : 24;
    if (gb.center.x < wall + ahead) return;   // pinned to the wall must not auto-collect
    const reach = (S.catchPx != null) ? S.catchPx : 58;
    const path = (this.mdFakes && this.mdFakes.path) || ((this.mdWhoAuto && this.mdWhoAuto()) ? 'b' : null);
    for (const it of t.items || []) {
      if (it.mdSparkReplaced) continue;
      if (it.state !== 'up' && it.state !== 'waiting') continue;
      if (path === 'b' && it.mdFake) continue;
      if (this.mdWhoBlocked && this.mdWhoBlocked(it)) continue;
      if (it.state === 'waiting' && it.start != null && t.clock < it.start - (S.leadMins || 0)) continue;
      const b = this.mdTodayBalloon && this.mdTodayBalloon(it);
      if (!b || !b.body) continue;
      if (!b.mdScrollFree && this.mdScrollHigh(it) && this.onGround && this.onGround()) continue;   // extras need a hop
      if (Math.abs(b.body.center.x - gb.center.x) > reach) continue;
      if (this.mdScrollBounceOn()) {
        if (!b.mdScrollFree) { this.mdScrollBounce(b); if (this.mdFloatOn && this.mdFloatOn() && this.mdFloatHit) this.mdFloatHit(b); continue; }   // 5.10.10: first touch pops it up (the bounce); it is won on the way down. 5.11.2: Board 1 rise
        if (FLOAT && FLOAT.on !== false && FLOAT.scrollCatchWins === false && this.mdFloatOn && this.mdFloatOn()) continue;   // 5.11.2: no one-catch win; a touch is a normal hit that floats it up again
        const band = (S.bounce && S.bounce.catchBand) || 120;
        if (!(b.body.velocity.y >= 0 && b.body.center.y >= gb.center.y - band)) continue;
      }
      if (typeof this.mdTodayEnd === 'function') this.mdTodayEnd(it);
    }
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
    if (this.mdScrollAutoOn()) {
      h.fillStyle(0x6f6d66, 1).fillRect(0, 0, wall, FLOOR_Y);
      h.fillStyle(0xc9a227, 1).fillRect(wall - 2, 0, 2, FLOOR_Y);
    } else {   // 5.10.16: no moving wall: the world's left edge scrolls with the world
      g.fillStyle(0x6f6d66, 1).fillRect(0, 0, wall, FLOOR_Y);
      g.fillStyle(0xc9a227, 1).fillRect(wall - 2, 0, 2, FLOOR_Y);
    }
    // time marks on the floor in world space
    if (t) {
      const wake = this.mdScrollWake(), end = this.mdScrollEndMin(), step = S.markMins || 60;
      const win = this.mdScrollSpark && this.mdScrollSpark.win;
      for (let m = wake; m <= end + 0.1; m += step) {
        const x = this.mdScrollX(m);
        const sparkMark = !!(win && m >= win.start && m <= win.end);
        g.lineStyle(2, sparkMark ? 0xe08a3c : 0xf2c94c, sparkMark ? 0.45 : 0.28).lineBetween(x, FLOOR_Y - 18, x, FLOOR_Y + 10);
      }
    }
    if (this.mdScrollSparkDraw) this.mdScrollSparkDraw(g);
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
      boosts: (this.mdFakes && this.mdFakes.drops || []).map((d) => ({ i: d.i, state: d.state, start: d.start, x: d.x, y: d.y })),
      spark: this.mdScrollSparkState ? this.mdScrollSparkState() : null
    };
  };

  // ---- 5.10.5: a calendar Spark block on the scroller is a forward-only delivery run ----
  proto.mdScrollSparkCfg = function () { return (SPARK && SPARK.scroll) || {}; };
  proto.mdScrollSparkAllowed = function () {
    if (!this.mdScrollOn()) return false;
    if (this.mdSkinName === 'dean') return false;
    if (this.mdStoryOn && this.mdStoryOn()) return false;
    const def = this.mdSkinDef && this.mdSkinDef();
    if (def && def.story) return false;
    const cfg = this.mdScrollSparkCfg();
    return cfg.on !== false;
  };
  proto.mdScrollSparkWindow = function () {
    const t = this.today; if (!t) return null;
    if (t.board === 'spark') {
      return { start: t.wake, end: t.end };
    }
    const sparks = (t.items || []).filter((i) => i.pay === 'spark' && !i.mdScrollSpark);
    if (!sparks.length) return null;
    return { start: Math.min(...sparks.map((i) => i.start)), end: Math.max(...sparks.map((i) => i.end)) };
  };
  proto.mdScrollSparkOn = function () { return !!(this.mdScrollSparkAllowed() && this.mdScrollSparkWindow()); };
  proto.mdScrollSparkActive = function () {
    const run = this.mdScrollSpark, t = this.today;
    if (!(run && run.on && t && run.win)) return false;
    return t.clock >= run.win.start - 0.05 && t.clock < run.win.end + 0.05;
  };
  proto.mdScrollSparkBegin = function () {
    if (!this.mdScrollSparkOn()) { this.mdScrollSpark = null; return; }
    const win = this.mdScrollSparkWindow();
    for (const it of (this.today && this.today.items) || []) {
      if (it.pay === 'spark' && !it.mdScrollSpark) it.mdSparkReplaced = true;
    }
    const drops = this.mdScrollSparkPlan(win);
    this.mdScrollSpark = { on: true, win, drops, carry: null, worn: false, won: 0, missed: 0, paidCents: 0 };
    this.mdScrollSparkTick();
  };
  proto.mdScrollSparkPlan = function (win) {
    const cfg = this.mdScrollSparkCfg(), out = [];
    if (!win) return out;
    const payDef = Math.max(0, Math.round(cfg.payCents != null ? cfg.payCents : 800));
    const add = (kind, start, pair, cents, label, color) => {
      const x = Math.round(this.mdScrollX(start));
      const y = FLOOR_Y - (cfg.pickLift != null ? cfg.pickLift : 64);
      out.push({ i: out.length, kind, start, x, y, state: 'wait', pair, cents: cents || 0, label: label || (kind === 'pickup' ? (cfg.labelPickup || 'Pickup') : (cfg.labelDrop || 'Drop-off')), color: color != null ? color : (kind === 'pickup' ? (cfg.colorPickup || 0xe08a3c) : (cfg.colorDrop || 0x2fa84f)), mdScrollSpark: true });
    };
    const sparks = ((this.today && this.today.items) || []).filter((i) => i.pay === 'spark');
    const useLegs = cfg.useTripLegs !== false && sparks.some((i) => i.legs && i.legs.length);
    if (useLegs) {
      for (const it of sparks) {
        const legs = it.legs || [];
        if (!legs.length) continue;
        const pair = 'p' + (it.idx != null ? it.idx : out.length);
        if (it.order && Array.isArray(it.legNames) && it.legNames.length) {
          const names = it.legNames, cents = it.orderCents != null ? Math.max(0, Math.round(it.orderCents)) : payDef;
          for (let k = 0; k < names.length; k++) {
            const raw = legs[k];
            const at = raw != null && raw.at != null ? raw.at : (raw != null ? raw : (it.start + (k + 1) * 8));
            const n = String(names[k] || '');
            const kind = /pick/i.test(n) ? 'pickup' : 'drop';
            add(kind, (k === 0 && kind === 'pickup') ? it.start : at, pair, (kind === 'drop' && k === names.length - 1) ? cents : 0, n || undefined);
          }
        } else {
          add('pickup', it.start, pair, 0);
          for (const l of legs) {
            const at = l && l.at != null ? l.at : l;
            if (at == null) continue;
            add('drop', at, pair, payDef);
          }
        }
      }
      return out;
    }
    const per = Math.max(0.25, Number(cfg.deliveriesPerHour) || 4);
    const gap = 60 / per, dropD = Math.max(1, Number(cfg.pickupToDropMins) || 8);
    let t0 = win.start, n = 0;
    while (t0 + dropD <= win.end + 0.01 && n < 40) {
      const pair = 'd' + n;
      add('pickup', t0, pair, 0);
      add('drop', t0 + dropD, pair, payDef);
      t0 += gap; n += 1;
    }
    return out;
  };
  proto.mdScrollSparkTick = function () {
    const run = this.mdScrollSpark, t = this.today; if (!(run && run.drops && t)) return run;
    const cfg = this.mdScrollSparkCfg();
    const cam = this.mdScrollCamX(), wall = (SCROLL && SCROLL.leftWall) || 16;
    const reach = cfg.catchPx != null ? cfg.catchPx : 58;
    const gb = this.guy && this.guy.body;
    const gx = gb ? gb.center.x : null, gy = gb ? gb.center.y : null;
    const active = this.mdScrollSparkActive();
    if (active && !run.worn) this.mdScrollSparkWear(true);
    if (!active && run.worn) this.mdScrollSparkWear(false);
    for (const d of run.drops) {
      if (d.start != null) d.x = Math.round(this.mdScrollX(d.start));
      d.y = FLOOR_Y - (cfg.pickLift != null ? cfg.pickLift : 64);
      if (d.state === 'got' || d.state === 'miss') continue;
      if (d.state === 'wait' && t.clock >= d.start - 0.05) d.state = 'up';
      if (d.state === 'up' && this.mdScrollPassed(d.x || 0)) this.mdScrollSparkMiss(d);
    }
    const ahead = cfg.runAheadPx != null ? cfg.runAheadPx : 24;
    const canPick = gx != null && gx > this.mdScrollWallX() + ahead;
    if (canPick) {
      for (const d of run.drops) {
        if (d.state !== 'up') continue;
        if (Math.abs((d.x || 0) - gx) < reach && Math.abs((d.y || 0) - gy) < GUY.height / 2 + 18) this.mdScrollSparkCatch(d);
      }
    }
    return this.mdScrollSparkState();
  };
  proto.mdScrollSparkStep = function (dt) {
    this.mdScrollSparkTick();
    if (!(this.mdScrollSparkActive() && this.energy != null)) return;
    const cfg = this.mdScrollSparkCfg();
    const rate = Number(cfg.drainPerMin != null ? cfg.drainPerMin : 1.5);
    if (!(rate > 0)) return;
    const spd = (typeof this.mdDaySpeed === 'function' ? this.mdDaySpeed() : 4) || 4;
    const mul = (this.mdGearSparkDrainMul && this.mdGearSparkDrainMul()) || 1;
    this.energy = Math.max(0, Math.min(100, this.energy - rate * (dt || 0) * spd * mul));
  };
  proto.mdScrollSparkCatch = function (d) {
    const run = this.mdScrollSpark; if (!(run && d && d.state === 'up')) return false;
    if (d.kind === 'pickup') {
      if (run.carry != null && run.carry !== d.pair) return false;
      d.state = 'got';
      run.carry = d.pair;
      return true;
    }
    if (d.kind === 'drop') {
      if (run.carry !== d.pair) return false;
      d.state = 'got';
      const more = run.drops.some((x) => x.pair === d.pair && x.kind === 'drop' && x.state !== 'got' && x.state !== 'miss');
      if (!more) run.carry = null;
      const cents = Math.max(0, Math.round(d.cents || 0));
      if (cents > 0 && this.mdPayWin) {
        const it = { title: d.label || 'Spark delivery', short: 'Spark', start: d.start, pay: 'spark', orderCents: cents };
        const pos = { x: d.x || 0, y: d.y || (FLOOR_Y - 64) };
        this.mdPayWin(it, pos);
        run.paidCents += cents;
      }
      run.won += 1;
      return true;
    }
    return false;
  };
  proto.mdScrollSparkMiss = function (d) {
    const run = this.mdScrollSpark; if (!(run && d) || d.state === 'got' || d.state === 'miss') return;
    d.state = 'miss';
    run.missed += 1;
    if (d.kind === 'pickup') {
      if (run.carry === d.pair) run.carry = null;
      for (const x of run.drops) {
        if (x.pair === d.pair && x !== d && x.state !== 'got') { if (x.state !== 'miss') run.missed += 1; x.state = 'miss'; }
      }
    } else if (d.kind === 'drop') {
      const more = run.drops.some((x) => x.pair === d.pair && x.kind === 'drop' && x.state !== 'got' && x.state !== 'miss');
      if (!more && run.carry === d.pair) run.carry = null;
    }
  };
  proto.mdScrollSparkWear = function (on) {
    const run = this.mdScrollSpark; if (!run) return;
    if (on) {
      if (this.mdDressOn && this.mdDressOn() && this.mdMorningWear && this.mdMorningDef) {
        const d = this.mdMorningDef(), outfit = { ...(d.spark || {}) };
        if (d.cold && d.beanieId && (!d.beanieWhen || d.beanieWhen.indexOf('spark') >= 0)) outfit.head = d.beanieId;
        this.mdMorningWear(outfit, false);
      }
      run.worn = true;
    } else {
      run.worn = false;
      if (this.mdMorningTick) this.mdMorningTick(true);
    }
  };
  proto.mdScrollSparkDraw = function (g) {
    const run = this.mdScrollSpark; if (!(run && run.drops && g)) return;
    for (const d of run.drops) {
      if (d.state === 'got' || d.state === 'wait') continue;
      const x = d.x || 0, y = d.y || (FLOOR_Y - 64);
      const a = d.state === 'miss' ? 0.28 : 1, col = d.color || 0xe08a3c;
      g.fillStyle(0x000000, 0.18 * a).fillEllipse(x, FLOOR_Y - 2, 22, 6);
      if (d.kind === 'pickup') {
        g.fillStyle(col, a).fillRoundedRect(x - 9, y - 10, 18, 16, 3);
        g.lineStyle(1.4, 0x3a2a10, a).strokeRoundedRect(x - 9, y - 10, 18, 16, 3);
        g.lineStyle(2, 0x3a2a10, a).lineBetween(x - 5, y - 10, x, y - 16).lineBetween(x + 5, y - 10, x, y - 16);
      } else {
        g.fillStyle(col, a).fillTriangle(x, y + 10, x - 9, y - 4, x + 9, y - 4);
        g.fillStyle(col, a).fillCircle(x, y - 8, 8);
        g.fillStyle(0xf2f0ea, a).fillCircle(x, y - 8, 3.2);
      }
    }
    if (run.carry != null && this.guy && this.guy.body) {
      const gx = this.guy.body.center.x + 12, gy = this.guy.body.center.y + 6;
      g.fillStyle(0xe08a3c, 1).fillRoundedRect(gx - 6, gy - 7, 12, 11, 2);
      g.lineStyle(1.2, 0x3a2a10, 1).strokeRoundedRect(gx - 6, gy - 7, 12, 11, 2);
    }
  };
  proto.mdScrollSparkState = function () {
    const run = this.mdScrollSpark;
    if (!run) return { on: false, allowed: this.mdScrollSparkAllowed && this.mdScrollSparkAllowed(), active: false, drops: [], win: null, carry: null, won: 0, missed: 0, paidCents: 0, drainMul: (this.mdGearSparkDrainMul && this.mdGearSparkDrainMul()) || 1 };
    return {
      on: !!run.on, allowed: true, active: !!this.mdScrollSparkActive(), win: run.win, carry: run.carry,
      won: run.won || 0, missed: run.missed || 0, paidCents: run.paidCents || 0,
      drainMul: (this.mdGearSparkDrainMul && this.mdGearSparkDrainMul()) || 1,
      drops: (run.drops || []).map((d) => ({ i: d.i, kind: d.kind, start: d.start, x: d.x, y: d.y, state: d.state, pair: d.pair, cents: d.cents, label: d.label }))
    };
  };
}
