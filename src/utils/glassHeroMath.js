import * as THREE from 'three';

/**
 * Solve 2D projective homography mapping 4 source corners (0,0)-(w,h)
 * to 4 projected screen points, returning a CSS matrix3d() string.
 */
export function computeMatrix3d(w, h, dst) {
  if (!w || !h || !dst || dst.length < 4) return 'none';

  const src = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];

  // Build 8x8 linear system A * x = b
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const [sx, sy] = src[i];
    const [dx, dy] = dst[i];
    A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
    b.push(dx);
    A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
    b.push(dy);
  }

  // Gaussian elimination with partial pivoting
  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    let maxVal = Math.abs(A[col][col]);
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > maxVal) {
        maxVal = Math.abs(A[row][col]);
        pivot = row;
      }
    }
    if (maxVal < 1e-10) return 'none';
    if (pivot !== col) {
      [A[col], A[pivot]] = [A[pivot], A[col]];
      [b[col], b[pivot]] = [b[pivot], b[col]];
    }
    const diag = A[col][col];
    for (let j = col; j < n; j++) A[col][j] /= diag;
    b[col] /= diag;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      if (Math.abs(factor) < 1e-12) continue;
      for (let j = col; j < n; j++) A[row][j] -= factor * A[col][j];
      b[row] -= factor * b[col];
    }
  }

  const [a, b1, c, d, e, f, g, h1] = b;
  // CSS matrix3d is column-major 4x4
  const m = [
    a, d, 0, g,
    b1, e, 0, h1,
    0, 0, 1, 0,
    c, f, 0, 1,
  ];
  return `matrix3d(${m.map((v) => v.toFixed(6)).join(',')})`;
}

/**
 * Inset a CCW/CW convex-ish polygon inward by `dist` units.
 */
export function insetPolygon(pts, dist) {
  const n = pts.length;
  if (n < 3) return pts;

  // Compute signed area to determine winding (positive = CCW in XY)
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    area += x1 * y2 - x2 * y1;
  }
  const sign = area >= 0 ? 1 : -1;

  const lines = [];
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    // Inward normal
    const nx = (-dy / len) * sign;
    const ny = (dx / len) * sign;
    lines.push({
      x1: x1 + nx * dist,
      y1: y1 + ny * dist,
      dx,
      dy,
    });
  }

  const out = [];
  for (let i = 0; i < n; i++) {
    const l1 = lines[(i - 1 + n) % n];
    const l2 = lines[i];
    const denom = l1.dx * l2.dy - l1.dy * l2.dx;
    if (Math.abs(denom) < 1e-6) {
      out.push([l2.x1, l2.y1]);
    } else {
      const t = ((l2.x1 - l1.x1) * l2.dy - (l2.y1 - l1.y1) * l2.dx) / denom;
      out.push([l1.x1 + t * l1.dx, l1.y1 + t * l1.dy]);
    }
  }
  return out;
}

/**
 * Create a THREE.Shape from polygon points with rounded corners.
 */
export function roundedPolyShape(pts, radius) {
  const shape = new THREE.Shape();
  const n = pts.length;
  if (n < 3) return shape;

  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];

    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;

    const r = Math.min(radius, l1 * 0.42, l2 * 0.42);
    const p1x = curr[0] + (v1x / l1) * r;
    const p1y = curr[1] + (v1y / l1) * r;
    const p2x = curr[0] + (v2x / l2) * r;
    const p2y = curr[1] + (v2y / l2) * r;

    if (i === 0) shape.moveTo(p1x, p1y);
    else shape.lineTo(p1x, p1y);

    shape.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
  }
  shape.closePath();
  return shape;
}

/**
 * Compute live 5-cell cut pattern in Three.js panel-local coordinates
 * (center at 0,0; x right -W/2..W/2, y up -H/2..H/2).
 */
export function computeLiveCells(panelW, panelH, S, timeSec, pointerNorm, isPortrait) {
  const drift = (amp, period, phase) => Math.sin((timeSec * Math.PI * 2) / period + phase) * amp;

  const pushPt = (x, y, lockX, lockY) => {
    if (!pointerNorm) return [x, y];
    const dx = x - pointerNorm.x;
    const dy = y - pointerNorm.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.6 && d > 1e-4) {
      const mag = Math.pow(1 - d / 0.6, 1.4) * 0.05;
      return [
        lockX ? x : Math.max(0.06, Math.min(0.94, x + (dx / d) * mag)),
        lockY ? y : Math.max(0.06, Math.min(0.94, y + (dy / d) * mag)),
      ];
    }
    return [x, y];
  };

  // Edge points (top: .22, .515, .84; bottom: .34, .865) + slow sine drift
  let [tABx] = pushPt(0.22 + drift(0.03, 13.7, 0.4), 0, false, true);
  let [tBCx] = pushPt(0.515 + drift(0.03, 16.3, 2.1), 0, false, true);
  let [tCEx] = pushPt(0.84 + drift(0.03, 11.9, 4.0), 0, false, true);
  let [bADx] = pushPt(0.34 + drift(0.03, 15.1, 1.3), 1, false, true);
  let [bDEx] = pushPt(0.865 + drift(0.03, 18.4, 3.2), 1, false, true);

  // Enforce strict ordering along top and bottom edges
  tABx = Math.min(tABx, tBCx - 0.12);
  tCEx = Math.max(tCEx, tBCx + 0.12);
  bDEx = Math.max(bDEx, bADx + 0.16);

  // Inner junctions: J0 (.385,.72), J1 (.48,.62), J2 (.716,.49)
  const j0 = pushPt(0.385 + drift(0.03, 14.2, 0.9), 0.72 + drift(0.05, 17.5, 2.4), false, false);
  const j1 = pushPt(0.48 + drift(0.03, 12.4, 3.7), 0.62 + drift(0.05, 15.8, 0.6), false, false);
  const j2 = pushPt(0.716 + drift(0.03, 19.2, 1.8), 0.49 + drift(0.05, 13.1, 4.5), false, false);

  const TL = [0, 0];
  const TR = [1, 0];
  const BL = [0, 1];
  const BR = [1, 1];
  const tAB = [tABx, 0];
  const tBC = [tBCx, 0];
  const tCE = [tCEx, 0];
  const bAD = [bADx, 1];
  const bDE = [bDEx, 1];

  const rawCells = [
    { id: 'A', pts: [TL, tAB, j0, bAD, BL] },
    { id: 'B', pts: [tAB, tBC, j1, j0] },
    { id: 'C', pts: [tBC, tCE, j2, j1] },
    { id: 'D', pts: [j0, j1, j2, bDE, bAD] },
    { id: 'E', pts: [tCE, TR, BR, bDE, j2] },
  ];

  const halfGap = 7 * S;

  return rawCells.map((cell) => {
    const worldPts = cell.pts.map(([nx, ny]) => {
      const px = isPortrait ? ny : nx;
      const py = isPortrait ? nx : ny;
      return [(px - 0.5) * panelW, (0.5 - py) * panelH];
    });
    const insetPts = insetPolygon(worldPts, halfGap);
    return {
      id: cell.id,
      pts: insetPts,
    };
  });
}
