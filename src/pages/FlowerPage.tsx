import React from 'react';
import { Svg, Circle, Rect, Ellipse, G, Text as SvgText } from 'react-native-svg';
import { PageProps } from '../types';
import { STROKE, STROKE_WIDTH, DEFAULT_FILL } from '../constants/palette';

function petal(cx: number, cy: number, dist: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { cx: cx + dist * Math.cos(rad), cy: cy + dist * Math.sin(rad) };
}

function cdist(x: number, y: number, cx: number, cy: number) {
  return Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
}

// 좌표 → 영역 판별 (SVG 좌표계, viewBox 300×320 기준)
export function hitTestFlower(x: number, y: number): string | null {
  const f1 = { cx: 150, cy: 175, dist: 27, pr: 15, n: 6 };
  const f2 = { cx: 78, cy: 215, dist: 19, pr: 11, n: 5 };
  const f3 = { cx: 225, cy: 198, dist: 22, pr: 13, n: 6 };

  if (cdist(x, y, f1.cx, f1.cy) < 14) return 'f1c';
  for (let i = 0; i < f1.n; i++) {
    const p = petal(f1.cx, f1.cy, f1.dist, i * 60);
    if (cdist(x, y, p.cx, p.cy) < f1.pr) return `f1p${i}`;
  }
  if (cdist(x, y, f2.cx, f2.cy) < 10) return 'f2c';
  for (let i = 0; i < f2.n; i++) {
    const p = petal(f2.cx, f2.cy, f2.dist, i * 72);
    if (cdist(x, y, p.cx, p.cy) < f2.pr) return `f2p${i}`;
  }
  if (cdist(x, y, f3.cx, f3.cy) < 12) return 'f3c';
  for (let i = 0; i < f3.n; i++) {
    const p = petal(f3.cx, f3.cy, f3.dist, i * 60);
    if (cdist(x, y, p.cx, p.cy) < f3.pr) return `f3p${i}`;
  }
  if (x >= 146 && x <= 154 && y >= 200 && y <= 258) return 'stem1';
  if (x >= 74 && x <= 81 && y >= 233 && y <= 258) return 'stem2';
  if (x >= 221 && x <= 228 && y >= 220 && y <= 258) return 'stem3';
  if (cdist(x, y, 255, 48) < 32) return 'sun';
  if ((x - 72) ** 2 / 42 ** 2 + (y - 60) ** 2 / 22 ** 2 <= 1) return 'cloud1';
  if ((x - 185) ** 2 / 36 ** 2 + (y - 82) ** 2 / 18 ** 2 <= 1) return 'cloud2';
  if (y >= 255) return 'ground';
  return 'sky';
}

export default function FlowerPage({ colors, size, regionNumbers }: PageProps) {
  const sw = STROKE_WIDTH;
  const s = STROKE;
  const gc = (id: string) => colors[id] || DEFAULT_FILL;

  const f1 = { cx: 150, cy: 175, dist: 27, pr: 15, n: 6 };
  const f2 = { cx: 78, cy: 215, dist: 19, pr: 11, n: 5 };
  const f3 = { cx: 225, cy: 198, dist: 22, pr: 13, n: 6 };

  const lbl = (id: string, x: number, y: number, fs = 10) => {
    if (!regionNumbers || colors[id]) return null;
    const n = regionNumbers[id];
    if (n === undefined) return null;
    const r = Math.max(fs * 0.9, 6);
    return (
      <G key={`lbl-${id}`}>
        <Circle cx={x} cy={y} r={r} fill="rgba(255,255,255,0.88)" />
        <SvgText x={x} y={y} textAnchor="middle" alignmentBaseline="central"
          fontSize={fs} fill="#333" fontWeight="bold">{n}</SvgText>
      </G>
    );
  };

  return (
    <Svg width={size} height={size * (320 / 300)} viewBox="0 0 300 320">
      <Rect x={0} y={0} width={300} height={255} fill={gc('sky')} stroke={s} strokeWidth={sw} />
      <Rect x={0} y={255} width={300} height={65} fill={gc('ground')} stroke={s} strokeWidth={sw} />
      <Circle cx={255} cy={48} r={32} fill={gc('sun')} stroke={s} strokeWidth={sw} />
      <Ellipse cx={72} cy={60} rx={42} ry={22} fill={gc('cloud1')} stroke={s} strokeWidth={sw} />
      <Ellipse cx={185} cy={82} rx={36} ry={18} fill={gc('cloud2')} stroke={s} strokeWidth={sw} />
      <Rect x={146} y={200} width={8} height={58} fill={gc('stem1')} stroke={s} strokeWidth={sw} />
      <Rect x={74} y={233} width={7} height={25} fill={gc('stem2')} stroke={s} strokeWidth={sw} />
      <Rect x={221} y={220} width={7} height={38} fill={gc('stem3')} stroke={s} strokeWidth={sw} />
      {Array.from({ length: f1.n }).map((_, i) => {
        const id = `f1p${i}`;
        const pos = petal(f1.cx, f1.cy, f1.dist, i * (360 / f1.n));
        return <Circle key={id} cx={pos.cx} cy={pos.cy} r={f1.pr} fill={gc(id)} stroke={s} strokeWidth={sw} />;
      })}
      <Circle cx={f1.cx} cy={f1.cy} r={14} fill={gc('f1c')} stroke={s} strokeWidth={sw} />
      {Array.from({ length: f2.n }).map((_, i) => {
        const id = `f2p${i}`;
        const pos = petal(f2.cx, f2.cy, f2.dist, i * (360 / f2.n));
        return <Circle key={id} cx={pos.cx} cy={pos.cy} r={f2.pr} fill={gc(id)} stroke={s} strokeWidth={sw} />;
      })}
      <Circle cx={f2.cx} cy={f2.cy} r={10} fill={gc('f2c')} stroke={s} strokeWidth={sw} />
      {Array.from({ length: f3.n }).map((_, i) => {
        const id = `f3p${i}`;
        const pos = petal(f3.cx, f3.cy, f3.dist, i * (360 / f3.n));
        return <Circle key={id} cx={pos.cx} cy={pos.cy} r={f3.pr} fill={gc(id)} stroke={s} strokeWidth={sw} />;
      })}
      <Circle cx={f3.cx} cy={f3.cy} r={12} fill={gc('f3c')} stroke={s} strokeWidth={sw} />

      {/* 번호 레이블 */}
      {lbl('sky', 150, 127, 12)}
      {lbl('ground', 150, 287, 12)}
      {lbl('sun', 255, 48, 11)}
      {lbl('cloud1', 72, 60, 10)}
      {lbl('cloud2', 185, 82, 10)}
      {lbl('stem1', 150, 229, 7)}
      {lbl('stem2', 77, 245, 7)}
      {lbl('stem3', 224, 239, 7)}
      {Array.from({ length: f1.n }).map((_, i) => {
        const id = `f1p${i}`;
        const pos = petal(f1.cx, f1.cy, f1.dist, i * (360 / f1.n));
        return lbl(id, pos.cx, pos.cy, 8);
      })}
      {lbl('f1c', f1.cx, f1.cy, 8)}
      {Array.from({ length: f2.n }).map((_, i) => {
        const id = `f2p${i}`;
        const pos = petal(f2.cx, f2.cy, f2.dist, i * (360 / f2.n));
        return lbl(id, pos.cx, pos.cy, 7);
      })}
      {lbl('f2c', f2.cx, f2.cy, 7)}
      {Array.from({ length: f3.n }).map((_, i) => {
        const id = `f3p${i}`;
        const pos = petal(f3.cx, f3.cy, f3.dist, i * (360 / f3.n));
        return lbl(id, pos.cx, pos.cy, 8);
      })}
      {lbl('f3c', f3.cx, f3.cy, 8)}
    </Svg>
  );
}
