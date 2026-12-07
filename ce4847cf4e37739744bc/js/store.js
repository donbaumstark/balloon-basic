// 5.10.8: a simple gear store (?store=1; on by default in ?fakes=1).
// One catalog, built from the existing gear / wardrobe / glasses / AirPods
// definitions: each row has a slot, a price, an effect, and an optional
// requires prereq, so adding an item later is one data entry. Opens between
// day phases (end of morning, and before Spark when that block is on).
// Buy with today's money (and a ?carry=1 balance). You cannot buy what you
// cannot afford, and the button shows it. First / basic items stay free;
// upgrades cost. Prereqs are enforced. Path B buys only what it can afford
// (no panel, no clock hold) so 15/15 stays intact. Dean is left alone.
import { GEAR, GLASSES, AIRPODS, STORE, FAKE_DAY } from './config.js?v=20261201v5cka';
import { fmtMoney } from './pay.js?v=20261201v5cka';
import { playTick } from './sound.js?v=20261201v5cka';
import { setGlasses, setBuds, getGlasses } from './character.js?v=20261201v5cka';

const C = () => STORE || {};

const flagVal = () => {
  try { return (new URLSearchParams(location.search).get((C().flag) || 'store') || '').toLowerCase(); } catch (e) { return ''; }
};

const pretty = (id) => String(id || '').replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()).trim();

const effectOf = (it) => {
  if (it && it.effect) return it.effect;
  const bits = [];
  if (it && it.sparkDrainMul != null && it.sparkDrainMul !== 1) bits.push('sparkDrain');
  if (it && it.reveal) bits.push('reveal');
  if (it && it.weightMul != null && it.weightMul !== 1) bits.push('weight');
  if (it && it.clothes) bits.push('clothes');
  return bits.join(',') || 'wear';
};

// One list, built from GEAR.items plus STORE.extras (glasses, AirPods, …).
export function storeCatalog() {
  const S = C();
  const skip = new Set(S.skip || []);
  const labels = S.labels || {};
  const blurbs = S.blurbs || {};
  const prices = S.prices || {};
  const firstOv = S.firstFree || {};
  const rows = [];
  for (const it of (GEAR && GEAR.items) || []) {
    if (!it || !it.id) continue;
    if (skip.has(it.id)) continue;
    if (S.skipStartWorn && it.startWorn) continue;
    const price = prices[it.id] != null ? prices[it.id] : (it.priceCents || 0);
    const firstFree = firstOv[it.id] != null ? firstOv[it.id] : (it.firstFree !== false);
    rows.push({
      id: it.id,
      short: labels[it.id] || it.short || pretty(it.id),
      blurb: blurbs[it.id] || '',
      slot: it.slot,
      priceCents: Math.max(0, Math.round(Number(price) || 0)),
      firstFree: !!firstFree,
      prices: it.prices || null,
      requires: it.requires || null,
      source: 'gear',
      clothes: !!it.clothes,
      effect: effectOf(it),
      pathB: it.pathB !== false,
      pathA: !!it.pathA,
      reveal: it.reveal,
      sparkDrainMul: it.sparkDrainMul,
      weightMul: it.weightMul
    });
  }
  for (const ex of S.extras || []) {
    if (!ex || !ex.id || skip.has(ex.id)) continue;
    let price = prices[ex.id] != null ? prices[ex.id] : ex.priceCents;
    if (price == null && ex.source === 'glasses' && GLASSES && !ex.firstFree) price = GLASSES.priceCents;
    if (price == null) price = 0;
    const firstFree = firstOv[ex.id] != null ? firstOv[ex.id] : (ex.firstFree !== false && !(price > 0 && ex.firstFree === false));
    rows.push({
      id: ex.id,
      short: ex.short || labels[ex.id] || pretty(ex.id),
      blurb: ex.blurb || blurbs[ex.id] || '',
      slot: ex.slot,
      priceCents: Math.max(0, Math.round(Number(price) || 0)),
      firstFree: ex.firstFree != null ? !!ex.firstFree : !!firstFree,
      prices: ex.prices || null,
      requires: ex.requires || null,
      source: ex.source || 'extra',
      clothes: !!ex.clothes,
      effect: ex.effect || effectOf(ex),
      pathB: ex.pathB !== false,
      pathA: !!ex.pathA
    });
  }
  return rows;
}

export function attachStore(proto) {
  proto.mdStoreOn = function () {
    if (this.mdStoryOn && this.mdStoryOn()) return false;   // Dean is left alone
    const def = this.mdSkinDef && this.mdSkinDef();
    if (def && (def.wardrobe === false || def.noTech || def.story)) return false;
    if (C().compareOff !== false && this.mdCompareOn && this.mdCompareOn()) return false;
    const v = flagVal();
    if (v === '0' || v === 'false' || v === 'off') return false;
    if (v === '1' || v === 'true' || v === 'on') return true;
    return !!(C().fakesDefault && this.mdFakesOn && this.mdFakesOn());
  };

  proto.mdStoreCatalog = function () { return storeCatalog(); };

  proto.mdStoreItem = function (id) { return this.mdStoreCatalog().find((it) => it.id === id) || null; };

  proto.mdStoreHas = function (id) {
    if (!id) return true;
    if ((this.mdGearOwned || {})[id]) return true;
    if (this.mdGearHas && this.mdGearHas(id) && (this.mdStoreItem(id) || {}).source !== 'glasses') return true;
    if (id === 'glasses') {
      if (getGlasses && (() => { try { return !!getGlasses(); } catch (e) { return false; } })()) return true;
      if (this.mdFakes && (this.mdFakes.boost || 0) >= 1) return true;
    }
    if (id === 'glassesPlus') {
      if ((this.mdGearOwned || {}).glassesPlus) return true;
      if (this.mdFakes && (this.mdFakes.boost || 0) >= 2) return true;
    }
    if (id === 'airpods') {
      if (this.today && this.today.pods) return true;
    }
    return false;
  };

  proto.mdStorePrice = function (it, ownedStep) {
    if (!it) return 0;
    const step = ownedStep != null ? ownedStep : (this.mdStoreHas(it.id) ? 1 : 0);
    if (Array.isArray(it.prices) && it.prices[step] != null) return Math.max(0, Math.round(Number(it.prices[step]) || 0));
    if (it.firstFree !== false && step === 0 && !(it.firstFree === false)) return 0;
    if (it.firstFree && step === 0) return 0;
    return Math.max(0, Math.round(it.priceCents != null ? it.priceCents : 0));
  };

  proto.mdStoreWhy = function (it) {
    if (!it) return 'no';
    if (this.mdStoreHas(it.id)) return 'owned';
    if (it.requires && !this.mdStoreHas(it.requires)) return 'need';
    const price = this.mdStorePrice(it, 0);
    if ((this.dayCents || 0) < price) return 'money';
    return 'ok';
  };

  proto.mdStoreCanBuy = function (id) {
    const it = typeof id === 'string' ? this.mdStoreItem(id) : id;
    return this.mdStoreWhy(it) === 'ok';
  };

  proto.mdStoreBtnLabel = function (it) {
    const S = C();
    const why = this.mdStoreWhy(it);
    if (why === 'owned') return S.ownedLabel || 'Owned';
    if (why === 'need') {
      const req = this.mdStoreItem(it.requires);
      const name = (req && req.short) || it.requires || '';
      return `${S.needLabel || 'Need'} ${name}`.trim();
    }
    const price = this.mdStorePrice(it, 0);
    if (why === 'money') {
      if (S.showNeedPrice !== false) return `${S.needLabel || 'Need'} ${fmtMoney(price)}`;
      return S.noMoneyLabel || 'Not enough';
    }
    if (price <= 0) return S.freeLabel || 'Free';
    return `${S.buyLabel || 'Buy'} ${fmtMoney(price)}`;
  };

  proto.mdStoreBuy = function (id) {
    const it = this.mdStoreItem(id); if (!it) return false;
    if (!this.mdStoreCanBuy(it.id)) return false;
    const price = this.mdStorePrice(it, 0);
    if (price > 0) {
      if (this.mdGlassesSpend && !this.mdFakesAuto()) this.mdGlassesSpend(price, { x: (this.guy && this.guy.x) || 0, y: (this.guy && this.guy.y) || 0 });
      else { this.dayCents = (this.dayCents || 0) - price; this.spentCents = (this.spentCents || 0) + price; this.mdMoneyText && this.mdMoneyText(); }
    }
    if (!this.mdGearOwned) this.mdGearOwned = {};
    this.mdGearOwned[it.id] = (this.mdGearOwned[it.id] || 0) + 1;
    if (it.slot) {
      if (!this.mdGearWorn) this.mdGearWorn = {};
      this.mdGearWorn[it.slot] = it.id;
    }
    if (it.source === 'gear' || it.clothes) this.mdGearApply && this.mdGearApply();
    if (it.source === 'glasses' || it.id === 'glasses' || it.id === 'glassesPlus') {
      try { setGlasses(true); } catch (e) { /* draw only */ }
      if (this.mdFakes) {
        const cap = (FAKE_DAY && FAKE_DAY.boosts) || 3;
        const add = it.id === 'glassesPlus' ? 2 : 1;
        this.mdFakes.boost = Math.max(this.mdFakes.boost || 0, Math.min(cap, add));
        if (it.id === 'glassesPlus') this.mdFakes.boost = Math.min(cap, Math.max(this.mdFakes.boost, 2));
      }
    }
    if (it.source === 'airpods' || it.id === 'airpods') {
      if (this.today) this.today.pods = true;
      this.mdPodsSync && this.mdPodsSync();
      try { setBuds(true); } catch (e2) { /* draw only */ }
    }
    if (!this.mdStoreBought) this.mdStoreBought = [];
    this.mdStoreBought.push(it.id);
    try { playTick(); } catch (e3) { /* no audio */ }
    if (this.mdStoreOpen) this.mdStorePaint();
    return true;
  };

  proto.mdStoreAutoBuy = function () {
    let want = this.mdStoreCatalog().filter((it) => it.pathB !== false);
    if (C().pathBClothes === false) want = want.filter((it) => !it.clothes);   // leave the calendar job outfit alone
    let guard = 0;
    let bought = 0;
    while (guard++ < 32) {
      const next = want.find((it) => this.mdStoreCanBuy(it.id));
      if (!next) break;
      if (this.mdStoreBuy(next.id)) bought += 1;
      else break;
    }
    return bought;
  };

  proto.mdStoreStopOk = function (stop) {
    if (!stop) return false;
    if (stop.when === 'spark') {
      if (this.mdScrollSparkOn && this.mdScrollSparkOn()) return true;
      const items = (this.today && this.today.items) || [];
      return items.some((i) => i.pay === 'spark' || i.mdSparkReplaced);
    }
    return true;
  };

  proto.mdStoreHolding = function () { return !!(this.mdStoreOpen && C().holdClock !== false); };

  proto.mdStoreOpenStop = function (stop) {
    if (!stop || (this.mdStoreSeen && this.mdStoreSeen[stop.id])) return false;
    if (!this.mdStoreSeen) this.mdStoreSeen = {};
    this.mdStoreSeen[stop.id] = true;
    this.mdStoreStop = stop;
    const auto = this.mdFakesAuto && this.mdFakesAuto();
    const path = this.mdFakes && this.mdFakes.path;
    if (auto && path === 'a' && !C().pathABuy) return false;   // Path A does not shop
    if (auto && path === 'b') {   // Path B: buy only what it can afford, no panel, no clock hold (keeps 15/15)
      this.mdStoreAutoBuy();
      return true;
    }
    this.mdStoreHoldStart();
    this.mdStoreShow(stop);
    return true;
  };

  proto.mdStoreHoldStart = function () {
    this.mdStoreOpen = true;
    if (C().freezeWorld !== false && this.physics && this.physics.world && this.physics.world.pause) {
      try { this.physics.world.pause(); } catch (e) { /* no physics */ }
    }
  };

  proto.mdStoreHoldEnd = function () {
    this.mdStoreOpen = false;
    this.mdStoreStop = null;
    if (this.physics && this.physics.world && this.physics.world.resume) {
      try { this.physics.world.resume(); } catch (e) { /* no physics */ }
    }
  };

  proto.mdStoreClose = function () {
    this.mdStoreHide();
    this.mdStoreHoldEnd();
    if (this.mdStoreTick) this.mdStoreTick();   // a later stop already due opens next
  };

  proto.mdStoreTick = function () {
    const t = this.today;
    const now = t && t.clock != null ? t.clock : 0;
    const prev = this.mdStoreClock != null ? this.mdStoreClock : now;
    this.mdStoreClock = now;
    if (this.mdStoreOpen) return;
    if (!this.mdStoreOn() || !t || t.over) return;
    if (!this.mdStoreSeen) this.mdStoreSeen = {};
    const grace = C().graceMins != null ? C().graceMins : 2;
    for (const stop of C().stops || []) {
      if (this.mdStoreSeen[stop.id]) continue;
      if (!this.mdStoreStopOk(stop)) continue;
      const at = stop.atMin != null ? stop.atMin : 0;
      if (now + 0.05 < at) continue;
      if (now > at + grace && prev < at - 0.05) {   // jumped well past the stop; missed the shop
        this.mdStoreSeen[stop.id] = 'skipped';
        continue;
      }
      this.mdStoreOpenStop(stop);
      return;
    }
  };

  proto.mdStoreBegin = function () {
    this.mdStoreHide();
    this.mdStoreHoldEnd();
    this.mdStoreSeen = {};
    this.mdStoreBought = [];
    this.mdStoreStop = null;
    this.mdStoreClock = null;
  };

  proto.mdStoreRestore = function () {   // ?carry=1: put owned items back, then re-place drops around what he already has
    if (!(this.mdCarryOn && this.mdCarryOn())) return false;
    const s = this.mdStartBal; if (!s || !s.carried) return false;
    if (s.owned && typeof s.owned === 'object') this.mdGearOwned = { ...(this.mdGearOwned || {}), ...s.owned };
    if (s.worn && typeof s.worn === 'object') this.mdGearWorn = { ...(this.mdGearWorn || {}), ...s.worn };
    if (s.pods) { if (this.today) this.today.pods = true; this.mdPodsSync && this.mdPodsSync(); }
    if (s.glasses || (s.boost || 0) >= 1 || (s.owned && s.owned.glasses)) {
      try { setGlasses(true); } catch (e) { /* draw only */ }
      if (this.mdFakes) {
        const cap = (FAKE_DAY && FAKE_DAY.boosts) || 3;
        const n = Math.max(s.boost || 0, s.owned && s.owned.glassesPlus ? 2 : (s.glasses || s.owned && s.owned.glasses ? 1 : 0));
        this.mdFakes.boost = Math.min(cap, Math.max(this.mdFakes.boost || 0, n));
      }
    }
    this.mdGearApply && this.mdGearApply();
    this.mdGearPlace && this.mdGearPlace();
    this.mdPodsPlace && this.mdPodsPlace();
    this.mdClothesApply && this.mdClothesApply();
    return true;
  };

  proto.mdStoreCarryFields = function () {
    let glasses = false;
    try { glasses = !!getGlasses(); } catch (e) { glasses = false; }
    return {
      owned: { ...(this.mdGearOwned || {}) },
      worn: { ...(this.mdGearWorn || {}) },
      glasses: glasses || !!(this.mdFakes && (this.mdFakes.boost || 0) >= 1),
      pods: !!(this.today && this.today.pods),
      boost: (this.mdFakes && this.mdFakes.boost) || 0
    };
  };

  proto.mdStoreCss = function () {
    const S = C();
    const rowH = S.rowH != null ? S.rowH : 72;
    const btnH = S.btnMinH != null ? S.btnMinH : 56;
    const btnW = S.btnMinW != null ? S.btnMinW : 110;
    const font = S.fontSize != null ? S.fontSize : 18;
    const title = S.titleSize != null ? S.titleSize : 24;
    return `#md-store{position:fixed;inset:0;z-index:80;display:flex;align-items:stretch;justify-content:center;background:rgba(12,14,12,0.72);padding:12px;box-sizing:border-box;}
#md-store[hidden]{display:none!important;}
#md-store .md-store-card{display:flex;flex-direction:column;width:100%;max-width:430px;max-height:100%;background:#1a1e1a;color:#eceae4;border-radius:16px;padding:16px;box-sizing:border-box;font-family:ui-sans-serif,system-ui,sans-serif;}
#md-store .md-store-title{margin:0 0 8px;font-size:${title}px;font-weight:700;color:#c9a227;text-align:center;}
#md-store .md-store-money{margin:0 0 12px;font-size:${font}px;text-align:center;}
#md-store .md-store-list{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;}
#md-store .md-store-row{display:flex;align-items:center;gap:10px;min-height:${rowH}px;padding:8px 0;border-bottom:1px solid #2a2e2a;}
#md-store .md-store-info{flex:1;min-width:0;}
#md-store .md-store-name{font-size:${font}px;font-weight:650;line-height:1.2;}
#md-store .md-store-blurb{font-size:${Math.max(12, font - 4)}px;color:#9a9e98;margin-top:2px;}
#md-store .md-store-buy{flex:0 0 auto;min-width:${btnW}px;min-height:${btnH}px;padding:0 12px;border:0;border-radius:12px;background:#c9a227;color:#1a1e1a;font-size:${font}px;font-weight:700;cursor:pointer;}
#md-store .md-store-buy[disabled]{background:#3a3e3a;color:#b0aea6;cursor:not-allowed;}
#md-store .md-store-buy.is-money{background:#5a3a32;color:#f0d0c8;}
#md-store .md-store-done{margin-top:12px;min-height:${Math.max(btnH, 56)}px;border:0;border-radius:12px;background:#2a4a32;color:#eceae4;font-size:${font}px;font-weight:700;cursor:pointer;width:100%;}`;
  };

  proto.mdStoreEnsure = function () {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('md-store');
    if (el) return el;
    if (!document.getElementById('md-store-css')) {
      const st = document.createElement('style');
      st.id = 'md-store-css';
      st.textContent = this.mdStoreCss();
      document.head.appendChild(st);
    }
    el = document.createElement('div');
    el.id = 'md-store';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="md-store-card"><h2 class="md-store-title"></h2><div class="md-store-money"></div><div class="md-store-list"></div><button type="button" class="md-store-done"></button></div>`;
    document.body.appendChild(el);
    const done = el.querySelector('.md-store-done');
    if (done) done.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); this.mdStoreClose(); });
    el.addEventListener('click', (ev) => { ev.stopPropagation(); });
    el.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); });
    el.addEventListener('touchstart', (ev) => { ev.stopPropagation(); }, { passive: true });
    return el;
  };

  proto.mdStorePaint = function () {
    const el = this.mdStoreEnsure(); if (!el) return;
    const S = C();
    const title = el.querySelector('.md-store-title');
    const money = el.querySelector('.md-store-money');
    const list = el.querySelector('.md-store-list');
    const done = el.querySelector('.md-store-done');
    if (title) title.textContent = (this.mdStoreStop && this.mdStoreStop.label) || S.title || 'Store';
    if (money) money.textContent = `${S.moneyLabel || 'You have'} ${fmtMoney(this.dayCents || 0)}`;
    if (done) done.textContent = S.doneLabel || 'Done';
    if (!list) return;
    list.innerHTML = '';
    for (const it of this.mdStoreCatalog()) {
      const why = this.mdStoreWhy(it);
      const row = document.createElement('div');
      row.className = 'md-store-row';
      row.dataset.id = it.id;
      const info = document.createElement('div');
      info.className = 'md-store-info';
      const name = document.createElement('div');
      name.className = 'md-store-name';
      name.textContent = it.short;
      info.appendChild(name);
      if (it.blurb) {
        const b = document.createElement('div');
        b.className = 'md-store-blurb';
        b.textContent = it.blurb;
        info.appendChild(b);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'md-store-buy' + (why === 'money' ? ' is-money' : '');
      btn.textContent = this.mdStoreBtnLabel(it);
      btn.disabled = why !== 'ok';
      btn.dataset.id = it.id;
      btn.dataset.why = why;
      if (why === 'ok') {
        btn.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); this.mdStoreBuy(it.id); });
      }
      row.appendChild(info);
      row.appendChild(btn);
      list.appendChild(row);
    }
  };

  proto.mdStoreShow = function (stop) {
    this.mdStoreStop = stop || this.mdStoreStop;
    this.mdStoreOpen = true;
    const el = this.mdStoreEnsure();
    this.mdStorePaint();
    if (el) el.hidden = false;
  };

  proto.mdStoreHide = function () {
    const el = typeof document !== 'undefined' ? document.getElementById('md-store') : null;
    if (el) el.hidden = true;
  };

  proto.mdStoreState = function () {
    const cat = this.mdStoreOn() ? this.mdStoreCatalog().map((it) => {
      const why = this.mdStoreWhy(it);
      return {
        id: it.id, short: it.short, slot: it.slot, priceCents: this.mdStorePrice(it, this.mdStoreHas(it.id) ? 1 : 0),
        listPrice: it.priceCents, firstFree: !!it.firstFree, requires: it.requires || null,
        effect: it.effect, source: it.source, pathB: it.pathB !== false,
        owned: this.mdStoreHas(it.id), canBuy: why === 'ok', why, btn: this.mdStoreBtnLabel(it)
      };
    }) : [];
    const el = typeof document !== 'undefined' ? document.getElementById('md-store') : null;
    return {
      on: !!this.mdStoreOn(),
      open: !!this.mdStoreOpen,
      visible: !!(el && !el.hidden),
      stop: this.mdStoreStop ? this.mdStoreStop.id : null,
      holding: !!(this.mdStoreHolding && this.mdStoreHolding()),
      moneyCents: this.dayCents || 0,
      catalog: cat,
      seen: { ...(this.mdStoreSeen || {}) },
      bought: [...(this.mdStoreBought || [])],
      owned: { ...(this.mdGearOwned || {}) },
      worn: { ...(this.mdGearWorn || {}) }
    };
  };

  const startFn = proto.mdTodayStart;
  if (startFn) {
    proto.mdTodayStart = function (data) {
      this.mdStoreBegin && this.mdStoreBegin();
      return startFn.call(this, data);
    };
  }
  const stopFn = proto.mdTodayStop;
  if (stopFn) {
    proto.mdTodayStop = function (noSave) {
      this.mdStoreHide && this.mdStoreHide();
      this.mdStoreHoldEnd && this.mdStoreHoldEnd();
      return stopFn.call(this, noSave);
    };
  }
}
