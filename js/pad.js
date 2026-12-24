// A small drawing surface laid over the guide. Strokes are stored in sheet
// units (1000 x 600), so they stay lined up with the guide when resized.

class Pad {
  constructor(canvas, onChange) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onChange = onChange;
    this.strokes = [];
    this.current = null;
    canvas.addEventListener('pointerdown', (e) => this.begin(e));
    canvas.addEventListener('pointermove', (e) => this.extend(e));
    for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, (e) => this.finish(e));
    new ResizeObserver(() => this.resize()).observe(canvas);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.redraw());
  }

  resize() {
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || !height) return;
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    // The same fit as the SVG's preserveAspectRatio="xMidYMid meet".
    this.fit = Math.min(width / 1000, height / 600);
    this.left = (width - 1000 * this.fit) / 2;
    this.top = (height - 600 * this.fit) / 2;
    this.dpr = dpr;
    this.redraw();
  }

  point(e) {
    const box = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - box.left - this.left) / this.fit,
      y: (e.clientY - box.top - this.top) / this.fit,
      // Mice report a constant 0.5; pens report real pressure.
      w: 1.5 + (e.pressure || 0.5) * 5,
    };
  }

  begin(e) {
    if (e.button !== 0 || this.current) return;
    e.preventDefault();
    this.canvas.setPointerCapture(e.pointerId);
    this.pointer = e.pointerId;
    this.current = [this.point(e)];
    this.strokes.push(this.current);
    this.redraw();
    this.onChange();
  }

  extend(e) {
    if (!this.current || e.pointerId !== this.pointer) return;
    const events = e.getCoalescedEvents?.() ?? [];
    const from = this.current.length;
    for (const event of events.length ? events : [e]) this.current.push(this.point(event));
    this.applyTransform(this.ctx);
    this.drawStroke(this.ctx, this.current, from);
  }

  finish(e) {
    if (e.pointerId === this.pointer) this.current = null;
  }

  undo() {
    if (this.current) return;
    this.strokes.pop();
    this.redraw();
    this.onChange();
  }

  clear() {
    this.load([]);
  }

  // Shows a list of strokes and keeps drawing into that same list.
  load(strokes) {
    this.current = null;
    this.strokes = strokes;
    this.redraw();
    this.onChange();
  }

  applyTransform(ctx) {
    const scale = this.fit * this.dpr;
    ctx.setTransform(scale, 0, 0, scale, this.left * this.dpr, this.top * this.dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ctx.fillStyle = getComputedStyle(this.canvas).color;
  }

  drawStroke(ctx, points, from = 1) {
    if (points.length === 1) {
      ctx.beginPath();
      ctx.arc(points[0].x, points[0].y, points[0].w / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    for (let i = Math.max(1, from); i < points.length; i++) {
      ctx.lineWidth = points[i].w;
      ctx.beginPath();
      ctx.moveTo(points[i - 1].x, points[i - 1].y);
      ctx.lineTo(points[i].x, points[i].y);
      ctx.stroke();
    }
  }

  redraw() {
    if (!this.fit) return;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.applyTransform(this.ctx);
    for (const stroke of this.strokes) this.drawStroke(this.ctx, stroke);
  }

  // The drawing on its paper colour, without the blue guide.
  savePng(filename) {
    const out = document.createElement('canvas');
    out.width = this.canvas.width;
    out.height = this.canvas.height;
    const ctx = out.getContext('2d');
    ctx.fillStyle = getComputedStyle(this.canvas.parentElement).backgroundColor;
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(this.canvas, 0, 0);
    out.toBlob((blob) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    });
  }
}
