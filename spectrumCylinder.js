function clampSpectrumSlope(values, maxAngleDeg = 45, height = 300, amp = 120) {
  const out = Array.from(values ?? [], (value) => Number(value) || 0);
  if (out.length < 2) return out;

  const bandStep = height / (out.length - 1);
  const maxRadiusDelta = bandStep * Math.tan((maxAngleDeg * Math.PI) / 180);
  const maxDelta = (maxRadiusDelta * 255) / Math.max(amp, 1);

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < out.length; i++) {
      const previous = out[i - 1];
      const delta = out[i] - previous;
      if (Math.abs(delta) > maxDelta) {
        out[i] = previous + Math.sign(delta) * maxDelta;
      }
    }

    for (let i = out.length - 2; i >= 0; i--) {
      const next = out[i + 1];
      const delta = out[i] - next;
      if (Math.abs(delta) > maxDelta) {
        out[i] = next + Math.sign(delta) * maxDelta;
      }
    }
  }

  return out;
}

class SpectrumCylinder {
  constructor({ radius = 100, height = 300, amp = 120, maxEdges = 256, maxEdgeAngle = 45 } = {}) {
    this.radius = radius;
    this.height = height;
    this.amp = amp;
    this.maxEdges = maxEdges | 0;
    this.maxEdgeAngle = maxEdgeAngle;
    this.frames = [];
  }

  push(energies) {
    if (!energies || energies.length < 2) return;
    this.frames.push(clampSpectrumSlope(energies, this.maxEdgeAngle, this.height, this.amp));
    if (this.frames.length > this.maxEdges) this.frames.shift();
  }

  draw({ strokeCol = 0, strokeW = 1 } = {}) {
    const frames = this.frames;
    if (!frames.length) return;
    stroke(strokeCol);
    strokeWeight(strokeW);
    noFill();
    for (let t = 0; t < frames.length; t++) {
      const e = frames[t];
      const theta = frames.length === 1 ? 0 : (t / (frames.length - 1)) * TWO_PI;
      const cx = Math.cos(theta),
        sz = Math.sin(theta);
      beginShape();
      for (let i = 0; i < e.length; i++) {
        const y = map(i, 0, e.length - 1, this.height / 2, -this.height / 2);
        const r = this.radius + (e[i] / 255) * this.amp;
        vertex(r * cx, y, r * sz);
      }
      endShape();
    }
  }
}
