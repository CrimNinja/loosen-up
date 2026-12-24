const test = require('node:test');
const assert = require('node:assert/strict');
const CONTENT = require('../js/content.js');
const Logic = require('../js/logic.js');
const Guides = require('../js/guides.js');

const DAY = Logic.dayNumber(new Date(2026, 0, 1));

test('the idea is stable within a day and does not repeat until the list runs out', () => {
  assert.deepEqual(Logic.pickIdea(CONTENT, 'any', DAY, 0), Logic.pickIdea(CONTENT, 'any', DAY, 0));
  const seen = new Set(CONTENT.ideas.map((_, i) => Logic.pickIdea(CONTENT, 'any', DAY + i, 0).id));
  assert.equal(seen.size, CONTENT.ideas.length);
});

test('rerolling reaches every idea of every kind', () => {
  for (const { id: kind } of CONTENT.kinds) {
    const pool = CONTENT.ideas.filter((i) => kind === 'any' || i.kind === kind);
    assert.ok(pool.length > 0, kind);
    const seen = new Set(pool.map((_, i) => Logic.pickIdea(CONTENT, kind, DAY, i).id));
    assert.equal(seen.size, pool.length, kind);
  }
});

test('each plan adds up to its length and ends with the idea', () => {
  const idea = Logic.pickIdea(CONTENT, 'any', DAY, 0);
  for (const minutes of Object.keys(Logic.PLANS)) {
    for (let d = 0; d < 6; d++) {
      const plan = Logic.buildPlan(CONTENT, minutes, DAY + d, idea);
      assert.equal(plan.reduce((sum, s) => sum + s.seconds, 0), minutes * 60);
      assert.equal(plan.at(-1).stage, 'idea');
      assert.ok(plan.every((s) => s.title && s.how && s.tip && (s.shapes || Guides.names.includes(s.guide))));
    }
  }
});

test('studies start with the hard skill and never repeat a skill', () => {
  for (const { skill } of CONTENT.struggles) {
    for (let r = 0; r < 10; r++) {
      const picks = Logic.pickStudies(CONTENT, DAY, r, skill);
      assert.equal(picks.length, 3);
      assert.equal(picks[0].skill, skill);
      assert.equal(new Set(picks.map((s) => s.skill)).size, 3);
    }
  }
  assert.equal(Logic.pickStudies(CONTENT, DAY, 0, null).length, 3);
});

test('the record crosses months and daylight saving changes', () => {
  const days = Logic.lastDays({ '2026-03-01': { minutes: 5 } }, new Date(2026, 3, 2), 40);
  assert.equal(days.at(-1).key, '2026-04-02');
  assert.equal(new Set(days.map((d) => d.key)).size, 40);
  assert.equal(days.filter((d) => d.entry).length, 1);
});

test('time formatting', () => {
  assert.equal(Logic.formatTime(75), '1:15');
  assert.equal(Logic.formatTime(59.2), '1:00');
  assert.equal(Logic.formatTime(-3), '0:00');
});

test('ids are unique, skills exist, and every shape is one valid stroke', () => {
  const ids = [...CONTENT.ideas, ...CONTENT.studies].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of [...CONTENT.studies, ...CONTENT.struggles]) assert.ok(CONTENT.skills[s.skill], s.skill);
  const guides = [...CONTENT.ideas.map((i) => Guides.fromShapes(i.shapes)), ...Guides.names.map(Guides.byName)];
  for (const { marks } of guides) {
    for (const mark of marks) {
      const d = mark.d ?? mark;
      assert.match(d, /^M[^M]+$/);
      assert.doesNotMatch(d, /NaN|undefined/);
    }
  }
});
