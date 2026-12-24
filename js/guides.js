// Turns shape notation into SVG and animates it as if a pencil were drawing it.

const Guides = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const round = (n) => Math.round(n * 10) / 10;

  function ellipse(cx, cy, rx, ry = rx, angle = 0) {
    const a = (angle * Math.PI) / 180;
    const dx = rx * Math.cos(a);
    const dy = rx * Math.sin(a);
    const [x1, y1, x2, y2] = [cx - dx, cy - dy, cx + dx, cy + dy].map(round);
    return `M${x1} ${y1} A${rx} ${ry} ${angle} 1 1 ${x2} ${y2} A${rx} ${ry} ${angle} 1 1 ${x1} ${y1}`;
  }

  function spiral(cx, cy, r, turns) {
    const steps = Math.round(turns * 40);
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2;
      d += `${i ? 'L' : 'M'}${round(cx + Math.cos(a) * r * t)} ${round(cy + Math.sin(a) * r * t)} `;
    }
    return d.trim();
  }

  function toPath(shape) {
    const [op, ...rest] = shape.split(' ');
    if (op === 'e') return ellipse(...rest.map(Number));
    if (op === 's') return spiral(...rest.map(Number));
    return shape;
  }

  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

  function wave(y) {
    let d = `M80 ${y}`;
    for (let i = 0; i < 6; i++) d += ` q70 ${i % 2 ? 80 : -80} 140 0`;
    return d;
  }

  function box(x, y, s, dx, dy) {
    const back = `M${x + dx} ${y + dy} h${s} v${s} h${-s} Z`;
    const join = (a, b) => `M${x + a} ${y + b} l${dx} ${dy}`;
    return [`M${x} ${y} h${s} v${s} h${-s} Z`, back, join(0, 0), join(s, 0), join(s, s), join(0, s)];
  }

  function can(x, y, r, h) {
    return [ellipse(x, y, r, r * 0.25), `M${x - r} ${y} v${h}`, `M${x + r} ${y} v${h}`, ellipse(x, y + h, r, r * 0.38)];
  }

  // Each guide returns { marks, dots?, rails? }. Marks are animated in order;
  // rails are fixed lines to draw against. A mark is a path or { d, w }.
  const library = {
    circles: () => ({ marks: [ellipse(320, 300, 150), ellipse(680, 300, 150)] }),
    fan: () => ({
      marks: range(5, (i) => {
        const a = ((-150 + i * 30) * Math.PI) / 180;
        const at = (r) => `${round(500 + Math.cos(a) * r)} ${round(470 + Math.sin(a) * r)}`;
        return `M${at(110)} L${at(360)}`;
      }),
      rails: [ellipse(500, 470, 85)],
    }),
    eight: () => ({ marks: ['M500 300 C620 100 880 100 880 300 C880 500 620 500 500 300 C380 100 120 100 120 300 C120 500 380 500 500 300'] }),
    dots: () => {
      const pairs = [[120, 110, 860, 90], [140, 210, 700, 250], [820, 180, 880, 500], [120, 330, 640, 330], [150, 500, 690, 400], [240, 540, 760, 540]];
      return { marks: pairs.map(([a, b, c, d]) => `M${a} ${b} L${c} ${d}`), dots: pairs.flatMap(([a, b, c, d]) => [[a, b], [c, d]]) };
    },
    arcs: () => ({
      marks: range(7, (i) => {
        const a = (-85 + i * 14) * (Math.PI / 180);
        const end = [130 + Math.cos(a) * 480 * (1 + i * 0.08), 530 + Math.sin(a) * 450];
        return `M130 530 Q${round(130 + Math.cos(a - 0.35) * 300)} ${round(530 + Math.sin(a - 0.35) * 300)} ${end.map(round).join(' ')}`;
      }),
      dots: [[130, 530]],
    }),
    waves: () => ({ marks: range(5, (i) => wave(120 + i * 90)) }),
    lane: () => ({
      marks: [...range(9, (i) => ellipse(140 + i * 90, 180, 45, 90)), ...range(6, (i) => ellipse(165 + i * 134, 440, 67, 60))],
      rails: ['M80 90 H920', 'M80 270 H920', 'M80 380 H920', 'M80 500 H920'],
    }),
    spiral: () => ({ marks: [spiral(290, 300, 190, 5), spiral(730, 300, 170, 4)] }),
    tilt: () => ({ marks: range(6, (i) => ellipse(500, 65 + [0, 40, 95, 165, 250, 350][i], 120, 8 + i * 20)) }),
    boxes: () => ({ marks: [...box(140, 230, 190, 80, -80), ...box(480, 330, 120, -60, -70), ...box(680, 180, 150, 60, 90)] }),
    cans: () => ({ marks: [...can(230, 150, 100, 290), ...can(500, 270, 130, 150), ...can(770, 120, 70, 340)] }),
    beans: () => ({
      marks: [
        ellipse(230, 200, 85), ellipse(260, 410, 95), 'M148 220 Q100 310 170 435', 'M314 210 Q270 300 350 385', 'M148 310 Q210 345 296 300',
        ellipse(610, 220, 95), ellipse(790, 390, 85), 'M600 314 Q610 460 760 468', 'M700 190 Q710 300 860 342', 'M632 405 Q650 330 740 290',
      ],
    }),
    pressure: () => ({
      marks: range(6, (row) => row).flatMap((row) => range(12, (i) => ({
        d: `M${110 + i * 65} ${100 + row * 80} h65`,
        w: 1 + (row % 2 ? 11 - i : i) * 0.9,
      }))),
    }),
    hatch: () => {
      const x = (b) => 90 + b * 168;
      return {
        rails: range(5, (b) => `M${x(b)} 200 h148 v200 h-148 Z`),
        marks: range(5, (b) => b).flatMap((b) => {
          const n = [5, 8, 13, 20, 30][b];
          return range(n, (i) => `M${round(x(b) + (148 * (i + 0.5)) / n)} 392 V208`);
        }),
      };
    },
  };

  const byName = (name) => library[name]();
  const fromShapes = (shapes) => ({ marks: shapes.map(toPath) });

  function svgEl(tag, attrs) {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }

  // Draws a guide into an <svg>. Returns a function that stops the animation.
  function play(svg, guide, { loop = true, speed = 620 } = {}) {
    svg.replaceChildren();
    if (!guide) return () => {};
    for (const d of guide.rails || []) svg.append(svgEl('path', { d, class: 'g-rail' }));
    const marks = guide.marks.map((m) => (typeof m === 'string' ? { d: m, w: 3 } : m));
    for (const { d, w } of marks) svg.append(svgEl('path', { d, class: 'g-ghost', 'stroke-width': w }));
    for (const [cx, cy] of guide.dots || []) svg.append(svgEl('circle', { cx, cy, r: 7, class: 'g-dot' }));

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

    const live = marks.map(({ d, w }) => {
      const path = svgEl('path', { d, class: 'g-live', 'stroke-width': w });
      svg.append(path);
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length} ${length + 20}`;
      path.style.strokeDashoffset = length;
      path.style.visibility = 'hidden';
      return { path, length };
    });
    const tip = svgEl('circle', { r: 9, class: 'g-tip' });
    svg.append(tip);

    // Long guides speed up so that one pass never takes more than 14 seconds.
    const total = live.reduce((sum, m) => sum + m.length, 0);
    const drawTime = Math.min(total / speed, 14);
    const hold = 1.6;
    let frame;
    let start;

    function draw(now) {
      start ??= now;
      const t = (now - start) / 1000;
      let travelled = (Math.min(t, drawTime) / drawTime) * total;
      for (const { path, length } of live) {
        const shown = Math.max(0, Math.min(length, travelled));
        path.style.visibility = shown > 0 ? 'visible' : 'hidden';
        path.style.strokeDashoffset = length - shown;
        if (shown > 0) {
          const p = path.getPointAtLength(shown);
          tip.setAttribute('cx', p.x);
          tip.setAttribute('cy', p.y);
        }
        travelled -= length;
      }
      tip.style.visibility = t < drawTime ? 'visible' : 'hidden';
      if (t > drawTime + hold) {
        if (!loop) return;
        start = now;
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }

  return { byName, fromShapes, play, names: Object.keys(library) };
})();

if (typeof module !== 'undefined') module.exports = Guides;
