import React from 'react';
import { Svg, Path, Ellipse, Circle, Rect, G, Text as SvgText } from 'react-native-svg';
import { PageProps } from '../types';
import { STROKE, STROKE_WIDTH, DEFAULT_FILL } from '../constants/palette';

function pip(px: number, py: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

// 좌표 → 영역 판별 (SVG 좌표계, viewBox 300×300 기준)
export function hitTestButterfly(x: number, y: number): string | null {
  const d = (ax: number, ay: number, bx: number, by: number) =>
    Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2);

  if (d(x, y, 150, 122) < 12) return 'head';
  if ((x - 150) ** 2 / 9 ** 2 + (y - 165) ** 2 / 38 ** 2 <= 1) return 'body';
  if (d(x, y, 205, 145) < 16) return 'spot_ur';
  if (d(x, y, 95, 145) < 16) return 'spot_ul';
  if (d(x, y, 192, 215) < 10) return 'spot_lr';
  if (d(x, y, 108, 215) < 10) return 'spot_ll';
  if (pip(x, y, [[152, 138], [244, 122], [232, 180], [156, 168]])) return 'ur';
  if (pip(x, y, [[148, 138], [56, 122], [68, 180], [144, 168]])) return 'ul';
  if (pip(x, y, [[156, 170], [218, 208], [200, 255], [160, 225]])) return 'lr';
  if (pip(x, y, [[144, 170], [82, 208], [100, 255], [140, 225]])) return 'll';
  if (x >= 0 && x <= 300 && y >= 0 && y <= 300) return 'bg';
  return null;
}

export default function ButterflyPage({ colors, size, regionNumbers }: PageProps) {
  const sw = STROKE_WIDTH;
  const s = STROKE;
  const gc = (id: string) => colors[id] || DEFAULT_FILL;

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
      <Rect x={0} y={0} width={300} height={300} fill={gc('bg')} stroke={s} strokeWidth={sw} />
      <Path d="M 152 138 C 175 115 222 102 244 122 C 262 140 256 172 232 180 C 210 188 178 178 156 168 Z"
        fill={gc('ur')} stroke={s} strokeWidth={sw} />
      <Path d="M 148 138 C 125 115 78 102 56 122 C 38 140 44 172 68 180 C 90 188 122 178 144 168 Z"
        fill={gc('ul')} stroke={s} strokeWidth={sw} />
      <Path d="M 156 170 C 178 178 208 185 218 208 C 228 230 218 252 200 255 C 182 258 166 242 160 225 C 155 210 154 190 156 170 Z"
        fill={gc('lr')} stroke={s} strokeWidth={sw} />
      <Path d="M 144 170 C 122 178 92 185 82 208 C 72 230 82 252 100 255 C 118 258 134 242 140 225 C 145 210 146 190 144 170 Z"
        fill={gc('ll')} stroke={s} strokeWidth={sw} />
      <Circle cx={205} cy={145} r={16} fill={gc('spot_ur')} stroke={s} strokeWidth={sw} />
      <Circle cx={95} cy={145} r={16} fill={gc('spot_ul')} stroke={s} strokeWidth={sw} />
      <Circle cx={192} cy={215} r={10} fill={gc('spot_lr')} stroke={s} strokeWidth={sw} />
      <Circle cx={108} cy={215} r={10} fill={gc('spot_ll')} stroke={s} strokeWidth={sw} />
      <Ellipse cx={150} cy={165} rx={9} ry={38} fill={gc('body')} stroke={s} strokeWidth={sw} />
      <Circle cx={150} cy={122} r={12} fill={gc('head')} stroke={s} strokeWidth={sw} />

      {/* 번호 레이블 */}
      {lbl('bg', 20, 20, 11)}
      {lbl('ur', 200, 142, 10)}
      {lbl('ul', 100, 142, 10)}
      {lbl('lr', 186, 218, 10)}
      {lbl('ll', 114, 218, 10)}
      {lbl('spot_ur', 205, 145, 9)}
      {lbl('spot_ul', 95, 145, 9)}
      {lbl('spot_lr', 192, 215, 8)}
      {lbl('spot_ll', 108, 215, 8)}
      {lbl('body', 150, 165, 7)}
      {lbl('head', 150, 122, 8)}
    </Svg>
  );
}
