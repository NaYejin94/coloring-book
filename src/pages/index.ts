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

/* ── 페이지 목록 ── */
export const PAGES: PageMeta[] = [
  { id: 'mandala',   title: '만다라',     subtitle: '원형 보석 패턴',   grid: makeMandala(),   numberColors: MANDALA_COLORS },
  { id: 'heart',     title: '하트',       subtitle: '사랑의 보석',      grid: makeHeart(),     numberColors: HEART_COLORS },
  { id: 'flower',    title: '꽃',         subtitle: '봄날의 정원',      grid: makeFlower(),    numberColors: FLOWER_COLORS },
  { id: 'star',      title: '별',         subtitle: '반짝반짝 별빛',    grid: makeStar(),      numberColors: STAR_COLORS },
  { id: 'rainbow',   title: '무지개',     subtitle: '7가지 색깔',       grid: makeRainbow(),   numberColors: RAINBOW_COLORS },
  { id: 'sun',       title: '태양',       subtitle: '빛나는 태양',      grid: makeSun(),       numberColors: SUN_COLORS },
  { id: 'moon',      title: '달',         subtitle: '초승달의 신비',    grid: makeMoon(),      numberColors: MOON_COLORS },
  { id: 'butterfly', title: '나비',       subtitle: '우아한 날개',      grid: makeButterfly(), numberColors: BUTTERFLY_COLORS },
  { id: 'diamond',   title: '다이아몬드', subtitle: '반짝이는 보석',    grid: makeDiamond(),   numberColors: DIAMOND_COLORS },
  { id: 'cat',       title: '고양이',     subtitle: '귀여운 고양이',    grid: makeCat(),       numberColors: CAT_COLORS },
  { id: 'fish',      title: '물고기',     subtitle: '바다 속 친구',     grid: makeFish(),      numberColors: FISH_COLORS },
  { id: 'tree',      title: '나무',       subtitle: '초록빛 숲',       grid: makeTree(),      numberColors: TREE_COLORS },
  { id: 'crown',     title: '왕관',       subtitle: '황금 왕관',       grid: makeCrown(),     numberColors: CROWN_COLORS },
  { id: 'rocket',    title: '로켓',       subtitle: '우주 탐험',       grid: makeRocket(),    numberColors: ROCKET_COLORS },
  { id: 'penguin',   title: '펭귄',       subtitle: '귀여운 펭귄',     grid: makePenguin(),   numberColors: PENGUIN_COLORS },
  { id: 'cake',      title: '케이크',     subtitle: '달콤한 생일',     grid: makeCake(),      numberColors: CAKE_COLORS },
  { id: 'anchor',    title: '닻',         subtitle: '바다의 상징',     grid: makeAnchor(),    numberColors: ANCHOR_COLORS },
  { id: 'musicnote', title: '음표',       subtitle: '아름다운 멜로디', grid: makeMusicNote(), numberColors: MUSICNOTE_COLORS },
  // 복잡한 도안 (25x25)
  { id: 'castle',    title: '성',         subtitle: '중세 고성',       grid: makeCastle(),    numberColors: CASTLE_COLORS },
  { id: 'rose',      title: '장미',       subtitle: '나선 꽃잎의 장미', grid: makeRose(),      numberColors: ROSE_COLORS },
  { id: 'snowflake', title: '눈꽃',       subtitle: '6각 결정 무늬',   grid: makeSnowflake(), numberColors: SNOWFLAKE_COLORS },
  { id: 'peacock',   title: '공작새',     subtitle: '화려한 깃털',     grid: makePeacock(),   numberColors: PEACOCK_COLORS },
  { id: 'ship',      title: '범선',       subtitle: '대항해 범선',     grid: makeShip(),      numberColors: SHIP_COLORS },
  { id: 'dragon',    title: '용',         subtitle: '불을 뿜는 용',   grid: makeDragon(),    numberColors: DRAGON_COLORS },
];
