import React from 'react';
import { Svg, Path, Circle, G, Text as SvgText } from 'react-native-svg';
import { PageProps } from '../types';
import { STROKE, STROKE_WIDTH, DEFAULT_FILL } from '../constants/palette';

function sectorPath(
  cx: number, cy: number,
  r1: number, r2: number,
  startDeg: number, endDeg: number
): string {
  const toRad = (d: number) => ((d - 90) * Math.PI) / 180;
  const x1 = cx + r1 * Math.cos(toRad(startDeg));
  const y1 = cy + r1 * Math.sin(toRad(startDeg));
  const x2 = cx + r1 * Math.cos(toRad(endDeg));
  const y2 = cy + r1 * Math.sin(toRad(endDeg));
  const x3 = cx + r2 * Math.cos(toRad(endDeg));
  const y3 = cy + r2 * Math.sin(toRad(endDeg));
  const x4 = cx + r2 * Math.cos(toRad(startDeg));
  const y4 = cy + r2 * Math.sin(toRad(startDeg));
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r1} ${r1} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${r2} ${r2} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

function sectorCenter(
  cx: number, cy: number,
  r1: number, r2: number,
  startDeg: number, endDeg: number
) {
  const midR = (r1 + r2) / 2;
  const midDeg = (startDeg + endDeg) / 2;
  const rad = ((midDeg - 90) * Math.PI) / 180;
  return { x: cx + midR * Math.cos(rad), y: cy + midR * Math.sin(rad) };
}

// 좌표 → 영역 판별 (SVG 좌표계 기준)
export function hitTestMandala(x: number, y: number): string | null {
  const cx = 150, cy = 150;
  const dx = x - cx, dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  // 0° = 위(12시), 시계 방향
  let angle = Math.atan2(dx, -dy) * 180 / Math.PI;
  if (angle < 0) angle += 360;

  if (dist < 16) return 'dot';
  if (dist < 38) return 'center';
  if (dist < 72) return `n${Math.floor(angle / 60)}`;
  if (dist < 108) {
    const a = (angle - 22.5 + 360) % 360;
    return `m${Math.floor(a / 45)}`;
  }
  if (dist < 135) return `o${Math.floor(angle / 45)}`;
  if (dist < 148) return 'bg';
  return null;
}

export default function MandalaPage({ colors, size, regionNumbers }: PageProps) {
  const cx = 150, cy = 150;
  const sw = STROKE_WIDTH;
  const s = STROKE;
  const gc = (id: string) => colors[id] || DEFAULT_FILL;

  const OUTER_N = 8;
  const MID_N = 8;
  const INNER_N = 6;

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
    <Svg width={size} height={size} viewBox="0 0 300 300">
      <Circle cx={cx} cy={cy} r={148} fill={gc('bg')} stroke={s} strokeWidth={sw} />
      {Array.from({ length: OUTER_N }).map((_, i) => {
        const id = `o${i}`;
        const step = 360 / OUTER_N;
        return <Path key={id} d={sectorPath(cx, cy, 108, 135, i * step, (i + 1) * step)}
          fill={gc(id)} stroke={s} strokeWidth={sw} />;
      })}
      {Array.from({ length: MID_N }).map((_, i) => {
        const id = `m${i}`;
        const step = 360 / MID_N;
        const offset = step / 2;
        return <Path key={id} d={sectorPath(cx, cy, 72, 108, i * step + offset, (i + 1) * step + offset)}
          fill={gc(id)} stroke={s} strokeWidth={sw} />;
      })}
      {Array.from({ length: INNER_N }).map((_, i) => {
        const id = `n${i}`;
        const step = 360 / INNER_N;
        return <Path key={id} d={sectorPath(cx, cy, 38, 72, i * step, (i + 1) * step)}
          fill={gc(id)} stroke={s} strokeWidth={sw} />;
      })}
      <Circle cx={cx} cy={cy} r={38} fill={gc('center')} stroke={s} strokeWidth={sw} />
      <Circle cx={cx} cy={cy} r={16} fill={gc('dot')} stroke={s} strokeWidth={sw} />

      {/* 번호 레이블 */}
      {lbl('bg', cx, 22, 12)}
      {Array.from({ length: OUTER_N }).map((_, i) => {
        const id = `o${i}`;
        const step = 360 / OUTER_N;
        const pos = sectorCenter(cx, cy, 108, 135, i * step, (i + 1) * step);
        return lbl(id, pos.x, pos.y, 9);
      })}
      {Array.from({ length: MID_N }).map((_, i) => {
        const id = `m${i}`;
        const step = 360 / MID_N;
        const offset = step / 2;
        const pos = sectorCenter(cx, cy, 72, 108, i * step + offset, (i + 1) * step + offset);
        return lbl(id, pos.x, pos.y, 9);
      })}
      {Array.from({ length: INNER_N }).map((_, i) => {
        const id = `n${i}`;
        const step = 360 / INNER_N;
        const pos = sectorCenter(cx, cy, 38, 72, i * step, (i + 1) * step);
        return lbl(id, pos.x, pos.y, 9);
      })}
      {lbl('center', cx, 174, 10)}
      {lbl('dot', cx, cy, 8)}
    </Svg>
  );
}
