// Pure functions: no DOM, no storage. Tested in test/logic.test.js.

const Logic = (() => {
  const pad = (n) => String(n).padStart(2, '0');
  const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  // Counts local calendar days, so the idea changes at local midnight.
  const dayNumber = (d) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

  const mod = (n, m) => ((n % m) + m) % m;

  function shuffled(list, seed) {
    const out = list.slice();
    let s = seed >>> 0;
    const random = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // Walks a fixed shuffled order one step a day, so nothing repeats until the
  // list runs out. Rerolls jump 17 places, so they rarely spoil tomorrow's idea.
  function pickIdea(content, kind, day, reroll) {
    const pool = content.ideas.filter((i) => kind === 'any' || i.kind === kind);
    const idea = shuffled(pool, 7)[mod(day + reroll * 17, pool.length)];
    const twists = content.twists[idea.kind];
    return { ...idea, twist: twists[mod(day + reroll, twists.length)] };
  }

  const PLANS = {
    5: [['wrist', 40], ['lines', 60], ['ellipses', 60], ['idea', 140]],
    10: [['wrist', 60], ['lines', 75], ['ellipses', 75], ['forms', 90], ['idea', 300]],
    20: [['wrist', 60], ['lines', 120], ['ellipses', 120], ['forms', 180], ['control', 120], ['idea', 600]],
  };

  function buildPlan(content, minutes, day, idea) {
    return PLANS[minutes].map(([stage, seconds]) => {
      if (stage === 'idea') {
        return { stage, seconds, title: `Draw ${idea.what}`, how: idea.start, tip: idea.twist, shapes: idea.shapes };
      }
      const options = content.exercises[stage];
      return { stage, seconds, ...options[mod(day, options.length)] };
    });
  }

  // The first pick targets the skill the user last found hard. The others
  // each come from a different skill.
  function pickStudies(content, day, reroll, hardSkill, count = 3) {
    const order = shuffled(content.studies, day * 31 + reroll);
    const picks = [];
    const used = new Set();
    const take = (study) => { picks.push(study); used.add(study.skill); };
    if (hardSkill) {
      const matching = content.studies.filter((s) => s.skill === hardSkill);
      if (matching.length) take(matching[mod(day + reroll, matching.length)]);
    }
    for (const study of order) {
      if (picks.length >= count) break;
      if (!used.has(study.skill)) take(study);
    }
    return picks;
  }

  function lastDays(history, today, count) {
    return Array.from({ length: count }, (_, i) => {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (count - 1 - i));
      const key = dateKey(date);
      return { key, date, entry: history[key] || null };
    });
  }

  function formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    return `${Math.floor(s / 60)}:${pad(s % 60)}`;
  }

  return { dateKey, dayNumber, pickIdea, buildPlan, pickStudies, lastDays, formatTime, PLANS };
})();

if (typeof module !== 'undefined') module.exports = Logic;
