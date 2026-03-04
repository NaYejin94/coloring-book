import { PageMeta } from '../types';

/* ── Point-in-polygon (ray casting) ── */
function pip(px: number, py: number, verts: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
    const [xi, yi] = verts[i], [xj, yj] = verts[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

/* ── 색상 팔레트 ── */
const MANDALA_COLORS   = { 1: '#d8b4fe', 2: '#9333ea', 3: '#ec4899', 4: '#fbbf24', 5: '#60a5fa' } as Record<number,string>;
const HEART_COLORS     = { 1: '#ef4444', 2: '#7f1d1d', 3: '#fca5a5' } as Record<number,string>;
const FLOWER_COLORS    = { 1: '#f472b6', 2: '#fb923c', 3: '#4ade80', 4: '#fde047', 5: '#f97316' } as Record<number,string>;
const STAR_COLORS      = { 1: '#fef08a', 2: '#fbbf24', 3: '#fde68a', 4: '#f59e0b' } as Record<number,string>;
const RAINBOW_COLORS   = { 1: '#ef4444', 2: '#f97316', 3: '#fbbf24', 4: '#4ade80', 5: '#60a5fa', 6: '#a78bfa' } as Record<number,string>;
const SUN_COLORS       = { 1: '#fef08a', 2: '#fb923c', 3: '#fbbf24' } as Record<number,string>;
const MOON_COLORS      = { 1: '#fef9c3', 2: '#fde68a', 3: '#fbbf24' } as Record<number,string>;
const BUTTERFLY_COLORS = { 1: '#60a5fa', 2: '#93c5fd', 3: '#f97316', 4: '#fed7aa', 5: '#1e3a5f' } as Record<number,string>;
const DIAMOND_COLORS   = { 1: '#a5f3fc', 2: '#0891b2', 3: '#e0f2fe', 4: '#0e7490', 5: '#f0f9ff' } as Record<number,string>;
const CAT_COLORS       = { 1: '#fb923c', 2: '#fed7aa', 3: '#1e1e1e', 4: '#f472b6' } as Record<number,string>;
const FISH_COLORS      = { 1: '#60a5fa', 2: '#93c5fd', 3: '#1e3a5f', 4: '#fbbf24' } as Record<number,string>;
const TREE_COLORS      = { 1: '#22c55e', 2: '#16a34a', 3: '#15803d', 4: '#92400e' } as Record<number,string>;
const CROWN_COLORS     = { 1: '#fbbf24', 2: '#f59e0b', 3: '#ef4444', 4: '#60a5fa' } as Record<number,string>;
const ROCKET_COLORS    = { 1: '#e2e8f0', 2: '#94a3b8', 3: '#ef4444', 4: '#fbbf24', 5: '#60a5fa' } as Record<number,string>;
const PENGUIN_COLORS   = { 1: '#1e293b', 2: '#f1f5f9', 3: '#fbbf24', 4: '#64748b' } as Record<number,string>;
const CAKE_COLORS      = { 1: '#fda4af', 2: '#f472b6', 3: '#fef08a', 4: '#fb923c', 5: '#fbbf24' } as Record<number,string>;
const ANCHOR_COLORS    = { 1: '#64748b', 2: '#334155', 3: '#94a3b8' } as Record<number,string>;
const MUSICNOTE_COLORS = { 1: '#1e1e1e', 2: '#6b7280', 3: '#a78bfa' } as Record<number,string>;

/* ── 복잡한 도안 색상 팔레트 (25x25) ── */
const CASTLE_COLORS    = { 1: '#94a3b8', 2: '#64748b', 3: '#475569', 4: '#fbbf24', 5: '#60a5fa', 6: '#ef4444' } as Record<number,string>;
const ROSE_COLORS      = { 1: '#e11d48', 2: '#f43f5e', 3: '#fb7185', 4: '#fda4af', 5: '#16a34a', 6: '#22c55e', 7: '#fbbf24' } as Record<number,string>;
const SNOWFLAKE_COLORS = { 1: '#e0f2fe', 2: '#bae6fd', 3: '#7dd3fc', 4: '#38bdf8', 5: '#0284c7', 6: '#f0f9ff' } as Record<number,string>;
const PEACOCK_COLORS   = { 1: '#0d9488', 2: '#14b8a6', 3: '#2dd4bf', 4: '#fbbf24', 5: '#3b82f6', 6: '#8b5cf6', 7: '#1e293b' } as Record<number,string>;
const SHIP_COLORS      = { 1: '#92400e', 2: '#b45309', 3: '#f5f5f4', 4: '#ef4444', 5: '#60a5fa', 6: '#fbbf24' } as Record<number,string>;
const DRAGON_COLORS    = { 1: '#16a34a', 2: '#22c55e', 3: '#4ade80', 4: '#ef4444', 5: '#fbbf24', 6: '#1e293b', 7: '#f97316' } as Record<number,string>;

/* ── 그리드 생성 함수 ── */

/** 만다라: 동심원 + 8섹터 */
function makeMandala(): number[][] {
  const size = 20, cx = 9.5, cy = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const dx = c - cx, dy = r - cy, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= 9.5) return 0;
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
      const e = Math.floor(angle / 45) % 2 === 0;
      if (dist < 1.5) return 4;
      if (dist < 3.5) return e ? 2 : 3;
      if (dist < 5.5) return e ? 5 : 1;
      if (dist < 7.5) return e ? 3 : 2;
      return e ? 1 : 5;
    })
  );
}

/** 하트: 수학적 하트 곡선 */
function makeHeart(): number[][] {
  const size = 20;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = (c - 9.5) / 8, y = -((r - 7) / 6.5);
      if (Math.pow(x * x + y * y - 1, 3) - x * x * Math.pow(y, 3) > 0) return 0;
      return r <= 5 ? 3 : r >= 13 ? 2 : 1;
    })
  );
}

/** 꽃: 6장 꽃잎 */
function makeFlower(): number[][] {
  const size = 20, cx = 9.5, cy = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const dx = c - cx, dy = r - cy, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= 9.5) return 0;
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
      const bulge = Math.sin((angle % 60) / 60 * Math.PI);
      if (dist < 2.5) return 5;
      if (dist < 3) return 4;
      if (dist < 3 + bulge * 5.5) return Math.floor(angle / 60) % 2 === 0 ? 1 : 2;
      return 3;
    })
  );
}

/** 별: 5각 별 (point-in-polygon) */
function makeStar(): number[][] {
  const size = 20, cx = 9.5, cy = 10.5, outerR = 9, innerR = 3.8;
  const verts: [number, number][] = Array.from({ length: 10 }, (_, i) => {
    const a = (i * 36 - 90) * Math.PI / 180;
    const r = i % 2 === 0 ? outerR : innerR;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      if (!pip(c + 0.5, r + 0.5, verts)) return 0;
      const dx = c + 0.5 - cx, dy = r + 0.5 - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360 + 90) % 360;
      if (dist < innerR) return 4;
      return Math.floor(angle / 36) % 2 === 0 ? (dist > outerR * 0.7 ? 1 : 2) : 3;
    })
  );
}

/** 무지개: 반원 동심호 */
function makeRainbow(): number[][] {
  const size = 20, cx = 9.5, cy = 19;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const dx = c - cx, dy = r - cy, dist = Math.sqrt(dx * dx + dy * dy);
      if (dy > -1 || dist < 3.5 || dist > 19) return 0;
      if (dist < 6.5)  return 6;
      if (dist < 9)    return 5;
      if (dist < 11.5) return 4;
      if (dist < 14)   return 3;
      if (dist < 16.5) return 2;
      return 1;
    })
  );
}

/** 태양: 원 + 12 광선 */
function makeSun(): number[][] {
  const size = 20, cx = 9.5, cy = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const dx = c - cx, dy = r - cy, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 9.5) return 0;
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
      const bulge = Math.sin((angle % 30) / 30 * Math.PI);
      if (dist < 4) return 1;
      if (dist < 5) return 2;
      if (dist < 5 + bulge * 4.2) return 3;
      return 0;
    })
  );
}

/** 달: 초승달 (원 빼기 원) */
function makeMoon(): number[][] {
  const size = 20;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const d1 = Math.sqrt((c - 9) ** 2 + (r - 10) ** 2);
      const d2 = Math.sqrt((c - 13) ** 2 + (r - 8) ** 2);
      if (d1 > 8.5 || d2 < 6.5) return 0;
      return d1 < 3 ? 3 : d1 < 6 ? 1 : 2;
    })
  );
}

/** 나비: 좌우 대칭 날개 */
function makeButterfly(): number[][] {
  const size = 20, cx = 9.5, cy = 10;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const dx = Math.abs(c + 0.5 - cx), dy = c + 0.5 - cx < 0 ? -(r + 0.5 - cy) : r + 0.5 - cy;
      const ady = r + 0.5 - cy;
      const adx = Math.abs(c + 0.5 - cx);
      // 몸통
      if (adx < 1.2 && Math.abs(ady) < 8) return 5;
      // 위 날개
      if (ady < 0) {
        const wx = adx / 8, wy = (-ady) / 8;
        if (wx * wx * 0.8 + wy * wy * 1.2 < 1)
          return (wx > 0.55 || wy > 0.65) ? 2 : 1;
      } else {
        // 아래 날개
        const wx = adx / 7, wy = ady / 5;
        if (wx * wx + wy * wy < 1)
          return (wx > 0.55 || wy > 0.65) ? 4 : 3;
      }
      return 0;
    })
  );
}

/** 다이아몬드: 마름모 + 4색 면 */
function makeDiamond(): number[][] {
  const size = 20, cx = 9.5, cy = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const dx = c + 0.5 - cx, dy = r + 0.5 - cy;
      if (Math.abs(dx) / 9.5 + Math.abs(dy) / 9.5 > 1) return 0;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 2) return 5;
      if (dy < 0 && dx > 0) return 1;
      if (dy < 0 && dx <= 0) return 3;
      if (dy >= 0 && dx > 0) return 2;
      return 4;
    })
  );
}

/** 고양이: 원형 얼굴 + 삼각 귀 + 눈 + 코 */
function makeCat(): number[][] {
  const size = 20, cx = 9.5, cy = 11;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const dx = c + 0.5 - cx, dy = r + 0.5 - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      // 귀 (삼각형)
      if (r < 7) {
        if (pip(c + 0.5, r + 0.5, [[3, 7], [5.5, 1], [8, 7]])) return 1;
        if (pip(c + 0.5, r + 0.5, [[12, 7], [14.5, 1], [17, 7]])) return 1;
        if (pip(c + 0.5, r + 0.5, [[4, 7], [5.5, 2.5], [7, 7]])) return 4;
        if (pip(c + 0.5, r + 0.5, [[13, 7], [14.5, 2.5], [16, 7]])) return 4;
      }
      // 얼굴 원
      if (dist > 8) return 0;
      // 눈
      const leyD = Math.sqrt((c + 0.5 - 6.5) ** 2 + (r + 0.5 - 10) ** 2);
      const reyD = Math.sqrt((c + 0.5 - 12.5) ** 2 + (r + 0.5 - 10) ** 2);
      if (leyD < 1.3 || reyD < 1.3) return 3;
      // 코
      if (pip(c + 0.5, r + 0.5, [[9, 12.5], [10, 12.5], [9.5, 13.5]])) return 4;
      // 입
      if (r === 14 && c >= 8 && c <= 11) return 4;
      // 얼굴 색
      return dist < 5 ? 2 : 1;
    })
  );
}

/** 물고기: 타원 몸 + 삼각 꼬리 + 줄무늬 */
function makeFish(): number[][] {
  const size = 20, cx = 8, cy = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const dx = c + 0.5 - cx, dy = r + 0.5 - cy;
      // 꼬리
      if (pip(c + 0.5, r + 0.5, [[14, 5], [19, 9.5], [14, 14]])) return 2;
      // 몸체 (타원)
      if ((dx * dx) / 64 + (dy * dy) / 25 > 1) return 0;
      // 눈
      const eyeD = Math.sqrt((c + 0.5 - 4) ** 2 + (r + 0.5 - 8.5) ** 2);
      if (eyeD < 1.2) return 3;
      // 줄무늬 패턴
      return Math.floor(r / 3) % 2 === 0 ? 1 : 4;
    })
  );
}

/** 나무: 3단 삼각형 + 줄기 */
function makeTree(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5;
      // 줄기
      if (r >= 16 && r <= 19 && x >= 8 && x <= 12) return 4;
      // 1단 (위)
      if (r >= 1 && r <= 7) {
        const w = (r - 1) * 1.1 + 1.5;
        if (x >= cx - w && x <= cx + w) return 3;
      }
      // 2단 (중간)
      if (r >= 5 && r <= 12) {
        const w = (r - 5) * 1.1 + 2.5;
        if (x >= cx - w && x <= cx + w) return 2;
      }
      // 3단 (아래)
      if (r >= 10 && r <= 16) {
        const w = (r - 10) * 1.1 + 3.5;
        if (x >= cx - w && x <= cx + w) return 1;
      }
      return 0;
    })
  );
}

/** 왕관: 5개 봉우리 + 베이스 */
function makeCrown(): number[][] {
  const size = 20;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (x < 1.5 || x > 18.5) return 0;
      // 베이스 밴드
      if (r >= 13 && r <= 16 && x >= 2 && x <= 18) {
        // 보석
        const gems: [number, number][] = [[6, 14.5], [10, 14.5], [14, 14.5]];
        for (const [gx, gy] of gems) {
          if (Math.sqrt((x - gx) ** 2 + (y - gy) ** 2) < 1.3) return 3;
        }
        return 2;
      }
      // 봉우리 영역
      if (r >= 3 && r < 13 && x >= 2 && x <= 18) {
        // 5개 삼각형 봉우리
        const peakX = [3.5, 7, 10, 13, 16.5];
        for (const px of peakX) {
          const halfW = (r - 3) * 0.55 + 0.5;
          if (x >= px - halfW && x <= px + halfW && r >= 3) {
            // 봉우리 꼭대기 보석
            if (r <= 5 && Math.abs(x - px) < 1) return 4;
            return 1;
          }
        }
        // 봉우리 사이 채우기 (하단)
        if (r >= 8 && x >= 2 && x <= 18) return 1;
      }
      return 0;
    })
  );
}

/** 로켓: 세로 타원 + 뾰족 코 + 날개 + 불꽃 */
function makeRocket(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 불꽃
      if (r >= 16 && r <= 19) {
        if (pip(x, y, [[7.5, 16], [9.5, 20], [11.5, 16]])) return 4;
        if (pip(x, y, [[8.5, 16], [9.5, 19], [10.5, 16]])) return 3;
      }
      // 좌 날개
      if (pip(x, y, [[7.5, 11], [3, 16], [7.5, 16]])) return 3;
      // 우 날개
      if (pip(x, y, [[11.5, 11], [16, 16], [11.5, 16]])) return 3;
      // 코 (삼각)
      if (pip(x, y, [[7.5, 4], [9.5, 0.5], [11.5, 4]])) return 2;
      // 몸체 (사각 라운드)
      if (x >= 7 && x <= 12 && r >= 3 && r <= 16) {
        // 창문
        const winD = Math.sqrt((x - cx) ** 2 + (y - 7) ** 2);
        if (winD < 1.8) return 5;
        return 1;
      }
      return 0;
    })
  );
}

/** 펭귄: 외곽 타원 + 배 + 눈 + 부리 + 발 */
function makePenguin(): number[][] {
  const size = 20, cx = 9.5, cy = 10;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const dx = x - cx, dy = y - cy;
      // 발
      if (r >= 18 && r <= 19) {
        if ((x >= 6 && x <= 9) || (x >= 11 && x <= 14)) return 3;
      }
      // 외곽 (타원)
      if ((dx * dx) / 56 + (dy * dy) / 81 > 1) return 0;
      // 눈
      const leyD = Math.sqrt((x - 7.5) ** 2 + (y - 7) ** 2);
      const reyD = Math.sqrt((x - 11.5) ** 2 + (y - 7) ** 2);
      if (leyD < 1 || reyD < 1) return 4;
      // 부리
      if (pip(x, y, [[8.5, 9], [10.5, 9], [9.5, 11]])) return 3;
      // 배 (내부 타원)
      const bdx = x - cx, bdy = y - (cy + 2);
      if ((bdx * bdx) / 20 + (bdy * bdy) / 40 < 1) return 2;
      // 몸
      return 1;
    })
  );
}

/** 케이크: 2단 + 프로스팅 + 촛불 */
function makeCake(): number[][] {
  const size = 20;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 촛불 불꽃
      if (Math.sqrt((x - 9.5) ** 2 + (y - 3) ** 2) < 1.2) return 4;
      // 촛불 몸체
      if (x >= 9 && x <= 10 && r >= 4 && r <= 7) return 5;
      // 상단 (1층)
      if (r >= 7 && r <= 12 && x >= 4 && x <= 16) {
        // 프로스팅 (웨이브)
        if (r >= 7 && r <= 8) {
          const wave = Math.sin(x * 1.2) * 0.5;
          if (y - 7 < 1.5 + wave) return 2;
        }
        return 1;
      }
      // 하단 (2층)
      if (r >= 12 && r <= 18 && x >= 2 && x <= 18) {
        // 프로스팅 (웨이브)
        if (r >= 12 && r <= 13) {
          const wave = Math.sin(x * 1.2) * 0.5;
          if (y - 12 < 1.5 + wave) return 2;
        }
        return 3;
      }
      // 받침
      if (r === 19 && x >= 1 && x <= 19) return 5;
      return 0;
    })
  );
}

/** 닻: 세로 축 + 상단 링 + 하단 곡선 */
function makeAnchor(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 상단 링
      const ringD = Math.sqrt((x - cx) ** 2 + (y - 3) ** 2);
      if (ringD < 2.8 && ringD > 1.5) return 1;
      // 수평 바
      if (r >= 6 && r <= 7 && x >= 5 && x <= 15) return 2;
      // 세로 축
      if (x >= 9 && x <= 10.5 && r >= 3 && r <= 16) return 1;
      // 하단 곡선 팔 (좌)
      const lArmD = Math.sqrt((x - 4) ** 2 + (y - 14) ** 2);
      if (lArmD > 4 && lArmD < 5.5 && y > 14 && x < cx) return 3;
      // 하단 곡선 팔 (우)
      const rArmD = Math.sqrt((x - 15) ** 2 + (y - 14) ** 2);
      if (rArmD > 4 && rArmD < 5.5 && y > 14 && x > cx) return 3;
      // 끝점 장식
      if (Math.sqrt((x - 2) ** 2 + (y - 17) ** 2) < 1.5) return 2;
      if (Math.sqrt((x - 17) ** 2 + (y - 17) ** 2) < 1.5) return 2;
      return 0;
    })
  );
}

/** 음표: 타원 머리 + 줄기 + 깃발 */
function makeMusicNote(): number[][] {
  const size = 20;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 음표 머리1 (왼쪽 타원)
      const h1dx = (x - 6) / 2.5, h1dy = (y - 15) / 1.8;
      if (h1dx * h1dx + h1dy * h1dy < 1) return 1;
      // 음표 머리2 (오른쪽 타원)
      const h2dx = (x - 13) / 2.5, h2dy = (y - 13) / 1.8;
      if (h2dx * h2dx + h2dy * h2dy < 1) return 1;
      // 줄기1 (왼쪽)
      if (x >= 8 && x <= 9 && r >= 3 && r <= 15) return 2;
      // 줄기2 (오른쪽)
      if (x >= 15 && x <= 16 && r >= 1 && r <= 13) return 2;
      // 깃발 (연결 보)
      if (r >= 2 && r <= 4 && x >= 9 && x <= 15) return 3;
      if (r >= 5 && r <= 7 && x >= 9 && x <= 15) return 3;
      return 0;
    })
  );
}

/* ── 복잡한 도안 (25x25) ── */

/** 성: 탑 2개 + 본관 + 문 + 깃발 + 벽돌 패턴 */
function makeCastle(): number[][] {
  const S = 25;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;

      // 깃발 (좌탑)
      if (r >= 0 && r <= 2 && c >= 4 && c <= 7) return 6;
      // 깃발 봉 (좌탑)
      if (c === 4 && r >= 2 && r <= 5) return 3;
      // 깃발 (우탑)
      if (r >= 0 && r <= 2 && c >= 17 && c <= 20) return 6;
      // 깃발 봉 (우탑)
      if (c === 20 && r >= 2 && r <= 5) return 3;

      // 좌탑 꼭대기 크레넬레이션
      if (r >= 3 && r <= 4 && c >= 2 && c <= 8) {
        if (r === 3 && (c % 2 === 0)) return 0;
        return 2;
      }
      // 좌탑 몸체
      if (r >= 5 && r <= 22 && c >= 3 && c <= 7) {
        // 창문
        if (r >= 8 && r <= 11 && c >= 4 && c <= 6) {
          if (r === 8 && (c === 4 || c === 6)) return 1;
          return 5;
        }
        if (r >= 15 && r <= 18 && c >= 4 && c <= 6) return 5;
        return (r + c) % 5 === 0 ? 2 : 1;
      }

      // 우탑 꼭대기 크레넬레이션
      if (r >= 3 && r <= 4 && c >= 16 && c <= 22) {
        if (r === 3 && (c % 2 === 0)) return 0;
        return 2;
      }
      // 우탑 몸체
      if (r >= 5 && r <= 22 && c >= 17 && c <= 21) {
        if (r >= 8 && r <= 11 && c >= 18 && c <= 20) {
          if (r === 8 && (c === 18 || c === 20)) return 1;
          return 5;
        }
        if (r >= 15 && r <= 18 && c >= 18 && c <= 20) return 5;
        return (r + c) % 5 === 0 ? 2 : 1;
      }

      // 본관 크레넬레이션
      if (r >= 6 && r <= 7 && c >= 8 && c <= 16) {
        if (r === 6 && (c % 2 === 0)) return 0;
        return 2;
      }
      // 본관 몸체
      if (r >= 8 && r <= 22 && c >= 8 && c <= 16) {
        // 큰 원형 창
        const wd = Math.sqrt((x - 12.5) ** 2 + (y - 12) ** 2);
        if (wd < 2.5) return wd < 1.5 ? 4 : 5;
        // 문
        if (r >= 17 && r <= 24) {
          const dd = Math.sqrt((x - 12.5) ** 2 + ((y - 17) / 1.5) ** 2);
          if (dd < 2.5) return r >= 22 ? 3 : 4;
        }
        return (r + c) % 5 === 0 ? 2 : 1;
      }

      // 지면
      if (r >= 23) return 3;
      return 0;
    })
  );
}

/** 장미: 나선형 꽃잎 + 줄기 + 잎 */
function makeRose(): number[][] {
  const S = 25, cx = 12.5, cy = 10;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;

      // 줄기
      if (y > 16 && Math.abs(x - 12.5 - Math.sin((y - 16) * 0.3) * 1.5) < 1) return 5;

      // 가시
      if (y > 17 && y < 22) {
        if (Math.abs(x - (12.5 + Math.sin((y - 16) * 0.3) * 1.5 + 1.5)) < 0.8 && Math.floor(y) % 3 === 0) return 5;
      }

      // 왼쪽 잎
      if (y >= 18 && y <= 22) {
        const lx = x - 8, ly = y - 20;
        const la = Math.atan2(ly, lx);
        const lr = Math.sqrt(lx * lx + ly * ly);
        if (lr < 3.5 * Math.max(0, Math.cos(la * 1.5))) {
          return lr < 2 ? 6 : 5;
        }
      }

      // 오른쪽 잎
      if (y >= 15 && y <= 19) {
        const rx = x - 16, ry = y - 17;
        const ra = Math.atan2(ry, rx);
        const rr = Math.sqrt(rx * rx + ry * ry);
        if (rr < 3 * Math.max(0, Math.cos(ra * 1.5 - Math.PI))) {
          return rr < 1.5 ? 6 : 5;
        }
      }

      // 꽃 바깥 나올 수 없는 영역
      if (dist > 9) return 0;

      // 꽃잎 — 나선형 레이어
      const spiral = (angle + dist * 30) % 360;
      if (dist > 7.5) {
        // 외곽 꽃잎
        const petal = Math.sin(spiral * Math.PI / 60);
        if (petal > 0.2) return 4;
        return 3;
      }
      if (dist > 5.5) {
        const petal = Math.sin((spiral + 40) * Math.PI / 72);
        if (petal > 0.3) return 3;
        return 2;
      }
      if (dist > 3) {
        const petal = Math.sin((spiral + 80) * Math.PI / 90);
        if (petal > 0.2) return 2;
        return 1;
      }
      if (dist > 1.2) return 1;

      // 중심
      return 7;
    })
  );
}

/** 눈꽃: 6방향 대칭 결정 */
function makeSnowflake(): number[][] {
  const S = 25, cx = 12.5, cy = 12.5;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 12) return 0;

      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
      // 6방향 대칭으로 접기
      const sector = angle % 60;
      const foldedAngle = sector > 30 ? 60 - sector : sector;
      const foldedRad = foldedAngle * Math.PI / 180;

      // 좌표를 대칭축 기준으로 변환
      const ax = dist * Math.cos(foldedRad);
      const ay = dist * Math.sin(foldedRad);

      // 중심 원
      if (dist < 2) return 5;

      // 주 가지 (6방향)
      if (Math.abs(ay) < 1.2 && ax > 0) {
        if (ax < 4) return 4;
        if (ax < 7) return 3;
        if (ax < 10) return 2;
        return 1;
      }

      // 가지 마름모 장식 (중간)
      if (ax > 4 && ax < 6.5) {
        if (Math.abs(ay) < (ax - 4) * 1.2 && Math.abs(ay) < (6.5 - ax) * 1.2) return 3;
      }

      // 가지 마름모 장식 (바깥)
      if (ax > 7.5 && ax < 10.5) {
        if (Math.abs(ay) < (ax - 7.5) * 1.0 && Math.abs(ay) < (10.5 - ax) * 1.0) return 2;
      }

      // 사선 가지 (30도)
      const diagDist = Math.abs(ay - ax * Math.tan(30 * Math.PI / 180));
      if (diagDist < 0.8 && ax > 3 && ax < 8 && ay > 0) {
        return 6;
      }

      // 끝점 장식
      if (dist > 10 && dist < 12 && Math.abs(ay) < 1.8) return 1;

      return 0;
    })
  );
}

/** 공작새: 부채 꼬리 + 몸체 + 눈 모양 깃털 */
function makePeacock(): number[][] {
  const S = 25, cx = 12.5, cy = 20;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;

      // 몸체 (하단 타원)
      if (y >= 18) {
        const bdx = x - cx, bdy = y - 21;
        if ((bdx * bdx) / 9 + (bdy * bdy) / 12 < 1) {
          // 부리
          if (y <= 19 && Math.abs(x - cx) < 1) return 4;
          return 7;
        }
      }

      // 머리
      const headD = Math.sqrt((x - cx) ** 2 + (y - 17.5) ** 2);
      if (headD < 2) {
        // 눈
        if (Math.sqrt((x - 11.5) ** 2 + (y - 17) ** 2) < 0.6) return 7;
        if (Math.sqrt((x - 13.5) ** 2 + (y - 17) ** 2) < 0.6) return 7;
        // 관 깃털
        if (y < 16.5 && Math.abs(x - cx) < 0.5) return 4;
        if (y < 16 && Math.abs(x - 11) < 0.5) return 4;
        if (y < 16 && Math.abs(x - 14) < 0.5) return 4;
        return 1;
      }

      // 꼬리 부채 (위쪽 반원)
      if (dy < -2 && dist < 19 && dist > 3) {
        // 부채 범위 (위쪽 180도)
        if (angle >= 200 && angle <= 340) {
          const normalizedAngle = (angle - 200) / 140;
          const ringBand = Math.floor(dist / 3.5);

          // 눈 모양 장식 (깃털 눈)
          const eyeAngles = [215, 235, 255, 270, 285, 305, 325];
          for (const ea of eyeAngles) {
            const eRad = ea * Math.PI / 180;
            const eyeDist = 10 + ringBand * 2;
            const ex = cx + eyeDist * Math.cos(eRad);
            const ey = cy + eyeDist * Math.sin(eRad);
            const ed = Math.sqrt((x - ex) ** 2 + (y - ey) ** 2);
            if (ed < 2.2) {
              if (ed < 0.8) return 4;
              if (ed < 1.5) return 5;
              return 6;
            }
          }

          // 깃털 줄기
          if (dist > 4) {
            if (ringBand <= 1) return 2;
            if (ringBand <= 2) return 3;
            if (ringBand <= 3) return 1;
            return 2;
          }
        }
      }

      // 발
      if (y >= 23 && y <= 24.5) {
        if ((x >= 10 && x <= 11.5) || (x >= 13.5 && x <= 15)) return 4;
      }

      return 0;
    })
  );
}

/** 범선: 선체 + 돛 2개 + 깃발 + 물결 */
function makeShip(): number[][] {
  const S = 25;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;

      // 물결 (하단)
      if (r >= 21) {
        const wave = Math.sin(x * 0.8) * 1;
        if (y - 21 > wave + 0.5) return 5;
        if (y - 21 > wave - 0.5 && r >= 22) return 5;
        return 0;
      }

      // 선체 (사다리꼴)
      if (r >= 16 && r <= 20) {
        const topW = 9, botW = 7;
        const t = (r - 16) / 4;
        const w = topW + (botW - topW) * t;
        const left = 12.5 - w, right = 12.5 + w;
        if (x >= left && x <= right) {
          // 선체 장식 줄
          if (r === 17) return 6;
          if (r === 19) return 6;
          return (r + c) % 4 === 0 ? 2 : 1;
        }
      }

      // 돛대
      if (c === 12 && r >= 2 && r <= 16) return 2;

      // 깃발
      if (r >= 1 && r <= 3 && c >= 13 && c <= 16) return 4;

      // 왼쪽 삼각 돛
      if (r >= 3 && r <= 15) {
        if (pip(x, y, [[12.5, 3], [12.5, 15], [3, 15]])) {
          // 줄무늬
          if (r % 4 < 2) return 3;
          return 4;
        }
      }

      // 오른쪽 큰 돛 (사다리꼴)
      if (r >= 4 && r <= 15) {
        if (pip(x, y, [[13, 4], [22, 6], [22, 15], [13, 15]])) {
          // 줄무늬
          if (r % 4 < 2) return 3;
          return 4;
        }
      }

      // 밧줄
      if (r >= 3 && r <= 15) {
        // 좌 밧줄
        const lRopeX = 12.5 - (r - 3) * 0.6;
        if (Math.abs(x - lRopeX) < 0.4) return 2;
        // 우 밧줄
        const rRopeX = 12.5 + (r - 3) * 0.7;
        if (Math.abs(x - rRopeX) < 0.4 && rRopeX < 23) return 2;
      }

      return 0;
    })
  );
}

/** 용: 몸체 + 날개 + 불꽃 + 비늘 */
function makeDragon(): number[][] {
  const S = 25;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;

      // 불꽃
      if (r <= 8 && c <= 7) {
        if (pip(x, y, [[1, 9], [0, 6], [3, 4], [1, 2], [4, 3], [6, 1], [7, 4], [8, 9]])) {
          const fd = Math.sqrt((x - 4) ** 2 + (y - 5) ** 2);
          if (fd < 1.5) return 5;
          if (fd < 3) return 7;
          return 4;
        }
      }

      // 머리
      const headD = Math.sqrt((x - 9) ** 2 + (y - 9) ** 2);
      if (headD < 3.5) {
        // 눈
        if (Math.sqrt((x - 8) ** 2 + (y - 8) ** 2) < 0.9) return 5;
        // 뿔
        if (pip(x, y, [[10, 6], [11.5, 4], [12, 6.5]])) return 6;
        if (pip(x, y, [[8, 6.2], [9, 3.5], [10, 6]])) return 6;
        // 콧구멍
        if (Math.sqrt((x - 7) ** 2 + (y - 9.5) ** 2) < 0.5) return 6;
        // 입 라인
        if (r >= 10 && r <= 11 && c >= 6 && c <= 9) return 6;
        return headD < 2 ? 2 : 1;
      }

      // 목
      if (r >= 10 && r <= 14 && c >= 10 && c <= 14) {
        const nd = Math.abs(x - 12 - (y - 12) * 0.3);
        if (nd < 2.5) return (r + c) % 3 === 0 ? 2 : 1;
      }

      // 몸체 (중앙~우측)
      if (r >= 13 && r <= 19) {
        const bdx = (x - 17) / 6, bdy = (y - 16) / 4;
        if (bdx * bdx + bdy * bdy < 1) {
          // 배 (밝은색)
          if (bdy > 0.3) return 3;
          // 비늘 패턴
          return (r + c) % 3 === 0 ? 2 : 1;
        }
      }

      // 왼쪽 날개
      if (r >= 4 && r <= 14 && c >= 12 && c <= 24) {
        if (pip(x, y, [[13, 13], [15, 5], [20, 3], [24, 5], [22, 13]])) {
          // 날개 뼈
          const wb1 = Math.abs((y - 13) - (x - 13) * (-8 / 7));
          const wb2 = Math.abs((y - 13) - (x - 22) * (-8 / 9));
          if (wb1 < 0.6 || wb2 < 0.6) return 6;
          // 날개 막
          if (y < 8) return 3;
          return 2;
        }
      }

      // 꼬리
      if (r >= 17 && r <= 23) {
        const tailX = 20 + (y - 17) * 0.5 + Math.sin((y - 17) * 0.8) * 2;
        if (Math.abs(x - tailX) < 1.8 - (y - 17) * 0.15) {
          // 꼬리 끝 화살촉
          if (y > 21) return 6;
          return (r + c) % 3 === 0 ? 2 : 1;
        }
      }

      // 앞발
      if (r >= 19 && r <= 23 && c >= 13 && c <= 16) {
        if (Math.abs(x - 14.5) < 1.2) {
          if (r >= 22) return 6; // 발톱
          return 1;
        }
      }
      // 뒷발
      if (r >= 19 && r <= 23 && c >= 18 && c <= 21) {
        if (Math.abs(x - 19.5) < 1.2) {
          if (r >= 22) return 6;
          return 1;
        }
      }

      return 0;
    })
  );
}

/* ── 추가 도안 색상 팔레트 (20x20) ── */
const DOG_COLORS       = { 1: '#d4a574', 2: '#c4956a', 3: '#8b6347', 4: '#1e1e1e', 5: '#fda4af' } as Record<number,string>;
const RABBIT_COLORS    = { 1: '#f1f5f9', 2: '#e2e8f0', 3: '#fda4af', 4: '#1e1e1e' } as Record<number,string>;
const BEAR_COLORS      = { 1: '#d4a574', 2: '#b45309', 3: '#fef3c7', 4: '#1e1e1e', 5: '#f1f5f9' } as Record<number,string>;
const BIRD_COLORS      = { 1: '#60a5fa', 2: '#3b82f6', 3: '#fbbf24', 4: '#1e1e1e', 5: '#f1f5f9' } as Record<number,string>;
const TULIP_COLORS     = { 1: '#f472b6', 2: '#ec4899', 3: '#22c55e', 4: '#16a34a' } as Record<number,string>;
const CACTUS_COLORS    = { 1: '#22c55e', 2: '#16a34a', 3: '#f472b6', 4: '#d4a574' } as Record<number,string>;
const HOUSE_COLORS     = { 1: '#ef4444', 2: '#dc2626', 3: '#f5f5f4', 4: '#d4a574', 5: '#60a5fa', 6: '#fbbf24' } as Record<number,string>;
const UMBRELLA_COLORS  = { 1: '#f472b6', 2: '#60a5fa', 3: '#fbbf24', 4: '#4ade80', 5: '#a78bfa', 6: '#64748b' } as Record<number,string>;
const BALLOON_COLORS   = { 1: '#f472b6', 2: '#fb923c', 3: '#fbbf24', 4: '#4ade80', 5: '#60a5fa', 6: '#d4a574' } as Record<number,string>;
const ICECREAM_COLORS  = { 1: '#fda4af', 2: '#f472b6', 3: '#d4a574', 4: '#fbbf24', 5: '#93c5fd' } as Record<number,string>;
const WATERMELON_COLORS = { 1: '#4ade80', 2: '#22c55e', 3: '#f87171', 4: '#1e1e1e' } as Record<number,string>;
const CHERRY_COLORS    = { 1: '#dc2626', 2: '#991b1b', 3: '#22c55e', 4: '#16a34a' } as Record<number,string>;
const STRAWBERRY_COLORS = { 1: '#ef4444', 2: '#dc2626', 3: '#22c55e', 4: '#fbbf24', 5: '#f1f5f9' } as Record<number,string>;
const LIGHTBULB_COLORS = { 1: '#fef08a', 2: '#fbbf24', 3: '#94a3b8', 4: '#64748b', 5: '#fde68a' } as Record<number,string>;
const CAR_COLORS       = { 1: '#ef4444', 2: '#dc2626', 3: '#93c5fd', 4: '#1e1e1e', 5: '#475569', 6: '#fbbf24' } as Record<number,string>;
const DRAGONFLY_COLORS = { 1: '#22d3ee', 2: '#67e8f9', 3: '#0891b2', 4: '#1e1e1e' } as Record<number,string>;
const MUSHROOM_COLORS  = { 1: '#ef4444', 2: '#f1f5f9', 3: '#d4a574', 4: '#22c55e' } as Record<number,string>;
const CLOVER_COLORS    = { 1: '#4ade80', 2: '#22c55e', 3: '#16a34a', 4: '#fbbf24' } as Record<number,string>;

/* ── 추가 도안 색상 팔레트 (25x25) ── */
const WHALE_COLORS     = { 1: '#1e1e1e', 2: '#3b82f6', 3: '#f1f5f9', 4: '#60a5fa', 5: '#e0f2fe' } as Record<number,string>;
const FOX_COLORS       = { 1: '#f97316', 2: '#ea580c', 3: '#f1f5f9', 4: '#1e1e1e', 5: '#fbbf24' } as Record<number,string>;
const OWL_COLORS       = { 1: '#92400e', 2: '#b45309', 3: '#fef3c7', 4: '#fbbf24', 5: '#1e1e1e', 6: '#22c55e' } as Record<number,string>;
const UNICORN_COLORS   = { 1: '#f1f5f9', 2: '#e2e8f0', 3: '#fda4af', 4: '#fbbf24', 5: '#c4b5fd', 6: '#6ee7b7', 7: '#93c5fd' } as Record<number,string>;
const GOLDFISH_COLORS  = { 1: '#f97316', 2: '#fb923c', 3: '#fbbf24', 4: '#1e1e1e', 5: '#fed7aa' } as Record<number,string>;
const LIGHTHOUSE_COLORS = { 1: '#f1f5f9', 2: '#ef4444', 3: '#1e293b', 4: '#fbbf24', 5: '#60a5fa', 6: '#22c55e' } as Record<number,string>;
const LOTUS_COLORS     = { 1: '#fda4af', 2: '#f472b6', 3: '#fb7185', 4: '#22c55e', 5: '#f1f5f9', 6: '#fbbf24' } as Record<number,string>;
const PLANET_COLORS    = { 1: '#7c3aed', 2: '#8b5cf6', 3: '#c4b5fd', 4: '#fbbf24', 5: '#f97316', 6: '#0f172a', 7: '#60a5fa' } as Record<number,string>;
const JELLYFISH_COLORS = { 1: '#c4b5fd', 2: '#a78bfa', 3: '#7c3aed', 4: '#f9a8d4', 5: '#e0e7ff' } as Record<number,string>;
const PHOENIX_COLORS   = { 1: '#f97316', 2: '#fbbf24', 3: '#ef4444', 4: '#dc2626', 5: '#0f172a', 6: '#fde68a' } as Record<number,string>;
const PANDA_COLORS     = { 1: '#f1f5f9', 2: '#1e1e1e', 3: '#fda4af', 4: '#e2e8f0' } as Record<number,string>;
const ELEPHANT_COLORS  = { 1: '#94a3b8', 2: '#64748b', 3: '#fef3c7', 4: '#1e1e1e', 5: '#cbd5e1' } as Record<number,string>;
const KOIFISH_COLORS   = { 1: '#ef4444', 2: '#f97316', 3: '#f1f5f9', 4: '#1e1e1e', 5: '#fbbf24', 6: '#475569' } as Record<number,string>;
const TREEHOUSE_COLORS = { 1: '#92400e', 2: '#b45309', 3: '#22c55e', 4: '#16a34a', 5: '#d4a574', 6: '#ef4444', 7: '#60a5fa' } as Record<number,string>;
const PRINCESS_COLORS  = { 1: '#fda4af', 2: '#f9a8d4', 3: '#fbbf24', 4: '#f1f5f9', 5: '#c4b5fd', 6: '#ec4899', 7: '#1e1e1e' } as Record<number,string>;
const SEAHORSE_COLORS  = { 1: '#f97316', 2: '#fb923c', 3: '#fbbf24', 4: '#22c55e', 5: '#1e1e1e' } as Record<number,string>;
const CRYSTAL_COLORS   = { 1: '#e0f2fe', 2: '#67e8f9', 3: '#22d3ee', 4: '#a5f3fc', 5: '#f0f9ff', 6: '#0891b2' } as Record<number,string>;
const DEER_COLORS      = { 1: '#b45309', 2: '#d97706', 3: '#f1f5f9', 4: '#92400e', 5: '#1e1e1e', 6: '#22c55e' } as Record<number,string>;

/* ── 본캐와 부캐 시리즈 색상 팔레트 ── */
const QUOKKA_COLORS     = { 1: '#c8955a', 2: '#f0d5a8', 3: '#1e1e1e', 4: '#f8fafc', 5: '#93c5fd', 6: '#fda4af', 7: '#64748b' } as Record<number,string>;
const FROG_DEL_COLORS   = { 1: '#4ade80', 2: '#bbf7d0', 3: '#1e1e1e', 4: '#f8fafc', 5: '#fb923c', 6: '#93c5fd', 7: '#166534' } as Record<number,string>;
const SQUIRREL_COLORS   = { 1: '#b45309', 2: '#fef3c7', 3: '#1e1e1e', 4: '#f8fafc', 5: '#fda4af', 6: '#fbbf24', 7: '#c084fc' } as Record<number,string>;

/* ── AI 생성 도안 시리즈 색상 팔레트 ── */
const CAT_TEACUP_COLORS = { 1: '#857f81', 2: '#8eb6b5', 3: '#a19291', 4: '#dac8d0', 5: '#7b5955', 6: '#b3a5a8', 7: '#b3d7cd', 8: '#bf937d', 9: '#a07867', 10: '#cfbab5', 11: '#e8e4df', 12: '#afbac4' } as Record<number,string>;
const RABBIT_FLOWER_COLORS = { 1: '#c2b0b3', 2: '#ef9988', 3: '#dcb7a1', 4: '#81766b', 5: '#dacbbe', 6: '#c19986', 7: '#ae9e9f', 8: '#9b8a89', 9: '#a8cac0', 10: '#ac7d70', 11: '#d48474', 12: '#eae0d2' } as Record<number,string>;
const SQUIRREL_BAKER_COLORS = { 1: '#c69482', 2: '#d0c2c0', 3: '#a1665b', 4: '#b97d6d', 5: '#efe2d1', 6: '#f7bfb8', 7: '#e18b75', 8: '#988084', 9: '#eecaa9', 10: '#d1aa99', 11: '#8b5a55', 12: '#a37269' } as Record<number,string>;
const REDPANDA_STUDY_COLORS = { 1: '#759493', 2: '#e7b6a7', 3: '#b07265', 4: '#827575', 5: '#ece3d8', 6: '#cb9a8c', 7: '#dccdc4', 8: '#ee8a78', 9: '#8c5d54', 10: '#b59da5', 11: '#a68682', 12: '#c7b0bc' } as Record<number,string>;
const TERRARIUM_DEER_COLORS = { 1: '#c6b6bb', 2: '#8faaaa', 3: '#998d90', 4: '#9cdfe2', 5: '#b68872', 6: '#d1a689', 7: '#e3e3e3', 8: '#e7beb9', 9: '#ceced1', 10: '#b1a0a8', 11: '#937067', 12: '#aac3bf' } as Record<number,string>;

/* ── 새 20x20 생성 함수 ── */

/** 강아지: 귀 + 둥근 얼굴 + 눈 + 코 + 볼터치 */
function makeDog(): number[][] {
  const size = 20, cx = 9.5, cy = 9;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const lex = (x - 4) / 2.5, ley = (y - 10) / 5;
      if (lex * lex + ley * ley < 1) return 2;
      const rex = (x - 15.5) / 2.5, rey = (y - 10) / 5;
      if (rex * rex + rey * rey < 1) return 2;
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist > 8) return 0;
      if (Math.sqrt((x - 7) ** 2 + (y - 8) ** 2) < 1.1) return 4;
      if (Math.sqrt((x - 12) ** 2 + (y - 8) ** 2) < 1.1) return 4;
      const nx = (x - cx) / 2.5, ny = (y - 11.5) / 1.5;
      if (nx * nx + ny * ny < 1) return 3;
      if (Math.sqrt((x - 6.5) ** 2 + (y - 11.5) ** 2) < 1.5) return 5;
      if (Math.sqrt((x - 12.5) ** 2 + (y - 11.5) ** 2) < 1.5) return 5;
      return dist < 4.5 ? 2 : 1;
    })
  );
}

/** 토끼: 긴 귀 + 타원 얼굴 + 눈 + 코 */
function makeRabbit(): number[][] {
  const size = 20, cx = 9.5, cy = 13;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const le1x = (x - 6) / 1.8, le1y = (y - 4.5) / 5;
      if (le1x * le1x + le1y * le1y < 1) {
        const li1x = (x - 6) / 0.9, li1y = (y - 4.5) / 3.5;
        return li1x * li1x + li1y * li1y < 1 ? 3 : 1;
      }
      const re1x = (x - 13.5) / 1.8, re1y = (y - 4.5) / 5;
      if (re1x * re1x + re1y * re1y < 1) {
        const ri1x = (x - 13.5) / 0.9, ri1y = (y - 4.5) / 3.5;
        return ri1x * ri1x + ri1y * ri1y < 1 ? 3 : 1;
      }
      const fx = (x - cx) / 6, fy = (y - cy) / 6;
      if (fx * fx + fy * fy > 1) return 0;
      if (Math.sqrt((x - 7.5) ** 2 + (y - 12) ** 2) < 1) return 4;
      if (Math.sqrt((x - 12) ** 2 + (y - 12) ** 2) < 1) return 4;
      if (pip(x, y, [[9, 14.5], [10, 14.5], [9.5, 15.5]])) return 3;
      if (Math.sqrt((x - 6.5) ** 2 + (y - 14) ** 2) < 1.5) return 2;
      if (Math.sqrt((x - 13) ** 2 + (y - 14) ** 2) < 1.5) return 2;
      return 1;
    })
  );
}

/** 곰: 귀 + 얼굴 + 눈 + 주둥이 */
function makeBear(): number[][] {
  const size = 20, cx = 9.5, cy = 10;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const ld = Math.sqrt((x - 5) ** 2 + (y - 4) ** 2);
      if (ld < 2.8) return ld < 1.6 ? 3 : 1;
      const rd = Math.sqrt((x - 14.5) ** 2 + (y - 4) ** 2);
      if (rd < 2.8) return rd < 1.6 ? 3 : 1;
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist > 8.5) return 0;
      if (Math.sqrt((x - 7.5) ** 2 + (y - 9) ** 2) < 1.1) return 4;
      if (Math.sqrt((x - 12) ** 2 + (y - 9) ** 2) < 1.1) return 4;
      const mx = (x - cx) / 4, my = (y - 12.5) / 2.5;
      if (mx * mx + my * my < 1) return 3;
      const nx = (x - cx) / 2.5, ny = (y - 11.8) / 1.5;
      if (nx * nx + ny * ny < 1) return 4;
      if (Math.sqrt((x - 7) ** 2 + (y - 8.5) ** 2) < 0.45) return 5;
      if (Math.sqrt((x - 11.5) ** 2 + (y - 8.5) ** 2) < 0.45) return 5;
      return dist < 5 ? 2 : 1;
    })
  );
}

/** 새: 몸 + 날개 + 부리 + 눈 */
function makeBird(): number[][] {
  const size = 20, cx = 9.5, cy = 11;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (pip(x, y, [[6, 13], [2, 18], [8, 16]])) return 2;
      if (pip(x, y, [[7, 8], [9.5, 3], [13, 6], [10, 9]])) return 1;
      const bx = (x - cx) / 5.5, by = (y - cy) / 5;
      if (bx * bx + by * by > 1) return 0;
      const ey = Math.sqrt((x - 11) ** 2 + (y - 9.5) ** 2);
      if (ey < 1.2) return ey < 0.5 ? 5 : 4;
      if (pip(x, y, [[13, 9.5], [16, 10], [13, 11]])) return 3;
      const wx = (x - cx) / 3, wy = (y - 12) / 3;
      if (wx * wx + wy * wy < 1) return 5;
      return 2;
    })
  );
}

/** 튤립: 3장 꽃잎 + 줄기 + 잎 */
function makeTulip(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (x >= 9 && x <= 11 && r >= 12 && r <= 18) return 3;
      if (pip(x, y, [[9, 15], [4, 11], [5, 16]])) return 4;
      if (pip(x, y, [[11, 15], [16, 11], [15, 16]])) return 4;
      const lp = (x - 6.5) / 2.5, lpy = (y - 7) / 5;
      if (lp * lp + lpy * lpy < 1) return 1;
      const cp = (x - cx) / 2.5, cpy = (y - 5.5) / 6;
      if (cp * cp + cpy * cpy < 1) return 2;
      const rp = (x - 13) / 2.5, rpy = (y - 7) / 5;
      if (rp * rp + rpy * rpy < 1) return 1;
      return 0;
    })
  );
}

/** 선인장: 몸체 + 두 팔 + 꽃 + 화분 */
function makeCactus(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 16 && r <= 19) {
        if (pip(x, y, [[5, 16], [15, 16], [14, 19], [6, 19]])) return 4;
        return 0;
      }
      if (r >= 8 && r <= 12 && x >= 4 && x <= 8) return 2;
      if (r >= 6 && r <= 10 && x >= 3 && x <= 5.5) return 2;
      if (r >= 7 && r <= 11 && x >= 12 && x <= 16) return 2;
      if (r >= 5 && r <= 9 && x >= 14 && x <= 16.5) return 2;
      if (x >= 8 && x <= 12 && r >= 2 && r <= 16) return 1;
      if (Math.sqrt((x - cx) ** 2 + (y - 2.5) ** 2) < 1.5) return 3;
      return 0;
    })
  );
}

/** 집: 지붕 + 몸체 + 문 + 창문 */
function makeHouse(): number[][] {
  const size = 20;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 2 && r <= 7 && c >= 14 && c <= 15) return 4;
      if (r >= 3 && r <= 9 && pip(x, y, [[1, 9], [9.5, 2], [18, 9]])) {
        return r <= 4 ? 2 : 1;
      }
      if (r >= 9 && r <= 19 && x >= 2 && x <= 18) {
        if (r >= 13 && x >= 8 && x <= 12) return 4;
        if (r >= 10 && r <= 13 && x >= 3 && x <= 6) return 5;
        if (r >= 10 && r <= 13 && x >= 14 && x <= 17) return 5;
        return 3;
      }
      if (Math.sqrt((x - 14.5) ** 2 + (y - 1.5) ** 2) < 1) return 6;
      return 0;
    })
  );
}

/** 우산: 섹션 반원 + 손잡이 */
function makeUmbrella(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (x >= 9 && x <= 10.5 && r >= 10 && r <= 17) return 6;
      const hookD = Math.sqrt((x - 7.5) ** 2 + (y - 17) ** 2);
      if (hookD > 1.5 && hookD < 2.5 && y >= 16 && x < 9) return 6;
      const dx = x - cx, dy = y - 8;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dy > 0 || dist > 9 || dist < 0.5) return 0;
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
      if (angle < 180) return 0;
      const section = Math.floor((angle - 180) / 30);
      return ([1, 2, 3, 4, 5, 2] as const)[section % 6];
    })
  );
}

/** 열기구: 세로 줄무늬 타원 + 바구니 */
function makeBalloon(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 15 && r <= 18 && x >= 8 && x <= 12) return 6;
      if (x >= 9 && x <= 9.5 && r >= 13 && r <= 15) return 4;
      if (x >= 10 && x <= 10.5 && r >= 13 && r <= 15) return 4;
      const bx = (x - cx) / 7, by = (y - 7.5) / 8;
      if (bx * bx + by * by > 1) return 0;
      const angle = ((Math.atan2(by, bx) * 180 / Math.PI) + 360) % 360;
      const section = Math.floor(angle / 60);
      return ([1, 2, 3, 4, 5, 1] as const)[section % 6];
    })
  );
}

/** 아이스크림: 콘 + 스쿱 3단 */
function makeIceCream(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (pip(x, y, [[5, 11], [14.5, 11], [9.5, 19]])) {
        return (r + c) % 4 < 2 ? 3 : 4;
      }
      const s1d = Math.sqrt((x - cx) ** 2 + (y - 7) ** 2);
      if (s1d < 5) {
        if (Math.sqrt((x - 8) ** 2 + (y - 5) ** 2) < 1.5) return 5;
        return s1d < 3 ? 2 : 1;
      }
      if (Math.sqrt((x - 6.5) ** 2 + (y - 8) ** 2) < 3) return 3;
      if (Math.sqrt((x - 12.5) ** 2 + (y - 8) ** 2) < 3) return 4;
      return 0;
    })
  );
}

/** 수박: 반원 + 껍질 + 과육 + 씨 */
function makeWatermelon(): number[][] {
  const size = 20, cx = 9.5, cy = 19;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dy > 0 || dist > 14.5) return 0;
      if (dist > 12.5) return 2;
      if (dist > 11.5) return 1;
      const seeds: [number,number][] = [[7.5, 15], [11.5, 14], [9.5, 12], [6, 12], [13, 12]];
      for (const [sx, sy] of seeds) {
        if (Math.sqrt((x - sx) ** 2 + (y - sy) ** 2) < 0.6) return 4;
      }
      return 3;
    })
  );
}

/** 체리: 두 원 + 줄기 + 잎 */
function makeCherry(): number[][] {
  const size = 20;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const s1X = 7 + Math.sin((r - 3) * 0.5) * 0.8;
      if (r >= 3 && r <= 10 && Math.abs(x - s1X) < 0.7) return 4;
      const s2X = 12.5 + Math.sin((r - 4) * 0.5) * 0.8;
      if (r >= 4 && r <= 11 && Math.abs(x - s2X) < 0.7) return 4;
      if (r >= 8 && r <= 9 && x >= 7 && x <= 12.5) return 4;
      const lx = (x - 9.5) / 3, ly = (y - 7.5) / 2;
      if (lx * lx + ly * ly < 1) return 3;
      const c1d = Math.sqrt((x - 6) ** 2 + (y - 14) ** 2);
      if (c1d < 4) return c1d < 1.5 ? 2 : 1;
      const c2d = Math.sqrt((x - 13.5) ** 2 + (y - 15) ** 2);
      if (c2d < 4) return c2d < 1.5 ? 2 : 1;
      return 0;
    })
  );
}

/** 딸기: 심장형 + 씨 + 잎 */
function makeStrawberry(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 2 && r <= 5) {
        if (pip(x, y, [[7, 5], [5.5, 2], [9.5, 4]])) return 3;
        if (pip(x, y, [[12, 5], [14, 2], [9.5, 4]])) return 3;
        if (pip(x, y, [[9, 5], [9.5, 2.5], [10.5, 5]])) return 3;
      }
      const sx = (x - cx) / 6.5, sy = (y - 11.5) / 7;
      if (sx * sx + sy * sy > 1 || r < 5) return 0;
      const seeds: [number,number][] = [[7.5, 9], [11.5, 9], [9.5, 11], [7, 12.5], [12.5, 12.5], [9.5, 14]];
      for (const [sx2, sy2] of seeds) {
        if (Math.sqrt((x - sx2) ** 2 + (y - sy2) ** 2) < 0.5) return 5;
      }
      return y < 9 ? 2 : 1;
    })
  );
}

/** 전구: 유리구 + 소켓 + 빛 */
function makeLightbulb(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 14 && r <= 17 && x >= 7 && x <= 12) {
        return (r - 14) % 2 === 0 ? 3 : 4;
      }
      if (r >= 17 && r <= 19 && x >= 8 && x <= 11) return 4;
      const dist = Math.sqrt((x - cx) ** 2 + (y - 8) ** 2);
      if (dist > 7.5 || r >= 14) return 0;
      if (r >= 9 && r <= 13 && Math.abs(x - cx) < 0.6) return 3;
      if (r === 9 && x >= 7 && x <= 12) return 3;
      if (dist < 2.5) return 1;
      if (dist < 4.5) return 2;
      return 5;
    })
  );
}

/** 자동차: 차체 + 바퀴 + 창문 */
function makeCar(): number[][] {
  const size = 20;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const w1d = Math.sqrt((x - 5) ** 2 + (y - 15) ** 2);
      if (w1d < 3) return w1d < 1.5 ? 5 : 4;
      const w2d = Math.sqrt((x - 14.5) ** 2 + (y - 15) ** 2);
      if (w2d < 3) return w2d < 1.5 ? 5 : 4;
      if (r >= 6 && r <= 11 && x >= 4.5 && x <= 16) {
        if (pip(x, y, [[13, 7], [15, 9], [15, 11], [13, 11]])) return 3;
        if (pip(x, y, [[4.5, 7], [6.5, 7], [6.5, 11], [4.5, 11]])) return 3;
        return 1;
      }
      if (r >= 11 && r <= 14 && x >= 2 && x <= 18) return 2;
      if (r >= 11 && r <= 13 && x >= 16 && x <= 18) return 6;
      return 0;
    })
  );
}

/** 잠자리: 몸 + 4날개 */
function makeDragonfly(): number[][] {
  const size = 20, cx = 9.5, cy = 10;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const bx = (x - cx) / 1.5, by = (y - cy) / 9;
      if (bx * bx + by * by < 1) {
        if (y < 3.5) return 4;
        return Math.floor(y / 2) % 2 === 0 ? 1 : 3;
      }
      const hd = Math.sqrt((x - cx) ** 2 + (y - 2) ** 2);
      if (hd < 2.5) {
        if (Math.sqrt((x - 8) ** 2 + (y - 2) ** 2) < 1) return 3;
        if (Math.sqrt((x - 11) ** 2 + (y - 2) ** 2) < 1) return 3;
        return 1;
      }
      if ((x - 5.5) ** 2 / 16 + (y - 7) ** 2 / 6.25 < 1) return 2;
      if ((x - 13.5) ** 2 / 16 + (y - 7) ** 2 / 6.25 < 1) return 2;
      if ((x - 5) ** 2 / 12.25 + (y - 11) ** 2 / 4 < 1) return 2;
      if ((x - 14) ** 2 / 12.25 + (y - 11) ** 2 / 4 < 1) return 2;
      return 0;
    })
  );
}

/** 버섯: 둥근 갓 + 흰 점 + 줄기 */
function makeMushroom(): number[][] {
  const size = 20, cx = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 13 && r <= 18 && x >= 7 && x <= 12.5) return 3;
      if (r === 19 && x >= 4 && x <= 16) return 4;
      const dist = Math.sqrt((x - cx) ** 2 + (y - 11) ** 2);
      if (dist > 9.5 || y > 13.5) return 0;
      const dots: [number,number][] = [[6, 7], [13, 6], [9.5, 4], [5, 11], [14.5, 9]];
      for (const [dx2, dy2] of dots) {
        if (Math.sqrt((x - dx2) ** 2 + (y - dy2) ** 2) < 1.5) return 2;
      }
      return 1;
    })
  );
}

/** 네잎클로버: 4잎 + 줄기 */
function makeClover(): number[][] {
  const size = 20, cx = 9.5, cy = 9.5;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (x >= 9 && x <= 10.5 && r >= 14 && r <= 19) {
        return Math.sin((r - 14) * 2) > 0 ? 2 : 3;
      }
      const d0 = Math.sqrt((x - cx) ** 2 + (y - 5.5) ** 2);
      const d1 = Math.sqrt((x - cx) ** 2 + (y - 13.5) ** 2);
      const d2 = Math.sqrt((x - 5.5) ** 2 + (y - cy) ** 2);
      const d3 = Math.sqrt((x - 13.5) ** 2 + (y - cy) ** 2);
      const minD = Math.min(d0, d1, d2, d3);
      if (minD < 4) return minD < 1.5 ? 3 : 1;
      if (Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) < 2) return 4;
      return 0;
    })
  );
}

/* ── 새 25x25 생성 함수 ── */

/** 고래: 타원 몸 + 꼬리 + 지느러미 */
function makeWhale(): number[][] {
  const S = 25, cx = 11, cy = 13;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (Math.sqrt((x - cx) ** 2 + (y - 2.5) ** 2) < 2.5) return 5;
      if (pip(x, y, [[19, 9], [24, 6], [24, 10], [22, 13]])) return 4;
      if (pip(x, y, [[19, 16], [24, 15], [24, 19], [22, 13]])) return 4;
      if (pip(x, y, [[7, 17], [3, 22], [9, 19]])) return 2;
      const bx = (x - cx) / 10, by = (y - cy) / 7;
      if (bx * bx + by * by > 1) return 0;
      if (Math.sqrt((x - 6) ** 2 + (y - 10) ** 2) < 1.2) return 1;
      const wx = (x - cx) / 8, wy = (y - 15.5) / 3.5;
      if (wx * wx + wy * wy < 1) return 3;
      return 2;
    })
  );
}

/** 여우: 삼각 귀 + 타원 얼굴 + 무늬 */
function makeFox(): number[][] {
  const S = 25, cx = 12.5, cy = 14;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const tx = (x - 20) / 4.5, ty = (y - 17) / 6;
      if (tx * tx + ty * ty < 1) {
        const ti = (x - 20) / 3, tiy = (y - 17) / 4.5;
        return ti * ti + tiy * tiy < 1 ? 5 : 1;
      }
      if (pip(x, y, [[4, 13], [7, 4], [10, 13]])) {
        if (pip(x, y, [[5.5, 12], [7, 6], [8.5, 12]])) return 2;
        return 1;
      }
      if (pip(x, y, [[15, 13], [18, 4], [21, 13]])) {
        if (pip(x, y, [[16.5, 12], [18, 6], [19.5, 12]])) return 2;
        return 1;
      }
      const fx = (x - cx) / 9, fy = (y - cy) / 8;
      if (fx * fx + fy * fy > 1) return 0;
      if (Math.sqrt((x - 9) ** 2 + (y - 12) ** 2) < 1.3) return 4;
      if (Math.sqrt((x - 16) ** 2 + (y - 12) ** 2) < 1.3) return 4;
      if (pip(x, y, [[11.5, 15.5], [13.5, 15.5], [12.5, 17]])) return 4;
      const lm = (x - 8.5) / 3.5, lmy = (y - 16) / 2.5;
      if (lm * lm + lmy * lmy < 1) return 3;
      const rm = (x - 16.5) / 3.5, rmy = (y - 16) / 2.5;
      if (rm * rm + rmy * rmy < 1) return 3;
      return 1;
    })
  );
}

/** 올빼미: 둥근 몸 + 큰 눈 + 날개 + 가지 */
function makeOwl(): number[][] {
  const S = 25, cx = 12.5, cy = 13;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 22 && r <= 23 && x >= 2 && x <= 23) return 6;
      if (r >= 21 && r <= 22) {
        if ((x >= 9 && x <= 10) || (x >= 12 && x <= 13) || (x >= 15 && x <= 16)) return 3;
      }
      if (pip(x, y, [[8, 7], [9.5, 3], [11, 7]])) return 1;
      if (pip(x, y, [[14, 7], [15.5, 3], [17, 7]])) return 1;
      const bx = (x - cx) / 8, by = (y - cy) / 10;
      if (bx * bx + by * by > 1) return 0;
      if (bx * bx + by * by > 0.7 && y > cy) return 2;
      const ley = Math.sqrt((x - 9.5) ** 2 + (y - 11) ** 2);
      const rey = Math.sqrt((x - 15.5) ** 2 + (y - 11) ** 2);
      if (ley < 3.5) return ley < 1 ? 5 : ley < 2 ? 4 : 3;
      if (rey < 3.5) return rey < 1 ? 5 : rey < 2 ? 4 : 3;
      if (pip(x, y, [[11.5, 14.5], [13.5, 14.5], [12.5, 16.5]])) return 4;
      return 1;
    })
  );
}

/** 유니콘: 말 머리 + 뿔 + 갈기 */
function makeUnicorn(): number[][] {
  const S = 25, cx = 13;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (pip(x, y, [[10, 6], [13, 1], [16, 6]])) {
        return Math.floor(y) % 2 === 0 ? 4 : 3;
      }
      if (pip(x, y, [[8, 8], [10, 5], [12, 8]])) return 3;
      const m1x = (x - 7) / 4, m1y = (y - 12) / 7;
      if (m1x * m1x + m1y * m1y < 1) return 6;
      const m2x = (x - 5.5) / 3, m2y = (y - 14) / 5;
      if (m2x * m2x + m2y * m2y < 1) return 7;
      const m3x = (x - 6) / 2.5, m3y = (y - 10) / 3.5;
      if (m3x * m3x + m3y * m3y < 1) return 5;
      const hd = Math.sqrt((x - cx) ** 2 + (y - 11) ** 2);
      if (hd > 8.5) return 0;
      if (Math.sqrt((x - 10) ** 2 + (y - 10) ** 2) < 1.3) {
        return Math.sqrt((x - 10) ** 2 + (y - 10) ** 2) < 0.5 ? 6 : 2;
      }
      const nx = (x - cx) / 3.5, ny = (y - 15) / 2;
      if (nx * nx + ny * ny < 1) return 3;
      return 1;
    })
  );
}

/** 금붕어: 화려한 지느러미 + 비늘 */
function makeGoldfish(): number[][] {
  const S = 25, cx = 11, cy = 12.5;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (pip(x, y, [[18, 8], [24, 5], [24, 12], [20, 12]])) return 2;
      if (pip(x, y, [[18, 17], [24, 14], [24, 21], [20, 12]])) return 1;
      if (pip(x, y, [[8, 12.5], [5, 8], [3, 14], [7, 17]])) {
        return (r + c) % 2 === 0 ? 1 : 2;
      }
      if (pip(x, y, [[7, 9], [9, 5], [15, 7], [14, 9]])) return 5;
      const bx = (x - cx) / 9, by = (y - cy) / 6;
      if (bx * bx + by * by > 1) return 0;
      const ey = Math.sqrt((x - 4.5) ** 2 + (y - 11) ** 2);
      if (ey < 1.8) return ey < 0.7 ? 4 : 3;
      const wx = (x - cx) / 7, wy = (y - 14.5) / 3;
      if (wx * wx + wy * wy < 1) return 3;
      return (r + c) % 4 < 2 ? 1 : 2;
    })
  );
}

/** 등대: 줄무늬 탑 + 불빛 + 파도 */
function makeLighthouse(): number[][] {
  const S = 25;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 21) return 5;
      if (r >= 18 && r <= 20 && x >= 3 && x <= 22) return 3;
      if (r >= 5 && r <= 18) {
        const w = 4.5 - (18 - r) * 0.12;
        if (Math.abs(x - 12.5) < w) {
          return (r % 4 < 2) ? 1 : 2;
        }
      }
      const lensD = Math.sqrt((x - 12.5) ** 2 + (y - 5) ** 2);
      if (lensD < 3.5) return lensD < 2 ? 4 : 3;
      if (r >= 1 && r <= 3 && Math.abs(x - 12.5) < 1) return 3;
      const lAngle = Math.abs(Math.atan2(y - 5, x - 12.5) * 180 / Math.PI);
      if ((lAngle < 30 || lAngle > 150)) {
        const ld = Math.sqrt((x - 12.5) ** 2 + (y - 5) ** 2);
        if (ld > 3.5 && ld < 12) return 4;
      }
      if (r >= 3 && r <= 4 && Math.abs(x - 12.5) < 5) return 3;
      return 0;
    })
  );
}

/** 연꽃: 층층 꽃잎 + 연잎 */
function makeLotus(): number[][] {
  const S = 25, cx = 12.5, cy = 12;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (y >= 20) {
        if (Math.sqrt((x - 7) ** 2 + (y - 22) ** 2) < 4.5) return 4;
        if (Math.sqrt((x - 18) ** 2 + (y - 21.5) ** 2) < 4) return 4;
        return 0;
      }
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
      if (dist < 2) return 6;
      if (dist < 3.5) return 5;
      if (dist < 7) {
        return Math.sin(angle * 4 * Math.PI / 180) > 0.4 ? 2 : 1;
      }
      if (dist < 11) {
        return Math.sin((angle * 4 + 22.5) * Math.PI / 180) > 0.3 ? 3 : 4;
      }
      return 0;
    })
  );
}

/** 행성: 원 + 띠 + 고리 + 별 */
function makePlanet(): number[][] {
  const S = 25, cx = 11, cy = 13;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const stars: [number,number][] = [[2, 3], [20, 2], [22, 8], [1, 15], [23, 18], [3, 20]];
      for (const [sx, sy] of stars) {
        if (Math.sqrt((x - sx) ** 2 + (y - sy) ** 2) < 0.7) return 4;
      }
      const ringX = (x - cx) / 14, ringY = (y - cy) / 3.5;
      if (ringX * ringX + ringY * ringY < 1) {
        const inner = (x - cx) / 11, innerY = (y - cy) / 2.5;
        if (inner * inner + innerY * innerY > 1) return 5;
      }
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist > 9) return 6;
      const band = Math.floor((dist + ((Math.atan2(y - cy, x - cx) * 180 / Math.PI + 360) % 360) * 0.02) % 4);
      return [1, 2, 3, 7][band];
    })
  );
}

/** 해파리: 반원 + 촉수 */
function makeJellyfish(): number[][] {
  const S = 25, cx = 12.5, cy = 9;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const tentacles = [7, 9.5, 12, 14.5, 17];
      for (const tx of tentacles) {
        const wave = Math.sin((y - 14) * 0.4) * 1.5;
        if (Math.abs(x - tx - wave) < 0.8 && y >= 14 && y <= 24) {
          const t = (y - 14) / 10;
          return t > 0.7 ? 3 : t > 0.4 ? 2 : 1;
        }
      }
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dy > 0 || dist > 9) return 0;
      if (dist > 7) return 2;
      if (dist > 4) return 1;
      if (dist < 3) return 5;
      return 4;
    })
  );
}

/** 불사조: 화염 날개 + 꼬리 */
function makePhoenix(): number[][] {
  const S = 25, cx = 12.5, cy = 13;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 16 && r <= 24) {
        const tx = cx + Math.sin((y - 16) * 0.4) * 3;
        if (Math.abs(x - tx) < 1.5 - (y - 16) * 0.07) {
          return Math.floor(y) % 3 === 0 ? 3 : 2;
        }
      }
      if (pip(x, y, [[3, 15], [1, 8], [7, 5], [10, 12]])) {
        return (y - 8) / 7 > 0.7 ? 2 : 1;
      }
      if (pip(x, y, [[22, 15], [24, 8], [18, 5], [15, 12]])) {
        return (y - 8) / 7 > 0.7 ? 2 : 1;
      }
      if (pip(x, y, [[1, 8], [0, 4], [4, 6]])) return 3;
      if (pip(x, y, [[24, 8], [25, 4], [21, 6]])) return 3;
      const bx = (x - cx) / 4, by = (y - cy) / 5;
      if (bx * bx + by * by < 1) {
        if (Math.sqrt((x - 10.5) ** 2 + (y - 11) ** 2) < 1) return 6;
        if (Math.sqrt((x - 14.5) ** 2 + (y - 11) ** 2) < 1) return 6;
        if (pip(x, y, [[11.5, 13], [13.5, 13], [12.5, 15]])) return 1;
        return 2;
      }
      const hd = Math.sqrt((x - cx) ** 2 + (y - 9) ** 2);
      if (hd < 4.5) return hd < 3 ? 2 : 3;
      return 0;
    })
  );
}

/** 판다: 흑백 얼굴 + 눈 테 */
function makePanda(): number[][] {
  const S = 25, cx = 12.5, cy = 13;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (Math.sqrt((x - 6) ** 2 + (y - 5) ** 2) < 3.5) return 2;
      if (Math.sqrt((x - 19) ** 2 + (y - 5) ** 2) < 3.5) return 2;
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist > 10) return 0;
      const lex = (x - 9) / 3, ley = (y - 11.5) / 2.5;
      const rex = (x - 16) / 3, rey = (y - 11.5) / 2.5;
      if (lex * lex + ley * ley < 1) {
        const ld = Math.sqrt((x - 9) ** 2 + (y - 11.5) ** 2);
        if (ld < 1.2) return 2;
        if (Math.sqrt((x - 8.2) ** 2 + (y - 10.7) ** 2) < 0.5) return 1;
        return 2;
      }
      if (rex * rex + rey * rey < 1) {
        const rd = Math.sqrt((x - 16) ** 2 + (y - 11.5) ** 2);
        if (rd < 1.2) return 2;
        if (Math.sqrt((x - 15.2) ** 2 + (y - 10.7) ** 2) < 0.5) return 1;
        return 2;
      }
      if (pip(x, y, [[11, 15.5], [14, 15.5], [12.5, 17.5]])) return 2;
      if (Math.sqrt((x - 7.5) ** 2 + (y - 15) ** 2) < 2) return 3;
      if (Math.sqrt((x - 17.5) ** 2 + (y - 15) ** 2) < 2) return 3;
      if (Math.abs(x - cx) < 2 && r >= 16 && r <= 17) return 2;
      return 1;
    })
  );
}

/** 코끼리: 큰 머리 + 긴 코 + 귀 */
function makeElephant(): number[][] {
  const S = 25, cx = 13, cy = 12;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const rex = (x - 21) / 5.5, rey = (y - 12.5) / 7;
      if (rex * rex + rey * rey < 1) {
        const ri = (x - 21) / 4, riy = (y - 12.5) / 5.5;
        return ri * ri + riy * riy < 1 ? 5 : 2;
      }
      for (let i = 0; i <= 8; i++) {
        const coilX = 7 + Math.sin(i * 0.5) * 2;
        const coilY = 17 + i;
        if (Math.sqrt((x - coilX) ** 2 + (y - coilY) ** 2) < 1.5 && y >= 16) return 1;
      }
      const hx = (x - cx) / 10, hy = (y - cy) / 10;
      if (hx * hx + hy * hy > 1) return 0;
      const ey = Math.sqrt((x - 9) ** 2 + (y - 9) ** 2);
      if (ey < 2.5) return ey < 0.6 ? 4 : ey < 1.5 ? 2 : 5;
      const nx = (x - 8) / 3.5, ny = (y - 16) / 4;
      if (nx * nx + ny * ny < 1) return 1;
      if (pip(x, y, [[4, 19], [1, 22], [5, 21]])) return 3;
      return 1;
    })
  );
}

/** 비단잉어: 화려한 지느러미 + 무늬 */
function makeKoiFish(): number[][] {
  const S = 25, cx = 12, cy = 12.5;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (pip(x, y, [[20, 8], [25, 5], [25, 10], [22, 12.5]])) return 1;
      if (pip(x, y, [[20, 17], [25, 15], [25, 20], [22, 12.5]])) return 2;
      if (pip(x, y, [[6, 16], [1, 21], [8, 19]])) {
        return (r + c) % 3 === 0 ? 1 : 3;
      }
      if (pip(x, y, [[7, 9], [10, 4], [16, 8], [14, 10]])) {
        return Math.floor(r + c) % 2 === 0 ? 4 : 5;
      }
      const bx = (x - cx) / 9, by = (y - cy) / 6;
      if (bx * bx + by * by > 1) return 0;
      const ey = Math.sqrt((x - 4.5) ** 2 + (y - 11) ** 2);
      if (ey < 1.8) return ey < 0.7 ? 4 : 6;
      const white = (x - cx) / 5 + (y - cy) / 4;
      if (white > 0.3 && white < 0.8) return 3;
      return (x + y) % 2 < 1 ? 1 : 2;
    })
  );
}

/** 나무집: 나무 + 작은 집 */
function makeTreehouse(): number[][] {
  const S = 25, cx = 12.5;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 23) return 3;
      if (x >= 10.5 && x <= 14.5 && r >= 16 && r <= 23) return 1;
      if (x >= 15 && x <= 15.5 && r >= 14 && r <= 19) return 5;
      if (r >= 8 && r <= 14 && Math.abs(x - cx) < 10 - (14 - r) * 0.7) {
        return (r + c) % 5 === 0 ? 4 : 3;
      }
      if (r >= 4 && r <= 10 && Math.abs(x - cx) < 7 - (10 - r) * 0.6) {
        return (r + c) % 4 === 0 ? 4 : 3;
      }
      if (r >= 11 && r <= 16 && x >= 8 && x <= 17) {
        if (r >= 11 && r <= 13 && pip(x, y, [[8, 13], [12.5, 11], [17, 13]])) return 6;
        if (r >= 13 && r <= 16) {
          if (r >= 14 && x >= 11 && x <= 14) return 2;
          if (x >= 8.5 && x <= 10.5) return 7;
          return 5;
        }
      }
      return 0;
    })
  );
}

/** 공주: 드레스 + 왕관 + 머리 */
function makePrincess(): number[][] {
  const S = 25, cx = 12.5;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      if (r >= 14 && r <= 24) {
        const w = (r - 14) * 1.2 + 3;
        if (Math.abs(x - cx) < w) {
          if (r === 17 || r === 20 || r === 23) return 6;
          return Math.abs(x - cx) > w - 1.5 ? 2 : 1;
        }
      }
      if (r >= 13 && r <= 14 && Math.abs(x - cx) < 3) return 3;
      if (r >= 8 && r <= 13 && Math.abs(x - cx) < 3) return 1;
      const hd1 = Math.sqrt((x - 8) ** 2 + (y - 11) ** 2);
      if (hd1 < 3 && y > 6) return 7;
      const hd2 = Math.sqrt((x - 17) ** 2 + (y - 11) ** 2);
      if (hd2 < 3 && y > 6) return 7;
      const hd = Math.sqrt((x - cx) ** 2 + (y - 5.5) ** 2);
      if (hd < 4.5) {
        if (Math.sqrt((x - 11) ** 2 + (y - 5) ** 2) < 1) return 4;
        if (Math.sqrt((x - 14) ** 2 + (y - 5) ** 2) < 1) return 4;
        if (r >= 7 && r <= 8 && Math.abs(x - cx) < 1.5) return 5;
        return 4;
      }
      if (r >= 1 && r <= 4) {
        const peakX = [9, 12.5, 16];
        for (const px of peakX) {
          if (pip(x, y, [[px - 2, 4], [px, 1], [px + 2, 4]])) return 3;
        }
        if (r >= 3 && r <= 4 && Math.abs(x - cx) < 5) return 3;
      }
      return 0;
    })
  );
}

/** 해마: S자 몸 + 관 + 지느러미 */
function makeSeahorse(): number[][] {
  const S = 25, cx = 12.5;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const centerX = cx + Math.sin((y - 12) * 0.25) * 4;
      const bw = Math.max(2.5 - Math.abs(y - 12) * 0.05, 0.5);
      if (Math.abs(x - centerX) < bw && y >= 3 && y <= 22) {
        if (y < 7) return Math.floor(y * 3) % 3 === 0 ? 3 : 1;
        return Math.floor(y / 2) % 2 === 0 ? 1 : 2;
      }
      const hd = Math.sqrt((x - cx) ** 2 + (y - 5) ** 2);
      if (hd < 4) {
        if (Math.sqrt((x - cx + 1.5) ** 2 + (y - 4) ** 2) < 1.2) return 5;
        return 1;
      }
      if (y >= 7 && y <= 15) {
        const fx = centerX + 3 + Math.sin((y - 7) * 0.5) * 1.5;
        if (Math.abs(x - fx) < 1 && x > centerX) return 4;
      }
      if (y >= 18 && y <= 23) {
        const tr = (y - 18) * 1.5;
        if (Math.sqrt((x - (cx - tr * 0.3)) ** 2 + (y - (20 + tr * 0.2)) ** 2) > 1 &&
            Math.sqrt((x - (cx - tr * 0.3)) ** 2 + (y - (20 + tr * 0.2)) ** 2) < 2) return 2;
      }
      return 0;
    })
  );
}

/** 수정: 기하학적 보석 결정 */
function makeCrystal(): number[][] {
  const S = 25, cx = 12.5, cy = 12;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 12) return 0;
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
      if (dist < 3) return 3;
      if (dist < 5) return Math.abs(dx) < 2 && Math.abs(dy) < 2 ? 2 : 1;
      const sector = angle % 60;
      const fAngle = sector > 30 ? 60 - sector : sector;
      const fRad = fAngle * Math.PI / 180;
      const ax = dist * Math.cos(fRad);
      const ay = dist * Math.sin(fRad);
      if (Math.abs(ay) < 1.8 && ax > 3 && ax < 10) return 5;
      if (ax > 5 && ax < 8 && Math.abs(ay) < (ax - 5) * 1 && Math.abs(ay) < (8 - ax)) return 4;
      if (dist > 9 && dist < 12 && Math.abs(ay) < 2) return dist > 10.5 ? 3 : 2;
      return 0;
    })
  );
}

/** 사슴: 뿔 + 머리 + 반점 */
function makeDeer(): number[][] {
  const S = 25, cx = 12.5;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 왼쪽 뿔 가지
      if (pip(x, y, [[7, 8], [5, 1], [7, 5]])) return 4;
      if (pip(x, y, [[5, 1], [3, 4], [5, 5]])) return 4;
      if (pip(x, y, [[5, 1], [8, 3], [7, 5]])) return 4;
      // 오른쪽 뿔 가지
      if (pip(x, y, [[17, 8], [19, 1], [17, 5]])) return 4;
      if (pip(x, y, [[19, 1], [22, 4], [20, 5]])) return 4;
      if (pip(x, y, [[19, 1], [16, 3], [17, 5]])) return 4;
      // 귀
      const lex = (x - 6) / 2.5, ley = (y - 10.5) / 3;
      if (lex * lex + ley * ley < 1) return 2;
      const rex = (x - 19) / 2.5, rey = (y - 10.5) / 3;
      if (rex * rex + rey * rey < 1) return 2;
      // 머리 원
      const hd = Math.sqrt((x - cx) ** 2 + (y - 11.5) ** 2);
      if (hd > 7) return 0;
      // 눈
      if (Math.sqrt((x - 9.5) ** 2 + (y - 10.5) ** 2) < 1.2) return 5;
      if (Math.sqrt((x - 15.5) ** 2 + (y - 10.5) ** 2) < 1.2) return 5;
      // 코
      const nd = Math.sqrt((x - cx) ** 2 + (y - 14) ** 2);
      if (nd < 2.5) return nd < 1.5 ? 2 : 1;
      // 반점
      const dots: [number,number][] = [[10, 8], [14, 9], [11.5, 12]];
      for (const [dx2, dy2] of dots) {
        if (Math.sqrt((x - dx2) ** 2 + (y - dy2) ** 2) < 1) return 3;
      }
      return hd < 4 ? 2 : 1;
    })
  );
}

/* ── 본캐와 부캐 시리즈 ── */

/** 쿼카 재택근무: 세상에서 제일 행복한 표정 + 노트북 화면엔 게임 중 (30x30) */
function makeQuokkaWFH(): number[][] {
  const S = 30, cx = 15, cy = 12;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;

      // 노트북 본체
      if (r >= 23 && r <= 28 && x >= 4 && x <= 26) {
        if (r >= 24 && r <= 27 && x >= 6 && x <= 24) return 5; // 화면
        return 7; // 프레임/키보드
      }
      // 커피잔 (노트북 옆)
      if (r >= 25 && r <= 28 && x >= 27 && x <= 30) {
        if (r >= 26 && r <= 27 && x >= 27.5 && x <= 29.5) return 3; // 커피
        return 7;
      }

      // 귀
      const led = Math.sqrt((x - 9) ** 2 + (y - 4) ** 2);
      const red = Math.sqrt((x - 21) ** 2 + (y - 4) ** 2);
      if (led < 3.4) return led < 1.8 ? 2 : 1;
      if (red < 3.4) return red < 1.8 ? 2 : 1;

      // 얼굴 경계
      const hd = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (hd > 11) return 0;

      // 눈 (크고 반짝이는)
      const leyD = Math.sqrt((x - 11) ** 2 + (y - 10.5) ** 2);
      const reyD = Math.sqrt((x - 19) ** 2 + (y - 10.5) ** 2);
      if (leyD < 2.8) return leyD < 1.3 ? 3 : 4;
      if (reyD < 2.8) return reyD < 1.3 ? 3 : 4;

      // 코
      const nx = (x - cx) / 1.8, ny = (y - 13.5) / 1.1;
      if (nx * nx + ny * ny < 1) return 3;

      // 수염
      if (r === 14 && ((x >= 7 && x <= 10) || (x >= 20 && x <= 23))) return 3;
      if (r === 15 && ((x >= 6 && x <= 9)  || (x >= 21 && x <= 24))) return 3;

      // 쿼카 U자 스마일 (크고 선명하게)
      const smileY = 17.5 - 2.5 * ((x - cx) / 4.5) ** 2;
      if (x >= 10.5 && x <= 19.5 && Math.abs(y - smileY) < 0.8) return 3;
      if (x >= 11.5 && x <= 18.5 && y > smileY && y < smileY + 2) return 4; // 치아

      // 볼터치
      if (Math.sqrt((x - 9) ** 2 + (y - 15.5) ** 2) < 2.5) return 6;
      if (Math.sqrt((x - 21) ** 2 + (y - 15.5) ** 2) < 2.5) return 6;

      return hd < 6.5 ? 2 : 1;
    })
  );
}

/** 비오는 날 배달원 개구리: 연잎 우산 + 빗속 피자 배달 (30x30) */
function makeFrogDelivery(): number[][] {
  const S = 30, cx = 13;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;

      // 빗방울 (전체에 분산)
      const drops: [number, number][] = [
        [3, 2], [8, 1.5], [18, 1], [24, 2.5], [6, 5], [22, 4.5], [28, 2],
        [1, 9], [27, 8], [2, 15], [28, 13], [1, 21], [29, 19],
      ];
      for (const [dx, dy] of drops) {
        if (Math.sqrt((x - dx) ** 2 + (y - dy) ** 2) < 0.6) return 6;
        if (Math.abs(x - dx) < 0.35 && y > dy && y < dy + 2.5) return 6;
      }

      // 연잎 우산 (크고 넓게)
      const leafX = (x - cx) / 11, leafY = (y - 5.5) / 3;
      if (leafX * leafX + leafY * leafY < 1 && y < 8) {
        if (Math.abs(x - cx) < 0.6) return 7;                        // 중심 잎맥
        if (Math.abs((y - 5.5) - (x - cx) * 0.2) < 0.5) return 7;   // 우측 잎맥
        if (Math.abs((y - 5.5) + (x - cx) * 0.2) < 0.5) return 7;   // 좌측 잎맥
        if (leafX * leafX + leafY * leafY > 0.85) return 7;           // 테두리
        return 1;
      }
      // 우산 줄기
      if (x >= 12 && x <= 14 && r >= 7 && r <= 10) return 7;

      // 피자 박스 (오른쪽)
      if (r >= 19 && r <= 26 && x >= 20 && x <= 29) {
        if (r === 19 || r === 26) return 5;
        if (Math.abs(x - 20) < 0.6 || Math.abs(x - 29) < 0.6) return 5;
        const piz = Math.sqrt((x - 24.5) ** 2 + (y - 23) ** 2);
        if (piz < 3.5) {
          if (piz < 3 && (Math.floor(x) + Math.floor(y)) % 3 === 0) return 3; // 토핑
          return 5;
        }
        return 5;
      }

      // 개구리 몸 (타원)
      const bx = (x - cx) / 8, by = (y - 18) / 7.5;
      if (bx * bx + by * by > 1) return 0;

      // 볼록한 눈 (개구리 특유)
      const leyD = Math.sqrt((x - 9) ** 2 + (y - 12) ** 2);
      const reyD = Math.sqrt((x - 17) ** 2 + (y - 11.5) ** 2);
      if (leyD < 3) return leyD < 1.3 ? 3 : 4;
      if (reyD < 3) return reyD < 1.3 ? 3 : 4;

      // 콧구멍
      if (Math.sqrt((x - 12) ** 2 + (y - 15.5) ** 2) < 0.8) return 3;
      if (Math.sqrt((x - 15) ** 2 + (y - 15.5) ** 2) < 0.8) return 3;

      // 넓은 개구리 입
      const mouthY = 20.5 + Math.abs(x - cx) * 0.1;
      if (Math.abs(y - mouthY) < 0.7 && x >= 7 && x <= 19) return 3;

      // 배 (밝은 연두색)
      const bellyX = (x - cx) / 5, bellyY = (y - 20) / 4.5;
      if (bellyX * bellyX + bellyY * bellyY < 1) return 2;

      return 1;
    })
  );
}

/** 다람쥐 파티시에: 요리사 모자 + 케이크에 크림 짜는 중 (30x30) */
function makeSquirrelChef(): number[][] {
  const S = 30, cx = 15, cy = 19;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;

      // 케이크 2층 (오른쪽 하단)
      if (r >= 22 && r <= 29 && x >= 19 && x <= 29) {
        if (r <= 23) return 5;                                        // 프로스팅 (핑크)
        if (r <= 25) return 7;                                        // 윗층 케이크
        if (r === 26) return 5;                                       // 중간 프로스팅
        if (r <= 28) return 7;                                        // 아랫층 케이크
        return 6;                                                      // 받침 (노랑)
      }
      // 딸기 장식
      if (Math.sqrt((x - 22) ** 2 + (y - 22.5) ** 2) < 1.2) return 3;
      if (Math.sqrt((x - 26) ** 2 + (y - 22.5) ** 2) < 1.2) return 3;

      // 파이핑백
      if (pip(x, y, [[20, 18.5], [26, 16], [27, 18], [21, 20.5]])) return 5;

      // 요리사 모자 (toque)
      if (r === 9 && x >= 8 && x <= 22) return 4;                    // 챙
      if (r >= 6 && r <= 8 && x >= 10 && x <= 20) return 4;          // 모자 하단
      if (r >= 0 && r <= 5 && x >= 11 && x <= 19) {
        const hx = (x - cx) / 4, hy = (y - 3) / 3;
        if (hx * hx + hy * hy < 1.2) return 4;
      }

      const hd = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);

      // 얼굴 외부: 풍성한 꼬리
      if (hd > 10) {
        const tw = 5 + Math.sin((y - 22) * 0.35) * 3;
        if (y >= 13 && y <= 28 && Math.abs(x - tw) < 4) {
          return Math.abs(x - tw) < 2 ? 2 : 1;
        }
        return 0;
      }

      // 눈
      const leyD = Math.sqrt((x - 12) ** 2 + (y - 17) ** 2);
      const reyD = Math.sqrt((x - 18) ** 2 + (y - 17) ** 2);
      if (leyD < 1.8) return leyD < 0.8 ? 3 : 2;
      if (reyD < 1.8) return reyD < 0.8 ? 3 : 2;

      // 코
      if (pip(x, y, [[13.5, 19.5], [16.5, 19.5], [15, 21.5]])) return 3;

      // 다람쥐 통통한 볼 (크고 선명하게)
      if (Math.sqrt((x - 10.5) ** 2 + (y - 20) ** 2) < 3.2) return 2;
      if (Math.sqrt((x - 19.5) ** 2 + (y - 20) ** 2) < 3.2) return 2;

      // 앞치마
      if (y >= cy + 2.5 && Math.abs(x - cx) < 3.5) return 4;

      return hd < 6 ? 2 : 1;
    })
  );
}

/* ── AI 생성 도안 시리즈 그리드 함수 ── */

/** cat_teacup (50x50 - AI 생성) */
function makeCatTeacup(): number[][] {
  return [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,0,0,0,0,3,3,3,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,0,0,3,3,3,3,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,11,3,3,3,0,3,0,0,3,3,3,11,11,0,1,1,1,1,4,4,6,10,10,3,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,6,6,11,11,11,0,0,0,0,0,0,0,0,0,11,11,0,0,0,0,0,4,4,6,6,10,3,3,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,6,6,11,11,0,11,12,12,12,12,11,11,0,0,0,0,4,4,11,11,11,0,0,3,3,3,3,11,11,11,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,6,6,11,0,11,12,12,12,12,11,11,9,12,12,0,4,4,4,11,11,11,11,0,3,3,3,3,11,11,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,4,0,11,12,12,12,12,12,11,9,9,12,12,4,4,9,9,9,11,11,9,0,0,0,0,0,11,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,4,4,4,0,4,12,12,12,12,12,9,9,9,8,8,0,11,0,9,9,9,9,9,9,9,9,0,11,0,0,0,1,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,4,4,6,4,4,4,4,8,8,8,8,9,9,8,8,8,11,11,10,0,9,9,9,9,9,9,9,0,5,0,1,1,1,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,4,6,6,6,6,4,8,8,8,8,8,9,9,8,8,8,11,11,10,10,8,8,8,9,9,9,5,5,0,0,3,3,1,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,11,11,11,6,11,11,8,8,8,8,8,8,8,8,9,9,9,11,5,8,8,8,8,0,0,0,5,5,5,5,3,3,3,3,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,4,11,11,0,11,11,8,8,8,8,8,8,8,8,9,9,9,5,5,8,8,8,8,0,0,5,5,5,5,5,5,3,3,3,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,4,4,0,0,11,11,8,8,8,8,8,8,8,8,8,8,8,5,5,8,8,8,8,0,0,9,9,5,5,0,0,0,0,0,3,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,4,4,4,3,3,3,3,9,8,8,8,8,8,8,8,8,9,5,8,8,8,1,0,0,0,9,9,9,9,0,0,0,8,0,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,3,4,3,3,3,3,3,9,9,9,8,8,8,8,8,8,9,9,8,8,8,1,1,1,1,1,9,9,9,0,0,8,8,8,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,1,1,1,1,0,5,5,9,8,8,8,8,8,8,8,8,8,9,8,8,1,1,1,1,1,1,9,9,0,0,8,8,8,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,1,1,0,0,5,5,5,3,3,3,8,8,10,10,10,9,9,9,12,12,1,1,1,1,1,9,5,5,0,8,8,8,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,5,5,9,3,9,9,9,10,10,10,10,12,12,12,12,3,3,3,1,9,9,5,5,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,5,9,9,9,9,9,9,8,8,10,12,12,12,12,12,3,3,3,3,9,9,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,9,9,9,9,9,9,8,8,8,8,12,12,12,12,3,3,3,3,6,9,9,1,1,1,1,7,7,3,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,7,7,9,9,9,9,9,9,5,5,1,1,12,12,3,3,3,1,1,6,6,1,1,1,1,1,1,7,3,3,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,7,7,7,7,5,5,1,1,1,1,1,3,3,3,1,1,1,6,2,2,2,1,1,1,1,3,3,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,7,7,7,7,7,7,7,1,1,1,1,3,3,7,7,7,2,2,2,2,2,1,1,0,1,3,3,2,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,2,2,2,2,2,2,0,0,0,2,2,2,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,2,2,2,2,2,2,0,0,1,1,2,2,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,2,2,2,2,2,2,0,0,0,1,3,3,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,2,2,2,2,2,1,0,1,1,1,1,3,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,3,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,2,2,2,2,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,4,4,3,3,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,2,2,2,2,2,1,1,1,3,3,1,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,4,4,4,4,11,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,2,2,2,2,1,1,1,4,3,4,4,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,4,4,4,4,11,11,11,7,7,7,7,7,7,7,7,7,7,7,7,7,2,2,2,2,1,1,1,1,4,4,4,4,4,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,3,3,4,4,11,11,11,11,7,7,7,7,7,7,7,7,7,7,7,7,2,2,2,2,1,1,1,1,1,4,4,4,4,4,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,3,3,4,11,11,11,8,8,8,1,1,7,7,7,7,7,7,7,2,2,2,2,2,2,1,1,1,1,1,4,4,4,4,4,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,3,3,4,11,11,11,8,8,8,8,1,1,1,1,1,1,1,2,2,2,2,2,3,3,1,1,1,1,1,4,4,4,4,4,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,4,11,4,4,4,8,8,8,8,1,1,1,6,1,1,1,1,1,1,6,3,3,3,3,1,1,1,4,4,4,4,4,4,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,4,4,4,4,11,11,6,6,6,6,6,6,6,6,3,3,3,3,4,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,4,4,4,11,11,11,11,11,11,11,4,4,4,4,4,4,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,10,10,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,10,4,4,4,3,3,3,3,3,3,3,3,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  ];
}

/** rabbit_flower (50x50 - AI 생성) */
function makeRabbitFlower(): number[][] {
  return [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,5,1,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,10,10,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,1,1,0,0,0,0,2,2,2,2,2,10,10,10,10,6,6,6,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,1,1,1,0,0,2,2,2,2,2,2,10,10,10,10,10,6,6,1,1,1,1,1,0,12,12,12,12,12,12,12,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,1,1,0,0,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1,1,1,1,8,12,12,12,12,12,12,1,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,1,1,0,2,2,2,2,2,2,2,11,2,2,2,2,1,1,1,7,1,1,1,1,8,8,12,12,12,12,12,1,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,11,11,2,2,2,2,1,1,7,7,8,8,1,1,1,1,1,12,11,5,5,1,1,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,10,11,11,11,2,2,2,4,7,7,8,3,3,8,1,1,1,1,11,11,11,5,1,1,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,9,9,9,2,2,2,2,2,10,10,1,1,11,11,11,2,4,4,8,8,3,3,8,8,1,1,3,6,11,5,5,5,1,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,9,9,9,2,2,11,11,11,10,10,1,1,11,11,2,2,4,4,8,8,3,3,3,3,3,3,3,6,6,3,3,3,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,9,9,9,9,8,11,11,2,2,11,11,1,1,2,2,2,2,2,4,8,8,3,3,3,3,3,3,3,3,3,3,3,3,0,0,0,1,1,0,0,0,0,0,0],
    [0,0,0,0,0,9,9,9,9,8,8,2,2,2,2,2,11,2,2,2,2,2,2,4,4,8,6,3,3,3,3,3,3,3,3,3,3,3,3,0,0,1,1,1,1,0,0,0,0,0],
    [0,0,0,0,0,9,9,9,8,8,8,2,2,2,2,2,2,2,2,2,2,2,4,4,4,6,6,3,3,3,3,3,3,3,3,3,3,3,3,3,0,1,1,1,0,0,0,0,0,0],
    [0,0,0,0,0,9,9,9,9,9,7,2,2,2,10,10,2,2,2,2,2,4,4,4,4,6,6,3,3,3,3,3,3,3,3,3,3,3,3,3,0,1,1,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,9,9,9,9,7,7,2,10,10,10,2,2,2,2,4,4,4,4,6,6,6,5,3,3,3,3,12,12,3,3,3,3,3,3,3,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,7,9,9,8,8,1,1,1,1,2,2,2,4,4,4,4,6,6,6,5,5,5,3,3,12,12,12,12,3,3,3,3,3,3,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,7,7,7,8,1,1,1,1,1,1,7,7,4,4,4,4,6,6,6,5,5,12,12,12,12,12,5,5,5,6,6,3,3,3,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,12,12,7,7,1,1,1,1,1,1,1,7,1,1,4,4,4,6,6,3,12,12,12,12,12,12,12,5,5,5,6,6,3,3,3,3,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,12,12,12,12,1,1,1,1,1,8,8,8,1,1,1,8,8,4,6,3,3,12,12,12,12,12,12,12,12,5,5,5,6,6,3,3,6,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,5,12,12,12,1,1,1,1,8,8,8,8,8,1,8,8,8,6,6,6,3,10,10,12,12,12,12,12,12,12,5,3,3,3,6,6,6,6,0,0,0,0,0,0,0],
    [0,0,0,0,0,5,5,12,12,1,1,1,1,1,1,1,1,1,1,1,8,4,4,6,6,8,10,10,12,5,5,5,12,6,6,6,0,3,3,6,6,6,6,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,5,5,12,1,1,1,1,1,1,1,1,1,1,1,1,8,4,4,8,8,10,10,1,1,5,5,6,6,6,6,6,3,3,3,6,6,6,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,12,12,12,1,1,1,7,1,1,1,1,1,1,1,4,8,8,8,8,8,1,1,1,1,1,6,6,3,6,6,3,3,3,6,6,6,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,12,12,1,1,7,7,1,1,1,1,1,1,4,4,8,8,8,8,8,1,1,1,1,3,6,3,3,6,6,0,3,6,6,6,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,4,4,1,1,1,1,1,1,6,6,4,4,4,4,8,8,3,3,3,3,3,3,3,3,6,10,0,1,1,6,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,12,0,0,4,4,1,1,1,1,1,6,6,6,4,4,4,4,10,10,3,3,6,3,3,3,3,10,10,10,10,5,5,0,0,1,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,12,1,0,4,4,0,1,1,0,0,0,6,4,4,4,8,8,10,10,3,3,6,6,6,6,6,10,10,10,10,1,1,0,1,1,1,1,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,8,8,10,10,10,5,5,6,6,6,6,3,10,10,10,6,5,0,0,1,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,4,4,4,4,4,10,10,5,5,5,5,6,3,3,3,3,6,6,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,1,1,0,0,0,4,4,4,4,4,5,5,5,5,5,5,5,3,3,3,3,6,6,6,5,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,4,4,4,4,4,5,5,5,5,5,5,5,3,3,3,3,6,6,6,1,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,4,4,4,4,4,4,5,5,5,5,5,5,5,3,3,3,3,6,6,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,4,4,4,4,4,4,4,5,5,6,6,5,5,6,3,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,4,6,6,6,6,6,6,6,6,6,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,0,4,0,6,6,6,6,6,6,6,6,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,6,6,6,6,6,6,3,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,6,0,0,6,6,6,6,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  ];
}

/** squirrel_baker (50x50 - AI 생성) */
function makeSquirrelBaker(): number[][] {
  return [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,3,10,10,10,10,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,9,9,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,3,10,1,1,10,1,0,0,0,10,10,0,0,0,2,2,2,0,0,0,0,0,0,5,5,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,1,1,1,1,1,1,0,0,10,10,10,10,10,0,0,0,0,0,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,3,1,1,1,1,0,0,0,0,10,10,10,0,0,0,0,0,0,0,5,0,5,5,0,0,2,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,4,4,1,1,1,0,0,0,0,10,10,10,0,0,0,0,0,0,0,0,5,5,0,5,5,0,0,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,12,12,1,1,4,4,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,1,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,12,12,12,12,1,1,1,1,1,1,1,1,1,1,0,0,5,5,5,5,5,0,0,0,0,0,2,5,0,0,0,0,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,12,12,12,12,1,1,1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,5,5,5,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,12,12,12,1,1,1,1,1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,5,2,2,0,0,0,0,0,7,7,7,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,12,12,12,12,1,1,1,1,1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,5,2,0,0,0,0,7,7,7,7,7,7,7,7,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,12,12,12,1,4,1,1,1,6,6,6,6,6,1,1,1,1,4,4,5,5,10,5,4,4,4,0,0,7,7,7,7,7,7,7,7,7,7,0,0,0,0,0,0],
    [0,0,0,0,0,12,12,12,12,1,4,1,1,6,6,6,9,6,6,6,1,1,4,4,4,5,5,10,10,4,4,4,4,7,7,7,7,7,7,7,7,7,7,7,7,0,0,0,0,0],
    [0,0,0,0,0,4,4,4,4,4,1,1,6,6,6,9,9,6,6,6,6,1,4,4,7,7,7,7,7,4,4,4,7,7,7,7,7,7,7,7,7,7,7,7,7,0,0,0,0,0],
    [0,0,0,0,0,10,4,4,4,4,1,1,6,6,9,9,9,9,9,6,6,6,4,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,10,9,9,9,7,7,0,0,0,0,0],
    [0,0,0,0,0,10,10,1,1,1,1,1,6,9,9,5,5,9,9,6,6,6,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,10,9,10,10,9,10,10,0,0,0,0,0],
    [0,0,0,0,0,10,10,1,1,1,1,1,1,9,5,5,5,5,9,9,6,6,7,7,7,7,7,9,9,7,7,7,7,7,7,7,7,7,9,10,10,10,10,10,10,0,0,0,0,0],
    [0,0,0,0,0,10,10,1,1,1,1,1,1,10,5,5,5,5,9,6,6,1,7,7,7,7,7,9,9,9,7,7,4,4,7,7,7,7,9,9,10,10,10,10,10,0,0,0,0,0],
    [0,0,0,0,0,10,10,1,1,1,1,10,10,10,10,10,10,10,10,10,1,1,1,7,7,7,9,9,9,9,9,7,4,4,7,7,7,7,9,9,10,10,10,10,10,0,0,0,0,0],
    [0,0,0,0,0,10,10,1,1,1,4,10,10,10,10,10,10,10,10,10,10,1,10,10,7,9,9,9,9,9,9,9,4,4,7,7,7,7,7,9,9,10,10,10,0,0,0,0,0,0],
    [0,0,0,0,0,10,10,1,1,1,4,4,4,4,4,4,4,4,4,4,4,9,9,10,10,9,9,9,9,9,9,9,4,4,7,7,7,7,7,9,9,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,10,10,1,1,1,4,4,4,4,4,4,4,4,4,4,4,4,9,10,10,10,9,9,9,9,9,9,4,4,4,7,7,7,7,7,10,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,10,12,1,1,1,1,1,1,1,4,4,4,4,4,4,4,4,4,4,10,10,9,9,9,9,7,7,4,4,4,4,4,7,7,7,10,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,12,12,1,1,1,1,1,1,1,8,8,8,8,8,4,4,4,4,4,10,9,9,9,10,7,7,7,7,4,4,8,8,4,7,7,10,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,12,12,12,1,1,1,1,1,8,8,8,8,8,8,8,8,4,4,4,10,10,10,10,10,7,7,7,7,7,8,8,8,4,7,7,10,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,12,12,12,1,1,1,1,1,8,8,8,8,8,8,8,8,7,7,7,10,10,10,10,7,7,7,7,7,7,8,8,8,4,7,7,10,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,1,1,1,1,1,8,8,2,2,2,2,8,7,7,7,2,2,2,2,7,7,7,7,7,7,7,3,3,3,4,4,10,10,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,10,10,7,10,2,2,2,2,7,7,7,7,7,7,7,7,3,3,4,4,10,10,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,8,8,1,1,1,0,0,0,0,2,2,4,10,10,10,10,10,2,2,2,7,7,7,10,10,7,7,7,4,3,4,10,10,10,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,8,8,1,1,1,0,0,0,0,2,4,4,10,10,10,10,10,10,10,10,7,7,10,10,10,7,7,7,4,4,4,10,10,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,8,8,4,7,7,7,0,0,0,0,4,4,4,10,1,10,10,10,10,10,12,12,10,10,10,7,7,7,4,4,4,0,10,2,2,2,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,4,4,4,7,7,7,0,0,5,5,5,5,5,5,1,1,1,1,1,1,12,12,10,10,4,7,7,7,4,0,0,4,4,4,2,2,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,4,4,4,7,7,7,0,5,5,5,5,5,5,5,5,5,5,1,1,1,12,10,3,3,4,4,4,4,0,0,0,4,4,4,4,2,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,4,4,7,7,0,5,5,5,5,5,5,5,5,5,5,5,9,9,10,10,3,3,3,4,4,4,3,3,4,4,4,4,4,4,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,5,5,5,5,5,5,5,5,5,5,9,9,10,10,0,3,3,3,3,3,3,3,4,4,4,4,4,4,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,5,5,5,5,5,5,5,5,9,10,10,10,0,0,0,0,0,0,3,7,7,11,11,4,4,4,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,5,5,5,5,5,9,9,10,0,0,0,0,0,0,0,7,7,7,7,11,11,4,4,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,11,11,11,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  ];
}

/** redpanda_study (50x50 - AI 생성) */
function makeRedpandaStudy(): number[][] {
  return [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,2,2,2,2,2,2,2,2,2,2,2,2,0,0,0,0,0,0,0,7,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,11,2,2,2,2,2,2,2,2,2,2,2,6,0,0,0,0,0,0,7,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,6,11,11,2,0,0,0,0,0,0,2,2,2,2,6,6,0,0,0,0,0,7,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,11,11,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,0,0,0,0,7,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,0,0,0,0,7,7,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,3,3,0,0,0,0,0,0,0,3,7,7,6,6,2,2,2,0,0,6,6,6,7,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,3,3,8,8,8,8,8,8,3,3,3,7,7,6,6,2,2,2,0,6,6,6,7,6,6,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,7,7,7,8,8,8,8,8,8,8,8,8,3,7,7,11,11,6,6,2,2,0,0,6,7,7,6,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,8,8,8,8,8,8,8,8,8,8,8,8,8,11,11,11,2,2,2,2,0,2,2,5,5,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,9,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,4,11,2,2,2,2,0,2,2,5,5,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,4,4,2,2,2,6,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,1,1,2,6,6,6,6,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,8,8,8,8,8,8,8,8,8,8,8,8,8,8,1,1,1,6,6,6,6,6,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,4,8,8,8,8,8,8,8,8,8,8,8,8,8,8,1,1,6,6,12,12,12,10,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,4,4,3,3,3,6,8,8,8,8,8,8,8,8,8,8,1,1,6,6,12,12,12,10,10,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,3,3,3,3,6,6,8,8,8,9,9,9,8,8,1,1,1,1,6,6,12,12,10,10,10,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,5,5,5,0,4,3,3,3,3,3,6,6,6,8,2,2,9,9,9,1,1,1,1,1,4,6,6,12,12,12,12,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,5,5,5,5,5,0,0,0,3,3,3,11,6,6,6,5,2,9,9,9,3,3,8,8,8,4,4,4,1,1,12,12,12,10,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,5,5,5,5,5,5,0,0,3,3,11,11,6,5,5,5,5,5,3,3,3,5,8,8,8,1,1,1,1,1,12,12,10,12,12,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,5,5,5,5,5,0,0,0,3,6,6,6,5,5,5,5,5,3,3,3,5,5,8,8,1,1,1,1,1,1,12,10,12,12,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,5,0,0,0,0,6,6,6,6,5,5,5,5,5,2,3,3,3,3,3,3,1,1,1,1,1,1,12,10,12,12,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,5,5,0,0,5,5,6,6,6,6,6,6,2,2,2,2,3,3,3,3,3,3,1,1,1,1,12,12,10,12,12,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,5,5,5,5,5,6,6,6,6,6,6,6,6,2,2,3,3,3,3,3,3,3,1,1,1,1,12,12,10,12,12,12,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,5,6,6,6,6,6,2,2,6,6,6,10,3,3,3,3,3,3,3,1,1,1,1,12,12,10,12,12,12,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,5,5,5,6,2,6,6,6,2,2,2,6,10,10,2,3,3,3,3,3,9,3,1,1,1,12,12,10,12,12,12,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,6,6,2,2,2,2,10,2,2,9,3,3,3,9,9,3,1,1,1,12,10,12,12,12,12,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,2,2,11,2,2,2,2,2,2,2,6,6,5,2,2,2,2,2,2,9,9,3,9,9,9,8,1,1,1,12,10,12,12,12,12,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,2,2,2,2,11,11,2,2,2,7,7,7,7,5,5,5,5,2,11,11,2,9,9,9,9,9,8,8,1,1,1,12,12,10,12,12,12,0,0,0,0,0,0],
    [0,0,0,0,0,0,2,2,2,2,2,11,11,4,4,4,4,7,7,7,5,5,5,5,11,11,11,2,2,9,9,9,8,8,8,1,1,1,1,12,10,12,12,12,0,0,0,0,0,0],
    [0,0,0,0,0,0,9,9,2,2,11,11,11,11,4,4,4,4,4,4,4,4,4,4,11,11,11,11,2,2,9,9,8,8,3,3,1,1,1,12,10,12,12,12,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,9,9,9,11,11,11,11,11,11,11,11,4,4,4,4,4,11,4,11,11,11,9,9,9,9,9,8,3,3,1,1,4,12,10,12,12,12,12,0,0,0,0,0],
    [0,0,0,0,0,0,0,9,9,0,0,11,11,11,11,11,11,11,11,11,11,11,4,4,11,11,9,9,9,9,9,9,9,3,3,3,1,4,4,12,10,12,12,12,12,0,0,0,0,0],
    [0,0,0,0,0,0,0,9,9,0,0,0,0,0,11,11,11,11,11,11,11,4,4,4,9,9,9,9,9,9,9,9,9,9,3,3,3,4,4,12,10,12,12,12,10,0,0,0,0,0],
    [0,0,0,0,0,0,0,9,9,0,0,0,0,0,11,11,0,3,3,3,9,9,4,9,9,9,9,9,9,9,9,9,9,3,3,3,4,4,4,12,10,12,12,10,10,0,0,0,0,0],
    [0,0,0,0,0,0,0,9,9,0,0,0,0,0,0,0,0,3,3,3,9,9,9,9,9,9,9,9,9,9,9,9,9,3,8,8,4,4,4,12,10,10,10,10,10,0,0,0,0,0],
    [0,0,0,0,0,0,0,9,9,0,0,0,0,0,0,0,0,0,3,9,9,9,9,9,9,3,3,9,9,9,9,9,9,9,8,8,8,4,4,12,12,12,10,10,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,9,9,0,0,0,0,0,0,0,0,0,9,9,9,6,6,11,11,3,3,9,9,9,9,9,9,9,9,3,3,3,4,12,12,12,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,11,0,3,3,9,0,0,9,9,9,9,9,9,3,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,11,11,0,0,0,0,0,0,0,9,9,9,9,9,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  ];
}

/** terrarium_deer (50x50 - AI 생성) */
function makeTerrariumDeer(): number[][] {
  return [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,9,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,9,9,9,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,9,9,9,9,9,9,9,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,9,9,10,10,10,9,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,9,9,9,10,10,10,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,9,9,9,9,9,9,9,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,9,9,1,1,9,9,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,1,1,1,1,1,1,1,0,0,0,0,12,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,12,12,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,3,1,1,1,5,5,5,1,11,11,0,0,12,9,9,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,1,1,1,5,5,5,5,5,11,11,0,0,12,12,9,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,5,5,5,5,5,5,5,5,5,11,0,0,12,12,12,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,5,5,5,5,5,5,5,5,5,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,2,2,4,0,0,0,0,0,5,5,5,5,5,5,5,5,5,3,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,0,0,0,1,1,5,3,5,3,5,5,5,5,3,3,3,10,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,1,1,1,1,3,3,3,3,3,5,5,5,3,3,10,10,10,10,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,0,12,12,3,7,7,7,9,9,9,10,10,10,1,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,9,1,1,1,1,12,12,12,12,7,7,9,9,9,9,8,8,8,1,1,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,1,9,9,9,0,0,1,12,12,12,12,12,9,9,9,9,9,8,8,8,8,8,10,10,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,9,9,0,8,12,12,12,12,12,2,1,9,9,9,8,8,8,8,8,8,8,3,3,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,8,8,12,2,2,2,2,1,1,1,9,8,8,8,8,8,8,8,3,3,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,1,1,1,1,8,8,8,2,2,2,2,2,1,1,1,1,1,8,8,8,11,8,8,3,3,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,1,1,1,8,8,8,8,2,2,2,2,2,5,1,1,1,5,8,8,5,11,11,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,1,1,1,1,8,8,10,10,2,2,2,5,5,1,5,5,5,10,10,5,5,11,1,3,3,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,1,1,1,1,1,1,10,10,10,2,5,5,5,5,5,5,5,6,10,5,5,5,1,1,3,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,3,1,10,10,1,1,10,10,10,5,5,5,6,6,6,5,5,6,6,5,5,5,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,3,10,10,10,10,10,10,10,10,3,5,6,6,6,6,5,5,5,5,6,11,11,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,10,10,10,10,10,10,12,12,11,11,6,6,5,5,5,6,6,11,11,11,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,10,3,10,2,10,2,12,12,2,11,11,2,5,5,5,5,2,2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,10,10,0,3,3,3,3,3,2,2,2,2,2,2,2,2,2,2,2,2,2,5,2,2,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,10,10,12,0,3,3,3,3,4,2,4,4,4,4,4,4,2,2,2,2,2,12,12,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,10,12,12,0,3,3,3,3,4,4,2,2,4,4,4,4,4,4,4,4,4,12,12,3,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,12,12,0,0,3,3,3,3,4,2,2,4,4,4,4,4,4,2,4,4,3,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,2,2,2,4,4,4,4,4,2,2,3,3,10,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,10,2,2,2,2,2,2,2,2,2,2,3,10,10,10,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,10,10,10,3,2,2,2,3,3,3,3,3,10,10,3,3,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,10,10,3,3,3,3,3,3,3,3,10,10,3,3,0,9,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,3,3,3,7,7,3,3,3,3,3,3,3,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,10,10,10,10,10,10,3,3,3,3,12,12,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,10,10,10,10,10,10,0,0,0,12,12,12,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,12,12,12,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  ];
}

/* ── 신규 도안 색상 팔레트 ── */
const DUCK_BATH_COLORS    = { 1: '#FFD700', 2: '#FF8C00', 3: '#87CEEB', 4: '#F5A0C0', 5: '#FFFFFF' } as Record<number,string>;
const CAT_KB_COLORS       = { 1: '#FFA500', 2: '#FFD580', 3: '#D8D8EC', 4: '#B0B0CC', 5: '#FF69B4' } as Record<number,string>;
const CAT_ICE_COLORS      = { 1: '#FFA500', 2: '#FFE4B5', 3: '#1A1A1A', 4: '#F5DEB3', 5: '#FF69B4', 6: '#A8D8EA' } as Record<number,string>;
const OTTER_DONUT_COLORS  = { 1: '#8B5E3C', 2: '#DEB887', 3: '#FF69B4', 4: '#87CEEB', 5: '#FF6347', 6: '#FFFACD' } as Record<number,string>;
const PEARL_GIRL_COLORS   = { 1: '#FFDBB4', 2: '#4169E1', 3: '#F0EAD6', 4: '#1A1A1A', 5: '#D4A8FF', 6: '#E8E8FF', 7: '#5B8DD9' } as Record<number,string>;
const MONA_CAT_COLORS     = { 1: '#FFA500', 2: '#FFE4B5', 3: '#6B4C2A', 4: '#228B22', 5: '#4682B4', 6: '#1A1A1A', 7: '#C8A06A' } as Record<number,string>;
const STARRY_CAT_COLORS   = { 1: '#1A2472', 2: '#3B5BDB', 3: '#FFD700', 4: '#E65C00', 5: '#4B0082', 6: '#8B0000', 7: '#111111' } as Record<number,string>;
const SCREAM_HAM_COLORS   = { 1: '#FF8C00', 2: '#FFD580', 3: '#FF4500', 4: '#1A0A6E', 5: '#8B4513', 6: '#FAEBD7', 7: '#FF6347' } as Record<number,string>;
const OTTER_CEREAL_COLORS = { 1: '#8B5E3C', 2: '#DEB887', 3: '#F5F5F5', 4: '#FF69B4', 5: '#7EC8E3', 6: '#F5DEB3', 7: '#FFD700' } as Record<number,string>;
const CAT_MILK_COLORS     = { 1: '#F5F5F5', 2: '#4169E1', 3: '#F5DEB3', 4: '#FFFEF0', 5: '#1A1A1A', 6: '#FFB6C1', 7: '#DEB887' } as Record<number,string>;
const HAM_CAMP_COLORS     = { 1: '#FFB347', 2: '#FFDEAD', 3: '#FF6347', 4: '#E8C49A', 5: '#2C3E70', 6: '#FDD835', 7: '#3A7D3A', 8: '#A0C8E0' } as Record<number,string>;
const BUNNY_COFFEE_COLORS = { 1: '#7EB8D8', 2: '#B8D8F0', 3: '#8B5E3C', 4: '#F2C4A0', 5: '#D48060', 6: '#FFF8E7', 7: '#F4B8B8' } as Record<number,string>;
const HAM_RAMEN_COLORS    = { 1: '#FFA500', 2: '#FFE4B5', 3: '#F5F5F5', 4: '#E63900', 5: '#FFD700', 6: '#FF69B4', 7: '#4169E1' } as Record<number,string>;
const HAM_HARVEST_COLORS  = { 1: '#FFA500', 2: '#DEB887', 3: '#DAA520', 4: '#F4A460', 5: '#FFD700', 6: '#FF8C00', 7: '#FF9EB5' } as Record<number,string>;
const KLIMT_KISS_COLORS   = { 1: '#FFD700', 2: '#FFA500', 3: '#3B1F0A', 4: '#F4A460', 5: '#FF69B4', 6: '#4169E1', 7: '#FFE4B5', 8: '#8B4513' } as Record<number,string>;
const REDPANDA_ST_COLORS  = { 1: '#C0392B', 2: '#F0D5A0', 3: '#2C3E50', 4: '#FFB6C1', 5: '#7FBFBF', 6: '#F0F0E0', 7: '#E8C4A0' } as Record<number,string>;
const SQ_BAKER_COLORS     = { 1: '#C8722A', 2: '#F5C28A', 3: '#FFFFFF', 4: '#DEB887', 5: '#8B4513', 6: '#FF6347', 7: '#C8965A' } as Record<number,string>;
const TERRARIUM_COLORS    = { 1: '#D4B0C8', 2: '#90C8A0', 3: '#7BBFB0', 4: '#C8A870', 5: '#9060B0', 6: '#A8D8B4', 7: '#A0C8E0' } as Record<number,string>;
const SKY_WHALE_COLORS    = { 1: '#7B68EE', 2: '#B0A0FF', 3: '#1A1A4E', 4: '#FDD835', 5: '#2C3E50', 6: '#3A6090', 7: '#F0F0FF', 8: '#5833A0' } as Record<number,string>;
const RACCOON_FISH_COLORS = { 1: '#9B9B9B', 2: '#F0F0F0', 3: '#1A1A2E', 4: '#8B6914', 5: '#FDD835', 6: '#6A5ACD', 7: '#1A4A7A', 8: '#7A4A20' } as Record<number,string>;
const REDPANDA_BK_COLORS  = { 1: '#C0392B', 2: '#F0C880', 3: '#C8A46E', 4: '#2C3E50', 5: '#2C4080', 6: '#FDD835', 7: '#3490C8', 8: '#E8D0A0' } as Record<number,string>;

/* ── 신규 AI 도안 ── */

/** 고무오리 거품 욕조 (20×20) */
function makeDuckBath(): number[][] {
  const S = 20;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 욕조 본체
      if (r >= 13 && r < 20) {
        if (c === 0 || c === 19) return 4;
        if (r === 13) return 4;
        if (c >= 1 && c <= 18) return r < 16 ? 3 : 4;
        return 0;
      }
      // 욕조 가장자리 (rim)
      if (r === 12 && c >= 1 && c <= 18) return 4;
      // 오리 몸통
      const bd = Math.sqrt((x - 9) ** 2 + (y - 9) ** 2);
      if (bd < 3.8) return bd < 1.5 ? 2 : 1;
      // 오리 머리
      const hd = Math.sqrt((x - 11.5) ** 2 + (y - 6.5) ** 2);
      if (hd < 2.5) return 1;
      // 부리
      if (hd < 3.2 && x > 13 && y > 6 && y < 8) return 2;
      // 눈
      if (Math.sqrt((x - 12) ** 2 + (y - 5.8) ** 2) < 0.5) return 3;
      // 거품
      const bubbles: [number, number, number][] = [
        [3, 3, 1.2], [7, 2, 1], [14, 1.5, 1.3], [17, 4, 1], [2, 7, 0.9],
        [16, 7, 1.1], [5, 11, 0.8], [15, 10.5, 0.9],
      ];
      for (const [bx, by, br] of bubbles) {
        if (Math.sqrt((x - bx) ** 2 + (y - by) ** 2) < br) return 5;
      }
      return 0;
    })
  );
}

/** 고양이 키보드 낮잠 (20×20) */
function makeCatKeyboard(): number[][] {
  const S = 20;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 키보드 전체
      if (r >= 9) {
        const kRow = (r - 9) % 2;
        const kCol = c % 3;
        if (kRow === 0 && kCol === 0) return 4;
        return 3;
      }
      // 고양이 몸통 (키보드 위)
      const bd = Math.sqrt((x - 9) ** 2 + (y - 6.5) ** 2);
      if (bd < 4.5) {
        if (bd < 2) return 2;
        return 1;
      }
      // 고양이 머리
      const hd = Math.sqrt((x - 12) ** 2 + (y - 4.5) ** 2);
      if (hd < 3) return 1;
      // 귀
      if (pip(x, y, [[10, 1], [11.5, 3.5], [13, 1]])) return 1;
      if (pip(x, y, [[10.5, 1.3], [11.5, 3], [12.5, 1.3]])) return 2;
      // 꼬리
      if (r >= 5 && r <= 9 && c >= 15 && c <= 17) {
        const td = Math.sqrt((x - 16) ** 2 + (y - 7) ** 2);
        if (td < 2) return 1;
      }
      // 눈 (감은 눈 - 반원)
      if (r === 4 && (c === 11 || c === 12 || c === 13 || c === 14)) return 4;
      // 코
      if (Math.sqrt((x - 12.5) ** 2 + (y - 5.5) ** 2) < 0.5) return 5;
      return 0;
    })
  );
}

/** 선글라스 고양이 아이스크림 (25×25) */
function makeCatIcecream(): number[][] {
  const S = 25, cx = 12.5;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 아이스크림 스쿱
      const sd = Math.sqrt((x - cx) ** 2 + (y - 17) ** 2);
      if (sd < 4.5) return sd < 2 ? 6 : 5;
      // 콘
      if (pip(x, y, [[8, 21], [17, 21], [12.5, 25]])) return 4;
      // 고양이 얼굴 + 귀
      const hd = Math.sqrt((x - cx) ** 2 + (y - 10) ** 2);
      if (hd < 6) {
        // 선글라스
        if (r >= 8 && r <= 10 && c >= 7 && c <= 11) return 3;
        if (r >= 8 && r <= 10 && c >= 13 && c <= 17) return 3;
        if (r === 9 && c >= 12 && c <= 13) return 3;
        // 코
        if (Math.sqrt((x - cx) ** 2 + (y - 13) ** 2) < 0.8) return 3;
        // 볼터치
        if (Math.sqrt((x - 9) ** 2 + (y - 12) ** 2) < 1.5) return 5;
        if (Math.sqrt((x - 16) ** 2 + (y - 12) ** 2) < 1.5) return 5;
        return hd < 3 ? 2 : 1;
      }
      // 귀
      if (pip(x, y, [[7, 2], [9, 6], [11, 2]])) return 1;
      if (pip(x, y, [[14, 2], [16, 6], [18, 2]])) return 1;
      return 0;
    })
  );
}

/** 수달 도넛 튜브 (25×25) */
function makeOtterDonut(): number[][] {
  const S = 25, cx = 12.5, cy = 14;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 물 배경
      if (r >= 19) return 4;
      // 도넛 튜브 (링 형태)
      const dd = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dd >= 7 && dd <= 10) return 3;
      // 수달 몸통
      const bd = Math.sqrt((x - cx) ** 2 + (y - 12) ** 2);
      if (bd < 5) return bd < 2.5 ? 2 : 1;
      // 수달 머리
      const hd = Math.sqrt((x - cx) ** 2 + (y - 7.5) ** 2);
      if (hd < 3.5) return 1;
      // 귀
      if (Math.sqrt((x - 10) ** 2 + (y - 5) ** 2) < 1.3) return 1;
      if (Math.sqrt((x - 15) ** 2 + (y - 5) ** 2) < 1.3) return 1;
      // 눈
      if (Math.sqrt((x - 11) ** 2 + (y - 7) ** 2) < 0.7) return 3;
      if (Math.sqrt((x - 14) ** 2 + (y - 7) ** 2) < 0.7) return 3;
      // 코
      if (Math.sqrt((x - cx) ** 2 + (y - 9) ** 2) < 0.8) return 2;
      // 음료
      if (r >= 8 && r <= 13 && c >= 17 && c <= 20) {
        if (r === 8) return 6;
        return 5;
      }
      return 0;
    })
  );
}

/** 진주 귀걸이 소녀 카와이 (30×30) */
function makePearlGirl(): number[][] {
  const S = 30, cx = 15, cy = 14;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 배경
      if (r < 5) return 7;
      // 머리카락 (뒤)
      const hd = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (hd < 11) {
        // 두건/헤드피스
        if (y < cy - 3) return 3;
        // 눈
        if (Math.sqrt((x - 11.5) ** 2 + (y - 13) ** 2) < 1.5) return 4;
        if (Math.sqrt((x - 18.5) ** 2 + (y - 13) ** 2) < 1.5) return 4;
        // 코
        if (Math.sqrt((x - cx) ** 2 + (y - 16) ** 2) < 0.7) return 4;
        // 입술
        if (y >= 17.5 && y <= 18.5 && x >= cx - 2 && x <= cx + 2) return 5;
        // 볼터치
        if (Math.sqrt((x - 10) ** 2 + (y - 16) ** 2) < 2) return 5;
        if (Math.sqrt((x - 20) ** 2 + (y - 16) ** 2) < 2) return 5;
        return hd < 8 ? 1 : 4;
      }
      // 옷깃/스카프
      if (r >= 23 && r < 30 && x >= 6 && x <= 24) {
        if (x < cx - 1 || x > cx + 1) return 2;
        return 3;
      }
      // 진주 귀걸이
      if (Math.sqrt((x - 5) ** 2 + (y - 16) ** 2) < 1.2) return 6;
      if (Math.sqrt((x - 25) ** 2 + (y - 16) ** 2) < 1.2) return 6;
      return 0;
    })
  );
}

/** 모나리자 고양이 (30×30) */
function makeMonaCat(): number[][] {
  const S = 30, cx = 15;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 배경 (녹색 풍경 + 파란 하늘)
      if (r < 8) return r < 4 ? 5 : 4;
      if (r >= 8 && r < 14 && (c < 4 || c >= 22)) return 4;
      // 고양이 얼굴
      const hd = Math.sqrt((x - cx) ** 2 + (y - 15) ** 2);
      if (hd < 8) {
        // 귀
        if (pip(x, y, [[10, 7], [12, 11], [8, 11]])) return 1;
        if (pip(x, y, [[20, 7], [22, 11], [18, 11]])) return 1;
        // 눈
        if (Math.sqrt((x - 12) ** 2 + (y - 14) ** 2) < 1.3) return 6;
        if (Math.sqrt((x - 18) ** 2 + (y - 14) ** 2) < 1.3) return 6;
        // 코
        if (Math.sqrt((x - cx) ** 2 + (y - 17) ** 2) < 0.8) return 3;
        // 수염
        if (r === 17 && ((c >= 7 && c <= 11) || (c >= 19 && c <= 23))) return 6;
        return hd < 5 ? 2 : 1;
      }
      // 드레스/상체
      if (r >= 23 && r < 30) {
        if (pip(x, y, [[5, 23], [25, 23], [28, 30], [2, 30]])) return 7;
        return 0;
      }
      // 배경 산
      if (r >= 8 && r < 14) return 4;
      return 0;
    })
  );
}

/** 별이 빛나는 밤 + 고양이 (30×30) */
function makeStarryCat(): number[][] {
  const S = 30;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 마을 지붕 (아래쪽)
      if (r >= 22) return r >= 26 ? 7 : 6;
      // 탑
      if (c >= 2 && c <= 4 && r >= 14 && r < 22) return 7;
      if (c === 3 && r >= 10 && r < 14) return 7;
      // 고양이 실루엣 (지붕 위)
      const cd = Math.sqrt((x - 22) ** 2 + (y - 19) ** 2);
      if (cd < 3.5) return 7;
      if (pip(x, y, [[20, 15], [21, 19], [23, 19], [24, 15]])) return 7;
      // 고양이 귀
      if (pip(x, y, [[19, 15], [20, 17], [21, 15]])) return 7;
      if (pip(x, y, [[23, 15], [24, 17], [25, 15]])) return 7;
      // 별 소용돌이 하늘
      const swirl = Math.sin((x - y) * 0.7 + r * 0.3) + Math.cos((x + y) * 0.5);
      const stars: [number, number][] = [
        [5, 3], [12, 2], [18, 4], [25, 2], [8, 8], [22, 6], [15, 10], [28, 9],
        [4, 14], [19, 13], [26, 16], [10, 18],
      ];
      for (const [sx, sy] of stars) {
        if (Math.sqrt((x - sx) ** 2 + (y - sy) ** 2) < 1) return 3;
      }
      // 달
      if (Math.sqrt((x - 24) ** 2 + (y - 5) ** 2) < 3) return 3;
      if (r < 22) return swirl > 0.5 ? 1 : swirl > -0.3 ? 2 : 5;
      return 0;
    })
  );
}

/** 절규 패러디 햄스터 (30×30) */
function makeScreamHamster(): number[][] {
  const S = 30, cx = 15;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 배경 파도
      const wave = Math.sin(x * 0.6 + r * 0.2) * 2;
      if (r < 10) return wave > 0 ? 3 : 7;
      if (r >= 10 && r < 17) return wave > 0 ? 7 : 4;
      // 다리 (배경)
      if (r >= 20 && r < 26 && (c < 3 || c >= 27)) return 5;
      // 햄스터 몸통
      const bd = Math.sqrt((x - cx) ** 2 + (y - 22) ** 2);
      if (bd < 5) return bd < 2.5 ? 2 : 1;
      // 햄스터 머리
      const hd = Math.sqrt((x - cx) ** 2 + (y - 15) ** 2);
      if (hd < 5.5) {
        // 눈 (공포에 질린 큰 눈)
        if (Math.sqrt((x - 12) ** 2 + (y - 14) ** 2) < 2) return 6;
        if (Math.sqrt((x - 18) ** 2 + (y - 14) ** 2) < 2) return 6;
        // 입 (ㅇ 모양)
        const md = Math.sqrt((x - cx) ** 2 + (y - 17.5) ** 2);
        if (md >= 1.5 && md <= 2.5) return 6;
        if (md < 1.5) return 6;
        // 손으로 얼굴 감싸기
        if (r >= 15 && r <= 17 && (c >= 8 && c <= 11)) return 1;
        if (r >= 15 && r <= 17 && (c >= 19 && c <= 22)) return 1;
        return hd < 3.5 ? 2 : 1;
      }
      return 0;
    })
  );
}

/** 수달 시리얼 그릇 (25×25) */
function makeOtterCereal(): number[][] {
  const S = 25, cx = 12.5, cy = 15;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 그릇
      if (pip(x, y, [[3, 14], [22, 14], [24, 24], [1, 24]])) {
        if (r >= 15 && r < 23 && c >= 2 && c <= 22) {
          // 우유
          if (r >= 16) return 3;
        }
        return 6;
      }
      // 그릇 테두리
      if (r === 14 && c >= 3 && c <= 21) return 6;
      // 수달
      const bd = Math.sqrt((x - cx) ** 2 + (y - 11) ** 2);
      if (bd < 4.5) return bd < 2 ? 2 : 1;
      const hd = Math.sqrt((x - cx) ** 2 + (y - 7) ** 2);
      if (hd < 3) return 1;
      if (Math.sqrt((x - 10) ** 2 + (y - 5.5) ** 2) < 1) return 1;
      if (Math.sqrt((x - 15) ** 2 + (y - 5.5) ** 2) < 1) return 1;
      if (Math.sqrt((x - 11) ** 2 + (y - 6.8) ** 2) < 0.6) return 5;
      if (Math.sqrt((x - 14) ** 2 + (y - 6.8) ** 2) < 0.6) return 5;
      if (Math.sqrt((x - cx) ** 2 + (y - 8.5) ** 2) < 0.6) return 3;
      // 시리얼 링
      const rings: [number, number, number][] = [
        [5, 17, 4], [9, 16, 5], [14, 17, 4], [18, 16, 5], [7, 20, 7],
        [12, 21, 4], [17, 20, 5], [20, 22, 4],
      ];
      for (const [rx, ry, rc] of rings) {
        const rd = Math.sqrt((x - rx) ** 2 + (y - ry) ** 2);
        if (rd >= 0.8 && rd <= 1.5) return rc;
      }
      return 0;
    })
  );
}

/** 우유 따르는 소녀 고양이 (25×25) */
function makeCatMilkmaid(): number[][] {
  const S = 25, cx = 13;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 배경 테이블 + 음식
      if (r >= 20) return 7;
      // 항아리 (들고 있는)
      if (c >= 16 && c <= 19 && r >= 11 && r <= 17) {
        if (r === 11) return 4;
        return 7;
      }
      // 우유 줄기
      if (c >= 14 && c <= 15 && r >= 14 && r <= 20) return 4;
      // 그릇
      if (r >= 18 && r <= 20 && c >= 9 && c <= 15) return 6;
      // 고양이 드레스
      if (pip(x, y, [[6, 17], [20, 17], [22, 25], [4, 25]])) return 2;
      // 앞치마
      if (pip(x, y, [[9, 17], [16, 17], [17, 24], [8, 24]])) return 3;
      // 고양이 몸통/머리
      const hd = Math.sqrt((x - cx) ** 2 + (y - 10) ** 2);
      if (hd < 5.5) {
        if (Math.sqrt((x - 11) ** 2 + (y - 9) ** 2) < 0.8) return 5;
        if (Math.sqrt((x - 15) ** 2 + (y - 9) ** 2) < 0.8) return 5;
        if (Math.sqrt((x - cx) ** 2 + (y - 11) ** 2) < 0.7) return 6;
        return hd < 3 ? 1 : 1;
      }
      // 귀
      if (pip(x, y, [[9, 4], [11, 7], [7, 7]])) return 1;
      if (pip(x, y, [[15, 4], [17, 7], [19, 4]])) return 1;
      // 두건
      if (r < 8 && hd < 7) return 2;
      return 0;
    })
  );
}

/** 햄스터 에어팟 케이스 캠핑 (30×30) */
function makeHamsterCamping(): number[][] {
  const S = 30, cx = 15;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 밤하늘 배경
      if (r < 5) {
        const stars: [number,number][] = [[3,2],[8,1],[15,3],[22,1],[27,3],[5,4],[12,4],[20,4],[25,4]];
        for (const [sx,sy] of stars) {
          if (Math.sqrt((x-sx)**2+(y-sy)**2) < 0.6) return 6;
        }
        return 5;
      }
      // 달
      if (Math.sqrt((x-24)**2+(y-4)**2) < 2) return 6;
      // 풀/식물
      if (r >= 25 && r < 30) return 7;
      // 에어팟 케이스 형태
      if (pip(x, y, [[5,8],[25,8],[27,26],[3,26]])) {
        const inside = r >= 9 && r <= 25 && c >= 5 && c <= 25;
        if (!inside) return 4;
        // 두 칸막이
        if (c >= 13 && c <= 16 && r >= 9 && r <= 13) return 4;
        // 왼쪽 햄스터
        const lhd = Math.sqrt((x-9)**2+(y-18)**2);
        if (lhd < 4) return lhd < 2 ? 2 : 1;
        if (Math.sqrt((x-9)**2+(y-14)**2) < 2.5) return 1;
        if (Math.sqrt((x-7.5)**2+(y-12.5)**2) < 1) return 1;
        if (Math.sqrt((x-10.5)**2+(y-12.5)**2) < 1) return 1;
        // 오른쪽 햄스터
        const rhd = Math.sqrt((x-21)**2+(y-18)**2);
        if (rhd < 4) return rhd < 2 ? 2 : 1;
        if (Math.sqrt((x-21)**2+(y-14)**2) < 2.5) return 1;
        if (Math.sqrt((x-19.5)**2+(y-12.5)**2) < 1) return 1;
        if (Math.sqrt((x-22.5)**2+(y-12.5)**2) < 1) return 1;
        // 모닥불
        const fbase = r >= 20 && r <= 23 && c >= 13 && c <= 17;
        if (fbase) {
          if (r >= 21 && r <= 23 && c >= 14 && c <= 16) return 3;
          if (r === 20 && c >= 14 && c <= 16) return 6;
          return 8;
        }
        return 8;
      }
      return 0;
    })
  );
}

/** 토끼 커피잔 (25×25) */
function makeBunnyCoffee(): number[][] {
  const S = 25, cx = 12.5;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 받침대
      if (r >= 22 && r <= 23 && c >= 4 && c <= 20) return 5;
      // 손잡이
      if (r >= 14 && r <= 19 && c >= 19 && c <= 22) {
        const hd = Math.sqrt((x-19)**2+(y-16.5)**2);
        if (hd >= 2.5 && hd <= 4) return 5;
      }
      // 컵 몸통
      if (pip(x, y, [[5,11],[20,11],[22,22],[3,22]])) {
        if (r < 14) return 4; // 커피
        // 커피 표면 라떼아트
        if (r >= 11 && r <= 13) {
          const ld = Math.sqrt((x-cx)**2+(y-12)**2);
          if (ld < 2) return 6;
          return 3;
        }
        return 4;
      }
      // 컵 테두리
      if (r === 11 && c >= 5 && c <= 19) return 5;
      // 토끼 몸통
      const bd = Math.sqrt((x-cx)**2+(y-17)**2);
      if (bd < 3.5) return bd < 1.5 ? 2 : 1;
      // 토끼 머리
      const hd = Math.sqrt((x-cx)**2+(y-13)**2);
      if (hd < 2.8) return 1;
      // 귀
      if (r >= 7 && r <= 12 && c >= 10 && c <= 11) return r < 9 ? 7 : 1;
      if (r >= 7 && r <= 12 && c >= 13 && c <= 14) return r < 9 ? 7 : 1;
      // 눈
      if (Math.sqrt((x-11.5)**2+(y-12.5)**2) < 0.6) return 4;
      if (Math.sqrt((x-13.5)**2+(y-12.5)**2) < 0.6) return 4;
      return 0;
    })
  );
}

/** 햄스터 컵라면 (25×25) */
function makeHamsterRamen(): number[][] {
  const S = 25;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 컵 몸통 (사다리꼴)
      if (pip(x, y, [[3,12],[22,12],[24,24],[1,24]])) {
        if (r >= 13 && r <= 16) return 4; // 빨간 라벨
        if (r >= 17 && r <= 18) return 3; // 흰 부분
        if (r >= 19 && r <= 20) return 4; // 라벨 하단
        if (r > 20) return 5; // 누들
        return 3;
      }
      // 컵 뚜껑 (반 열린)
      if (r >= 8 && r <= 12 && c >= 2 && c <= 21) {
        if (r === 12) return 7;
        return r < 11 ? 6 : 3;
      }
      // 누들 (컵 위로 나온)
      if (r >= 9 && r <= 13 && c >= 4 && c <= 20) {
        const nx = (c % 3), ny = (r % 2);
        if (nx === 1 && ny === 0) return 5;
      }
      // 햄스터 얼굴
      const hd = Math.sqrt((x-12.5)**2+(y-7)**2);
      if (hd < 4.5) {
        if (Math.sqrt((x-10.5)**2+(y-6)**2) < 0.7) return 6;
        if (Math.sqrt((x-14.5)**2+(y-6)**2) < 0.7) return 6;
        if (Math.sqrt((x-12.5)**2+(y-8)**2) < 0.6) return 6;
        if (Math.sqrt((x-10)**2+(y-7.5)**2) < 1) return 7;
        if (Math.sqrt((x-15)**2+(y-7.5)**2) < 1) return 7;
        return hd < 2.5 ? 2 : 1;
      }
      // 귀
      if (Math.sqrt((x-9)**2+(y-3)**2) < 1.5) return 1;
      if (Math.sqrt((x-16)**2+(y-3)**2) < 1.5) return 1;
      // 발
      if (r >= 10 && r <= 12 && (c >= 5 && c <= 7)) return 1;
      if (r >= 10 && r <= 12 && (c >= 17 && c <= 19)) return 1;
      return 0;
    })
  );
}

/** 햄스터 세 마리 밀밭 (25×25) */
function makeHamsterHarvest(): number[][] {
  const S = 25;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 하늘/태양
      if (r < 6) {
        if (Math.sqrt((x-12.5)**2+(y-1)**2) < 3) return 6;
        return r < 3 ? 6 : 3;
      }
      // 밀밭 배경
      if (r >= 18) return 4;
      if (r >= 14 && r < 18) {
        const wv = (c + r) % 3 === 0 ? 5 : 3;
        return wv;
      }
      // 세 햄스터 (나란히)
      const positions: [number, number][] = [[6, 12], [12.5, 11], [19, 12]];
      for (const [px, py] of positions) {
        const bd = Math.sqrt((x-px)**2+(y-py)**2);
        if (bd < 3.8) {
          if (Math.sqrt((x-px+1)**2+(y-py+1.5)**2) < 0.6) return 6;
          if (Math.sqrt((x-px-1)**2+(y-py+1.5)**2) < 0.6) return 6;
          if (Math.sqrt((x-px)**2+(y-py+2.5)**2) < 0.5) return 3;
          if (Math.sqrt((x-px+1.5)**2+(y-py+0.5)**2) < 1) return 7;
          if (Math.sqrt((x-px-1.5)**2+(y-py+0.5)**2) < 1) return 7;
          return bd < 2 ? 2 : 1;
        }
        // 귀
        if (Math.sqrt((x-px+1.2)**2+(y-py-2.5)**2) < 1.2) return 1;
        if (Math.sqrt((x-px-1.2)**2+(y-py-2.5)**2) < 1.2) return 1;
      }
      return 3;
    })
  );
}

/** 클림트 키스 패러디 강아지/고양이 (30×30) */
function makeKlimtKiss(): number[][] {
  const S = 30, cx = 15, cy = 17;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 황금빛 배경 패턴
      const bgPattern = ((c + r) % 4 === 0) ? 1 : ((c * r) % 5 === 0) ? 2 : 0;
      // 두 동물 포옹 실루엣
      const mainD = Math.sqrt((x-cx)**2+(y-cy)**2);
      if (mainD < 10) {
        // 왼쪽 (강아지 - 황금색 로브)
        if (x < cx) {
          // 얼굴
          const lfd = Math.sqrt((x-11)**2+(y-9)**2);
          if (lfd < 3.5) {
            if (Math.sqrt((x-10)**2+(y-8.5)**2) < 0.8) return 4;
            if (Math.sqrt((x-12)**2+(y-8.5)**2) < 0.8) return 4;
            if (Math.sqrt((x-11)**2+(y-10.5)**2) < 0.8) return 4;
            return 7;
          }
          // 귀 (강아지)
          if (Math.sqrt((x-8.5)**2+(y-7)**2) < 2) return 3;
          if (Math.sqrt((x-13.5)**2+(y-7)**2) < 2) return 3;
          // 황금 로브
          const pat = ((c+r)%3===0) ? 2 : ((c%2===0&&r%2===0)?5:1);
          return pat;
        } else {
          // 오른쪽 (고양이 - 원형 패턴 로브)
          const rfd = Math.sqrt((x-19)**2+(y-11)**2);
          if (rfd < 3.5) {
            if (Math.sqrt((x-18)**2+(y-10.5)**2) < 0.8) return 4;
            if (Math.sqrt((x-20)**2+(y-10.5)**2) < 0.8) return 4;
            if (Math.sqrt((x-19)**2+(y-12.5)**2) < 0.8) return 4;
            return 7;
          }
          // 귀 (고양이 뾰족)
          if (pip(x,y,[[16,6],[17.5,9],[19,6]])) return 3;
          if (pip(x,y,[[19,6],[20.5,9],[22,6]])) return 3;
          // 원형 패턴 로브
          const circ = Math.sqrt(((x-cx)%4)**2+((y-cy)%4)**2);
          const pat = (circ < 1.5) ? 2 : ((r%3===0&&c%3===0)?5:1);
          return pat;
        }
      }
      return bgPattern;
    })
  );
}
/** 우주 고래 도시 위 (30×30) */
function makeSkyWhale(): number[][] {
  const S = 30;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 도시 실루엣 (하단)
      if (r >= 22) {
        const buildingH = [8,6,10,7,9,5,8,7,10,6,8,9,7,6,10];
        const bi = Math.floor(c / 2);
        const bh = buildingH[bi % buildingH.length];
        const bTop = 30 - bh;
        if (r >= bTop) {
          if ((c + r) % 5 === 0) return 4; // 창문
          return 5;
        }
        return 3;
      }
      // 별
      const stars: [number,number][] = [
        [2,2],[6,1],[10,3],[14,1],[18,2],[22,1],[27,3],[4,6],[8,5],[16,6],[24,5],[28,7],
        [1,10],[5,12],[20,11],[29,9],[3,16],[26,15],[7,18],[23,19],
      ];
      for (const [sx,sy] of stars) {
        if (Math.sqrt((x-sx)**2+(y-sy)**2) < 0.7) return 7;
      }
      // 고래 몸통
      if (pip(x,y,[[5,8],[22,5],[26,12],[24,18],[8,20],[3,15]])) {
        // 고래 눈
        if (Math.sqrt((x-10)**2+(y-12)**2) < 1.2) return 7;
        // 고래 지느러미
        const dist = Math.sqrt((x-14)**2+(y-12)**2);
        return dist < 4 ? 2 : 1;
      }
      // 고래 꼬리
      if (pip(x,y,[[24,14],[27,10],[29,15],[27,20]])) return 1;
      if (pip(x,y,[[24,16],[27,20],[25,22],[23,18]])) return 2;
      // 집들 (고래 등 위)
      if (r >= 6 && r <= 9 && c >= 12 && c <= 20) {
        if (r === 6 || r === 7) return 4;
        return 5;
      }
      // 야경 빛 (보랏빛 하늘)
      const skyGrad = r < 10 ? 3 : r < 18 ? 6 : 8;
      return skyGrad;
    })
  );
}

/** 너구리 뗏목 낚시 (25×25) */
function makeRaccoonFishing(): number[][] {
  const S = 25;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 밤하늘
      if (r < 8) {
        if (Math.sqrt((x-20)**2+(y-3)**2) < 2.5) return 5; // 달
        const st: [number,number][] = [[3,2],[8,1],[13,4],[18,1],[23,3],[5,5],[15,6]];
        for (const [sx,sy] of st) if (Math.sqrt((x-sx)**2+(y-sy)**2) < 0.7) return 5;
        return 7;
      }
      // 물 (은하수 반영)
      if (r >= 18) {
        const glx = Math.sin(x * 0.5 + r * 0.3) * 2;
        return glx > 0.5 ? 6 : 3;
      }
      // 뗏목
      if (r >= 16 && r <= 18 && c >= 5 && c <= 19) return 4;
      // 너구리 몸통
      const bd = Math.sqrt((x-12)**2+(y-14)**2);
      if (bd < 4.5) {
        if (bd < 2.5) return 2;
        return 1;
      }
      // 너구리 머리
      const hd = Math.sqrt((x-12)**2+(y-9.5)**2);
      if (hd < 3.5) {
        // 눈 주위 검은 무늬
        if (Math.sqrt((x-10.5)**2+(y-9)**2) < 1.3) return 4;
        if (Math.sqrt((x-13.5)**2+(y-9)**2) < 1.3) return 4;
        // 눈
        if (Math.sqrt((x-10.5)**2+(y-9)**2) < 0.7) return 2;
        if (Math.sqrt((x-13.5)**2+(y-9)**2) < 0.7) return 2;
        // 코
        if (Math.sqrt((x-12)**2+(y-11)**2) < 0.7) return 4;
        return hd < 2 ? 2 : 1;
      }
      // 귀
      if (pip(x,y,[[9,5],[10,8],[7,8]])) return 1;
      if (pip(x,y,[[14,5],[16,8],[13,8]])) return 1;
      // 줄무늬 꼬리
      if (r >= 14 && r <= 20 && c >= 16 && c <= 20) {
        return (r % 2 === 0) ? 4 : 1;
      }
      // 낚싯대
      if (r >= 10 && r <= 16 && c >= 7 && c <= 8) return 8;
      if (r >= 15 && c === 6) return 8;
      // 낚싯줄
      if (r >= 17 && c === 5) return 4;
      return 0;
    })
  );
}

/** 레드판다 자전거 (25×25) */
function makeRedpandaBike(): number[][] {
  const S = 25;
  return Array.from({ length: S }, (_, r) =>
    Array.from({ length: S }, (_, c) => {
      const x = c + 0.5, y = r + 0.5;
      // 밤하늘 + 도시
      if (r >= 18) {
        if (r >= 20 && c >= 13) {
          // 도시 빌딩
          const bh = [5,7,4,6,8][c % 5];
          if (r >= 25 - bh) return ((c+r)%4===0) ? 6 : 5;
        }
        if (r >= 18) return 5;
        return 7;
      }
      // 달
      if (Math.sqrt((x-20)**2+(y-3)**2) < 2.5) return 6;
      // 별
      const st: [number,number][] = [[3,2],[8,4],[13,1],[5,7],[17,5],[22,7]];
      for (const [sx,sy] of st) if (Math.sqrt((x-sx)**2+(y-sy)**2) < 0.7) return 6;
      // 자전거 바퀴
      const lwd = Math.sqrt((x-7)**2+(y-20)**2);
      const rwd = Math.sqrt((x-18)**2+(y-20)**2);
      if (lwd >= 3.5 && lwd <= 5) return 3;
      if (rwd >= 3.5 && rwd <= 5) return 3;
      // 자전거 프레임
      if (pip(x,y,[[7,20],[12.5,14],[18,20]])) {
        const fd = Math.sqrt((x-12.5)**2+(y-17)**2);
        if (fd > 1) return 3;
      }
      if (r >= 14 && r <= 15 && c >= 11 && c <= 18) return 3;
      // 바구니
      if (r >= 13 && r <= 16 && c >= 4 && c <= 8) return 8;
      // 레드판다 몸통
      const bd = Math.sqrt((x-12)**2+(y-11)**2);
      if (bd < 4) return bd < 2 ? 2 : 1;
      // 머리
      const hd = Math.sqrt((x-14)**2+(y-7)**2);
      if (hd < 3) {
        if (Math.sqrt((x-13)**2+(y-6.5)**2) < 0.7) return 4;
        if (Math.sqrt((x-15)**2+(y-6.5)**2) < 0.7) return 4;
        if (Math.sqrt((x-14)**2+(y-8)**2) < 0.6) return 4;
        return hd < 2 ? 2 : 1;
      }
      // 귀
      if (pip(x,y,[[11,3],[12.5,6],[10,6]])) return 1;
      if (pip(x,y,[[15,3],[17,6],[14,6]])) return 1;
      // 안경
      if (r >= 6 && r <= 8 && (c>=12&&c<=14 || c>=15&&c<=17)) return 4;
      // 스카프
      if (r >= 9 && r <= 11 && c >= 10 && c <= 16) {
        return (c+r)%2===0 ? 7 : 2;
      }
      return 5;
    })
  );
}

/* ── 페이지 목록 (28개 - 테마별 정렬) ── */
export const PAGES: PageMeta[] = [
  // ── 본캐와부캐 ──
  { id: 'penguin',       title: '펭귄',            subtitle: '귀여운 펭귄',           grid: makePenguin(),      numberColors: PENGUIN_COLORS,  theme: '본캐와부캐', difficulty: 'simple'   },
  { id: 'quokka_wfh',   title: '쿼카 재택근무',    subtitle: '화면엔 게임 중...',     grid: makeQuokkaWFH(),    numberColors: QUOKKA_COLORS,   theme: '본캐와부캐', difficulty: 'detailed' },
  { id: 'frog_delivery', title: '개구리 배달원',    subtitle: '연잎 우산 쓰고 배달 중', grid: makeFrogDelivery(), numberColors: FROG_DEL_COLORS,  theme: '본캐와부캐', difficulty: 'detailed' },
  { id: 'squirrel_chef', title: '다람쥐 파티시에',  subtitle: '케이크 장식 중',        grid: makeSquirrelChef(), numberColors: SQUIRREL_COLORS,  theme: '본캐와부캐', difficulty: 'detailed' },
  // ── 일상속판타지 ──
  { id: 'cat',           title: '고양이',           subtitle: '귀여운 고양이',         grid: makeCat(),          numberColors: CAT_COLORS,       theme: '일상속판타지', difficulty: 'simple'   },
  { id: 'balloon',       title: '열기구',           subtitle: '하늘을 날아요',         grid: makeBalloon(),      numberColors: BALLOON_COLORS,   theme: '일상속판타지', difficulty: 'simple'   },
  { id: 'mushroom',      title: '버섯',             subtitle: '동화 속 버섯',          grid: makeMushroom(),     numberColors: MUSHROOM_COLORS,  theme: '일상속판타지', difficulty: 'simple'   },
  { id: 'planet',        title: '행성',             subtitle: '신비한 우주',           grid: makePlanet(),       numberColors: PLANET_COLORS,    theme: '일상속판타지', difficulty: 'standard' },
  { id: 'treehouse',     title: '나무집',           subtitle: '숲속 나무집',           grid: makeTreehouse(),    numberColors: TREEHOUSE_COLORS, theme: '일상속판타지', difficulty: 'standard' },
  // ── 자연힐링 ──
  { id: 'dog',           title: '강아지',           subtitle: '귀여운 강아지',         grid: makeDog(),          numberColors: DOG_COLORS,       theme: '자연힐링', difficulty: 'simple'   },
  { id: 'rabbit',        title: '토끼',             subtitle: '깜찍한 토끼',           grid: makeRabbit(),       numberColors: RABBIT_COLORS,    theme: '자연힐링', difficulty: 'simple'   },
  { id: 'bear',          title: '곰',               subtitle: '포근한 곰돌이',         grid: makeBear(),         numberColors: BEAR_COLORS,      theme: '자연힐링', difficulty: 'simple'   },
  { id: 'whale',         title: '고래',             subtitle: '바다의 거인',           grid: makeWhale(),        numberColors: WHALE_COLORS,     theme: '자연힐링', difficulty: 'standard' },
  { id: 'jellyfish',     title: '해파리',           subtitle: '빛나는 해파리',         grid: makeJellyfish(),    numberColors: JELLYFISH_COLORS, theme: '자연힐링', difficulty: 'standard' },
  { id: 'lotus',         title: '연꽃',             subtitle: '청순한 연꽃',           grid: makeLotus(),        numberColors: LOTUS_COLORS,     theme: '자연힐링', difficulty: 'standard' },
  { id: 'seahorse',      title: '해마',             subtitle: '바다의 해마',           grid: makeSeahorse(),     numberColors: SEAHORSE_COLORS,  theme: '자연힐링', difficulty: 'standard' },
  { id: 'koifish',       title: '비단잉어',         subtitle: '화려한 비단잉어',       grid: makeKoiFish(),      numberColors: KOIFISH_COLORS,   theme: '자연힐링', difficulty: 'standard' },
  { id: 'deer',          title: '사슴',             subtitle: '우아한 사슴',           grid: makeDeer(),         numberColors: DEER_COLORS,      theme: '자연힐링', difficulty: 'standard' },
  { id: 'goldfish',      title: '금붕어',           subtitle: '황금빛 금붕어',         grid: makeGoldfish(),     numberColors: GOLDFISH_COLORS,  theme: '자연힐링', difficulty: 'standard' },
  // ── 판타지세계 ──
  { id: 'fox',           title: '여우',             subtitle: '영리한 여우',           grid: makeFox(),          numberColors: FOX_COLORS,       theme: '판타지세계', difficulty: 'standard' },
  { id: 'owl',           title: '올빼미',           subtitle: '지혜의 새',             grid: makeOwl(),          numberColors: OWL_COLORS,       theme: '판타지세계', difficulty: 'standard' },
  { id: 'unicorn',       title: '유니콘',           subtitle: '마법의 유니콘',         grid: makeUnicorn(),      numberColors: UNICORN_COLORS,   theme: '판타지세계', difficulty: 'standard' },
  { id: 'dragon',        title: '용',               subtitle: '불을 뿜는 용',          grid: makeDragon(),       numberColors: DRAGON_COLORS,    theme: '판타지세계', difficulty: 'standard' },
  { id: 'phoenix',       title: '불사조',           subtitle: '불꽃의 새',             grid: makePhoenix(),      numberColors: PHOENIX_COLORS,   theme: '판타지세계', difficulty: 'standard' },
  { id: 'panda',         title: '판다',             subtitle: '귀여운 판다',           grid: makePanda(),        numberColors: PANDA_COLORS,     theme: '판타지세계', difficulty: 'standard' },
  { id: 'elephant',      title: '코끼리',           subtitle: '지혜로운 코끼리',       grid: makeElephant(),     numberColors: ELEPHANT_COLORS,  theme: '판타지세계', difficulty: 'standard' },
  { id: 'crystal',       title: '수정',             subtitle: '투명한 보석 수정',      grid: makeCrystal(),      numberColors: CRYSTAL_COLORS,   theme: '판타지세계', difficulty: 'standard' },
  { id: 'princess',      title: '공주',             subtitle: '동화 속 공주',          grid: makePrincess(),     numberColors: PRINCESS_COLORS,  theme: '판타지세계', difficulty: 'standard' },
  // ── 본캐와부캐 (추가) ──
  { id: 'redpanda_study', title: '레드판다 공부', subtitle: '헤드폰 끼고 집중 중', grid: makeRedpandaStudy(), numberColors: REDPANDA_ST_COLORS, theme: '본캐와부캐', difficulty: 'standard' },
  { id: 'squirrel_baker', title: '다람쥐 제빵사', subtitle: '도토리 빵을 굽는 중', grid: makeSquirrelBaker(), numberColors: SQ_BAKER_COLORS, theme: '본캐와부캐', difficulty: 'standard' },
  { id: 'redpanda_bike',  title: '레드판다 자전거', subtitle: '야경 따라 달려요', grid: makeRedpandaBike(), numberColors: REDPANDA_BK_COLORS, theme: '본캐와부캐', difficulty: 'standard' },
  // ── 일상속판타지 (추가) ──
  { id: 'duck_bubblebath', title: '고무오리 목욕', subtitle: '알록달록 거품 욕조', grid: makeDuckBath(), numberColors: DUCK_BATH_COLORS, theme: '일상속판타지', difficulty: 'simple' },
  { id: 'cat_keyboard',   title: '키보드 고양이', subtitle: '키보드 위에서 낮잠', grid: makeCatKeyboard(), numberColors: CAT_KB_COLORS, theme: '일상속판타지', difficulty: 'simple' },
  { id: 'cat_icecream',   title: '선글라스 고양이', subtitle: '아이스크림 위에서 포즈', grid: makeCatIcecream(), numberColors: CAT_ICE_COLORS, theme: '일상속판타지', difficulty: 'standard' },
  { id: 'otter_cereal',   title: '수달 시리얼', subtitle: '우유 그릇 안에서 둥실', grid: makeOtterCereal(), numberColors: OTTER_CEREAL_COLORS, theme: '일상속판타지', difficulty: 'standard' },
  { id: 'bunny_coffee',   title: '토끼 커피잔', subtitle: '라떼 아트 토끼', grid: makeBunnyCoffee(), numberColors: BUNNY_COFFEE_COLORS, theme: '일상속판타지', difficulty: 'standard' },
  { id: 'hamster_ramen',  title: '햄스터 컵라면', subtitle: '컵라면 안에서 목욕 중', grid: makeHamsterRamen(), numberColors: HAM_RAMEN_COLORS, theme: '일상속판타지', difficulty: 'standard' },
  { id: 'hamster_camping',title: '햄스터 캠핑', subtitle: '에어팟 케이스 캠프파이어', grid: makeHamsterCamping(), numberColors: HAM_CAMP_COLORS, theme: '일상속판타지', difficulty: 'detailed' },
  // ── 자연힐링 (추가) ──
  { id: 'otter_donut',    title: '수달 도넛 튜브', subtitle: '음료 들고 여유롭게', grid: makeOtterDonut(), numberColors: OTTER_DONUT_COLORS, theme: '자연힐링', difficulty: 'standard' },
  { id: 'hamster_harvest',title: '햄스터 수확', subtitle: '밀밭에서 씨앗 먹기', grid: makeHamsterHarvest(), numberColors: HAM_HARVEST_COLORS, theme: '자연힐링', difficulty: 'standard' },
  { id: 'terrarium_deer', title: '테라리움 사슴', subtitle: '유리병 속 미니 숲', grid: makeTerrariumDeer(), numberColors: TERRARIUM_COLORS, theme: '자연힐링', difficulty: 'standard' },
  { id: 'raccoon_fishing',title: '너구리 낚시', subtitle: '별빛 강에서 낚시 중', grid: makeRaccoonFishing(), numberColors: RACCOON_FISH_COLORS, theme: '자연힐링', difficulty: 'standard' },
  // ── 판타지세계 (추가) ──
  { id: 'pearl_girl',     title: '진주 소녀', subtitle: '카와이 진주 귀걸이', grid: makePearlGirl(), numberColors: PEARL_GIRL_COLORS, theme: '판타지세계', difficulty: 'detailed' },
  { id: 'mona_cat',       title: '모나리자 고양이', subtitle: '명화 패러디', grid: makeMonaCat(), numberColors: MONA_CAT_COLORS, theme: '판타지세계', difficulty: 'detailed' },
  { id: 'starrynight_cat',title: '별밤 고양이', subtitle: '고흐 별밤 패러디', grid: makeStarryCat(), numberColors: STARRY_CAT_COLORS, theme: '판타지세계', difficulty: 'detailed' },
  { id: 'scream_hamster', title: '절규 햄스터', subtitle: '뭉크 절규 패러디', grid: makeScreamHamster(), numberColors: SCREAM_HAM_COLORS, theme: '판타지세계', difficulty: 'detailed' },
  { id: 'cat_milkmaid',   title: '우유 고양이', subtitle: '베르메르 우유 따르는 소녀', grid: makeCatMilkmaid(), numberColors: CAT_MILK_COLORS, theme: '판타지세계', difficulty: 'standard' },
  { id: 'klimt_kiss',     title: '키스 강아지', subtitle: '클림트 키스 패러디', grid: makeKlimtKiss(), numberColors: KLIMT_KISS_COLORS, theme: '판타지세계', difficulty: 'detailed' },
  { id: 'sky_whale',      title: '하늘 고래', subtitle: '도시 위를 나는 고래', grid: makeSkyWhale(), numberColors: SKY_WHALE_COLORS, theme: '판타지세계', difficulty: 'detailed' },
];
