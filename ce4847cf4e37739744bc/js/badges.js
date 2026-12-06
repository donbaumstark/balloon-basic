// 5.4 badges. ONE data list: edit BADGES to change the catalog. Placeholder set from the chapter 1 plan.
//   id     stable key
//   name   shown only once earned (locked badges show a picture and nothing else)
//   color  the earned color
//   icon   simple 48x48 drawing, SVG shapes using currentColor (stroke) and the earned/gray color
//   earned (progress) => bool: what earns it today
import { loadProgress, hasJump, hasRun, hasPush, hasSteer, hasBall, hasDive } from './progress.js?v=20261201v5cjm';

// 5.5: Jump is earned by the fifth green hit on board 2 (saved ability; boards 3+ imply it). Run: board 3 and later.
const gotJump = (p) => hasJump(p);
// 5.6: Run is earned by the fifth green hit on board 3 (saved ability; saves at board 4+ count it), not just by reaching the board.
const gotRun = (p) => hasRun(p);

export const BADGES = [
  { id: 'jump', name: 'Jump', color: '#4fd1a5', earned: gotJump,
    icon: '<path d="M24 8 L12 22 M24 8 L36 22 M24 22 L12 36 M24 22 L36 36" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
  { id: 'run', name: 'Run', color: '#f2c94c', earned: gotRun,
    icon: '<path d="M10 12 L22 24 L10 36 M24 12 L36 24 L24 36" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
  // 5.8: Push is earned by the fifth green hit on board 5 (saved; board 6+ saves count it).
  { id: 'push', name: 'Push', color: '#e0894a', earned: (p) => hasPush(p),
    icon: '<rect x="20" y="14" width="20" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="4"/><path d="M6 24 H16 M12 18 L18 24 L12 30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
  // 5.9: Steer (aimed hit), earned by the fifth clean green hit on board 6 (saved; board 7+ saves count it).
  { id: 'steer', name: 'Steer', color: '#7fd1e6', earned: (p) => hasSteer(p),
    icon: '<circle cx="30" cy="16" r="9" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 40 Q14 26 24 24 M24 24 L18 22 M24 24 L22 30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
  // 5.10: Ball (roll up), earned by the fifth clean green hit on board 7 (saved; board 8+ saves count it).
  { id: 'ball', name: 'Ball', color: '#e56b6b', earned: (p) => hasBall(p),
    icon: '<circle cx="24" cy="24" r="14" fill="currentColor"/><ellipse cx="19" cy="18" rx="4" ry="6" fill="#fff" opacity="0.35"/>' },
  // 5.7.4: Dive is earned by the fifth clean green hit on board 11 (saved; board 12+ saves count it).
  { id: 'dive', name: 'Dive', color: '#5aa9e6', earned: (p) => hasDive(p),
    icon: '<path d="M8 10 Q36 10 36 30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M27 26 L36 38 L45 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
  { id: 'magic', name: 'Magic item', color: '#b57edc', earned: () => false,
    icon: '<path d="M24 6 L29 19 L43 19 L32 28 L36 42 L24 33 L12 42 L16 28 L5 19 L19 19 Z" fill="currentColor"/>' },
  { id: 'helper', name: 'Helper', color: '#e56b6b', earned: () => false,
    icon: '<circle cx="24" cy="13" r="5" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M24 19 V32 M24 32 L16 42 M24 32 L32 42 M14 25 H34" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' },
  { id: 'door1', name: 'Chapter 1 door', color: '#c9a227', earned: () => false,
    icon: '<rect x="12" y="6" width="24" height="36" rx="3" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="30" cy="25" r="2.5" fill="currentColor"/>' },
];

export function badgeList(progress = loadProgress()) {
  return BADGES.map((b) => ({ ...b, isEarned: !!b.earned(progress) }));
}
export function badgeCount(progress = loadProgress()) {
  const l = badgeList(progress);
  return { have: l.filter((b) => b.isEarned).length, total: l.length };
}
export const badgeCountText = (progress) => { const c = badgeCount(progress); return `You have ${c.have} of ${c.total}`; };

let root = null;
function build() {
  root = document.createElement('div');
  root.id = 'badges-view'; root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-labelledby', 'badges-title');
  root.innerHTML = '<div class="settings-panel"><h2 id="badges-title">Badges</h2><p id="badges-count"></p><div id="badges-grid"></div>'
    + '<div class="settings-actions"><button type="button" id="badges-close">Close</button></div></div>';
  document.body.appendChild(root);
  root.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
  root.addEventListener('click', (e) => { if (e.target === root) closeBadges(); });
  root.querySelector('#badges-close').addEventListener('click', closeBadges);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root && !root.hidden) closeBadges(); });
}
function render() {
  const list = badgeList();
  root.querySelector('#badges-count').textContent = badgeCountText();
  const grid = root.querySelector('#badges-grid');
  grid.innerHTML = '';
  for (const b of list) {
    const tile = document.createElement('div');
    tile.className = `badge ${b.isEarned ? 'earned' : 'locked'}`;
    tile.dataset.badge = b.isEarned ? b.id : '';
    if (!b.isEarned) tile.setAttribute('aria-label', 'Locked badge');
    const color = b.isEarned ? b.color : '#4a4d48';
    tile.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true" style="color:${color}">${b.icon}</svg><span class="badge-name"></span>`;
    tile.querySelector('.badge-name').textContent = b.isEarned ? b.name : '';
    grid.appendChild(tile);
  }
}
export function openBadges() { if (!root) build(); render(); root.hidden = false; }
export function closeBadges() { if (root) root.hidden = true; }
