// 5.7.23 (GAM-59 follow-up): the per-balloon rule table, driven by Google Calendar color.
// IMPORTANT: no calendar connector returns colorId (Google Calendar, Google Calendar-xai and Zapier were all checked on Dec 4, 2026), so the
// colorId on each today.json event comes from Don's color key (GAM-54, applied by hand, field gcolor), not a live read. If a live colorId ever
// appears on an event (e.colorId) it wins over gcolor.
// Each color gives DEFAULTS: category, flexible vs placed, movable vs fixed, and the default focus. Every default can be overridden per balloon
// in today.json with: flexible, movable, category, focus, exclusive, keepLoc, loc, anchor, lockException (+ overrideNote, the reason in words).
//  flexible = info-only / optional: no location, never a full-focus rival, so it never knocks out or is knocked out by a located or
//  full-focus event. He can catch it alongside other balloons or skip it (low priority). Not catching it is not a miss he is blamed for.
//  clear = the color alone tells us the category. clear:false balloons are listed in the run report so Don can be asked about each one.
export const GCOLOR_IDS = { lavender: '1', sage: '2', grape: '3', flamingo: '4', banana: '5', tangerine: '6', peacock: '7', graphite: '8', blueberry: '9', basil: '10', tomato: '11', default: 'default' };
export const COLOR_RULES = {
  '11': { name: 'Tomato (red)', hex: '#D50000', category: 'info', flexible: true, movable: true, focus: 'partial', clear: true, note: 'Don: red is info-only or optional (TV shows, to-dos that do not matter); no specific place' },
  '7': { name: 'Peacock', hex: '#039BE5', category: 'action', flexible: false, movable: true, focus: 'partial', clear: false, note: 'important action items; the data uses it for ref games (fixed, full focus, at a field) AND for Dashcam clips and Project photo (movable)' },
  '6': { name: 'Tangerine', hex: '#F4511E', category: 'work-special', flexible: false, movable: false, focus: 'partial', clear: true, note: 'Don: special work balloons (Lunch, Team Ties); touching one freezes Work' },
  '3': { name: 'Grape', hex: '#8E24AA', category: 'task', flexible: false, movable: true, focus: 'partial', clear: false, note: 'To Do List; not red, so not optional by color, but no place is given' },
  '8': { name: 'Graphite', hex: '#616161', category: 'errand', flexible: false, movable: true, focus: 'partial', clear: false, note: 'Shopping; probably needs a store but the calendar has no location' },
  'default': { name: 'Calendar default (blue)', hex: '#4285F4', category: 'work', flexible: false, movable: false, focus: 'background', clear: true, note: 'Work: the anchor balloon' },
  '1': { name: 'Lavender', hex: '#7986CB', category: 'other', flexible: false, movable: true, focus: 'partial', clear: false, note: 'no event uses it yet: placed, movable, partial' },
  '2': { name: 'Sage', hex: '#33B679', category: 'other', flexible: false, movable: true, focus: 'partial', clear: false, note: 'no event uses it yet: placed, movable, partial' },
  '4': { name: 'Flamingo', hex: '#E67C73', category: 'other', flexible: false, movable: true, focus: 'partial', clear: false, note: 'no event uses it yet: placed, movable, partial' },
  '5': { name: 'Banana', hex: '#F6BF26', category: 'other', flexible: false, movable: true, focus: 'partial', clear: false, note: 'no event uses it yet: placed, movable, partial' },
  '9': { name: 'Blueberry', hex: '#3F51B5', category: 'other', flexible: false, movable: true, focus: 'partial', clear: false, note: 'no event uses it yet: placed, movable, partial' },
  '10': { name: 'Basil', hex: '#0B8043', category: 'other', flexible: false, movable: true, focus: 'partial', clear: false, note: 'no event uses it yet: placed, movable, partial' },
};
export const UNKNOWN_RULE = { name: 'No color', hex: '', category: 'other', flexible: false, movable: true, focus: 'partial', clear: false, note: 'the event has no color: placed, movable, partial' };
export const colorIdOf = (e) => {
  if (e && e.colorId != null && String(e.colorId) !== '') return String(e.colorId);
  const g = String((e && e.gcolor) || '').trim().toLowerCase();
  return GCOLOR_IDS[g] || '';
};
export const colorRule = (e) => COLOR_RULES[colorIdOf(e)] || UNKNOWN_RULE;
// the table as rows for the report
export const colorTable = (usedIds = null) => Object.entries(COLOR_RULES).filter(([id]) => !usedIds || usedIds.has(id)).map(([id, r]) => ({ colorId: id, color: r.name, hex: r.hex, category: r.category, kind: r.flexible ? 'flexible' : 'placed', movable: r.movable ? 'movable' : 'fixed', focus: r.focus, clear: r.clear, note: r.note }));
