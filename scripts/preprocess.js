/**
 * 오프라인 이미지 전처리 스크립트
 * - assets/designs/*.png → 캔버스(타일) + 컬러링 그리드 데이터 생성
 * - 생성된 데이터는 src/data/precomputed.ts 에 저장
 *
 * 사용법 (PowerShell):
 *   cd C:\wizplus_pj\coloring-book
 *   node scripts/preprocess.js
 */
const Jimp = require('jimp-compact');
const fs   = require('fs');
const path = require('path');

// ── 설정 ────────────────────────────────────────────────────────────
const CANVAS_TILE_COLS  = 8;
const CANVAS_TILE_ROWS  = 9;
const CANVAS_TILE_W     = 10;
const CANVAS_TILE_H     = 10;
const CANVAS_GRID_W     = CANVAS_TILE_COLS * CANVAS_TILE_W;  // 80
const CANVAS_GRID_H     = CANVAS_TILE_ROWS * CANVAS_TILE_H;  // 90
const CANVAS_COLOR_COUNT = 15;

const PAGE_GRID_SIZE    = 40;
const PAGE_COLOR_COUNT  = 15;

const DESIGNS_DIR = path.join(__dirname, '..', 'assets', 'designs');
const OUT_FILE    = path.join(__dirname, '..', 'src', 'data', 'precomputed.ts');

// ── 캔버스 ID 목록 (canvases/index.ts 와 동일 순서) ─────────────────
const CANVAS_IDS = [
  'duck_bathtub','cat_icecream','pearl_hamster','cat_monalisa','cat_starrynight',
  'hamster_scream','cat_milkmaid','cat_kiss','cat_teacup',
  'otter_cereal','cat_keyboard','hamster_ramen','squirrel_baker','redpanda_study',
  'otter_donut','hamster_harvest','hamster_camping','raccoon_fishing','redpanda_bike','rabbit_flower',
  'sky_whale','bunny_coffee','terrarium_deer',
];

// ── 컬러링 페이지 이미지 ID 목록 (pages/index.ts 의 imageSource 있는 것) ─
const PAGE_IDS = [
  'duck_bathtub','cat_icecream','pearl_hamster','cat_monalisa','cat_starrynight',
  'hamster_scream','cat_milkmaid','cat_kiss','cat_teacup',
  'otter_cereal','cat_keyboard','hamster_ramen','squirrel_baker','redpanda_study',
  'otter_donut','hamster_harvest','hamster_camping','raccoon_fishing','redpanda_bike','rabbit_flower',
  'sky_whale','bunny_coffee','terrarium_deer',
];

// ── 색상 거리 ────────────────────────────────────────────────────────
function colorDist(a, b) {
  const dr = a[0]-b[0], dg = a[1]-b[1], db = a[2]-b[2];
  return dr*dr*2 + dg*dg*4 + db*db*3;
}

// ── Median Cut 색상 양자화 ────────────────────────────────────────────
function medianCut(pixels, numColors) {
  if (pixels.length === 0) return [];
  let buckets = [pixels.slice()];
  while (buckets.length < numColors) {
    let maxRange = -1, maxIdx = 0;
    for (let i = 0; i < buckets.length; i++) {
      const b = buckets[i];
      if (b.length < 2) continue;
      let minR=255,maxR=0,minG=255,maxG=0,minB=255,maxB=0;
      for (const p of b) {
        if(p[0]<minR)minR=p[0]; if(p[0]>maxR)maxR=p[0];
        if(p[1]<minG)minG=p[1]; if(p[1]>maxG)maxG=p[1];
        if(p[2]<minB)minB=p[2]; if(p[2]>maxB)maxB=p[2];
      }
      const range = Math.max((maxR-minR)*2,(maxG-minG)*4,(maxB-minB)*3);
      if (range > maxRange) { maxRange = range; maxIdx = i; }
    }
    if (maxRange <= 0) break;
    const bucket = buckets[maxIdx];
    let mnR=255,mxR=0,mnG=255,mxG=0,mnB=255,mxB=0;
    for (const p of bucket) {
      if(p[0]<mnR)mnR=p[0]; if(p[0]>mxR)mxR=p[0];
      if(p[1]<mnG)mnG=p[1]; if(p[1]>mxG)mxG=p[1];
      if(p[2]<mnB)mnB=p[2]; if(p[2]>mxB)mxB=p[2];
    }
    const ranges = [
      {ch:0,range:(mxR-mnR)*2},{ch:1,range:(mxG-mnG)*4},{ch:2,range:(mxB-mnB)*3}
    ].sort((a,b)=>b.range-a.range);
    const splitCh = ranges[0].ch;
    bucket.sort((a,b)=>a[splitCh]-b[splitCh]);
    const mid = Math.floor(bucket.length/2);
    buckets.splice(maxIdx,1,bucket.slice(0,mid),bucket.slice(mid));
  }
  return buckets.map(b => {
    if (!b.length) return [128,128,128];
    let rS=0,gS=0,bS=0;
    for (const p of b) { rS+=p[0]; gS+=p[1]; bS+=p[2]; }
    return [Math.round(rS/b.length),Math.round(gS/b.length),Math.round(bS/b.length)];
  });
}

function toHex(r,g,b) {
  return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
}

// ── 이미지 → 그리드 변환 ─────────────────────────────────────────────
async function imageToGrid(imgPath, gridW, gridH, colorCount) {
  const img = await Jimp.read(imgPath);
  img.resize(gridW, gridH);

  const pixelPositions = [];
  const bgMask = [];
  for (let r = 0; r < gridH; r++) {
    bgMask[r] = [];
    for (let c = 0; c < gridW; c++) {
      const rgba = Jimp.intToRGBA(img.getPixelColor(c, r));
      const isTransparent = rgba.a < 128;
      const isWhite = rgba.r > 230 && rgba.g > 230 && rgba.b > 230;
      bgMask[r][c] = isTransparent || isWhite;
      if (!bgMask[r][c]) pixelPositions.push([rgba.r, rgba.g, rgba.b]);
    }
  }

  if (pixelPositions.length === 0) throw new Error('유효한 픽셀 없음');

  const palette = medianCut(pixelPositions, colorCount);
  const numberColors = {};
  palette.forEach((c,i) => { numberColors[i+1] = toHex(c[0],c[1],c[2]); });

  const grid = [];
  for (let r = 0; r < gridH; r++) {
    const row = [];
    for (let c = 0; c < gridW; c++) {
      if (bgMask[r][c]) { row.push(0); continue; }
      const rgba = Jimp.intToRGBA(img.getPixelColor(c, r));
      let minDist = Infinity, nearest = 1;
      for (let pi = 0; pi < palette.length; pi++) {
        const d = colorDist([rgba.r,rgba.g,rgba.b], palette[pi]);
        if (d < minDist) { minDist = d; nearest = pi+1; }
      }
      row.push(nearest);
    }
    grid.push(row);
  }
  return { grid, numberColors };
}

// ── 캔버스 그리드 → 타일 분할 ────────────────────────────────────────
function splitIntoTiles(grid, numberColors, tileCols, tileRows, tileW, tileH) {
  const tiles = [];
  for (let tr = 0; tr < tileRows; tr++) {
    for (let tc = 0; tc < tileCols; tc++) {
      const tileGrid = [];
      for (let r = 0; r < tileH; r++) {
        const row = [];
        for (let c = 0; c < tileW; c++) {
          row.push(grid[tr*tileH+r]?.[tc*tileW+c] ?? 0);
        }
        tileGrid.push(row);
      }
      tiles.push({ tileIndex: tr*tileCols+tc, grid: tileGrid });
    }
  }
  return { tiles, numberColors };
}

// ── TypeScript 출력 생성 ─────────────────────────────────────────────
function buildTs(canvasResults, pageResults) {
  let ts = `// 자동 생성 파일 - node scripts/preprocess.js 로 재생성
// 수동 편집 금지

import { TileItem } from '../types';

export interface CanvasPrecomputed {
  numberColors: Record<number, string>;
  tiles: TileItem[];
}

export interface PagePrecomputed {
  numberColors: Record<number, string>;
  grid: number[][];
}

`;

  // 캔버스 데이터
  ts += `export const CANVAS_DATA: Record<string, CanvasPrecomputed> = {\n`;
  for (const [id, data] of Object.entries(canvasResults)) {
    const nc = JSON.stringify(data.numberColors);
    const tilesJson = data.tiles.map(t => {
      const g = '[' + t.grid.map(row => '['+row.join(',')+']').join(',') + ']';
      return `{tileIndex:${t.tileIndex},grid:${g}}`;
    }).join(',');
    ts += `  '${id}': { numberColors: ${nc}, tiles: [${tilesJson}] },\n`;
  }
  ts += `};\n\n`;

  // 컬러링 페이지 데이터
  ts += `export const PAGE_DATA: Record<string, PagePrecomputed> = {\n`;
  for (const [id, data] of Object.entries(pageResults)) {
    const nc = JSON.stringify(data.numberColors);
    const gridJson = '[' + data.grid.map(row => '['+row.join(',')+']').join(',') + ']';
    ts += `  '${id}': { numberColors: ${nc}, grid: ${gridJson} },\n`;
  }
  ts += `};\n`;

  return ts;
}

// ── 메인 ────────────────────────────────────────────────────────────
async function main() {
  const outDir = path.dirname(OUT_FILE);
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const canvasResults = {};
  const pageResults   = {};
  const allIds = [...new Set([...CANVAS_IDS, ...PAGE_IDS])];

  for (const id of allIds) {
    const imgPath = path.join(DESIGNS_DIR, `${id}.png`);
    if (!fs.existsSync(imgPath)) {
      console.warn(`⚠️  파일 없음: ${id}.png`);
      continue;
    }
    process.stdout.write(`처리 중: ${id}...`);

    try {
      // 캔버스용 (80×90)
      if (CANVAS_IDS.includes(id)) {
        const { grid, numberColors } = await imageToGrid(imgPath, CANVAS_GRID_W, CANVAS_GRID_H, CANVAS_COLOR_COUNT);
        const { tiles } = splitIntoTiles(grid, numberColors, CANVAS_TILE_COLS, CANVAS_TILE_ROWS, CANVAS_TILE_W, CANVAS_TILE_H);
        canvasResults[id] = { numberColors, tiles };
      }
      // 컬러링 페이지용 (40×40)
      if (PAGE_IDS.includes(id)) {
        const { grid, numberColors } = await imageToGrid(imgPath, PAGE_GRID_SIZE, PAGE_GRID_SIZE, PAGE_COLOR_COUNT);
        pageResults[id] = { grid, numberColors };
      }
      console.log(' ✅');
    } catch (e) {
      console.log(` ❌ ${e.message}`);
    }
  }

  const ts = buildTs(canvasResults, pageResults);
  fs.writeFileSync(OUT_FILE, ts, 'utf8');
  console.log(`\n✅ 완료! → src/data/precomputed.ts`);
  console.log(`   캔버스: ${Object.keys(canvasResults).length}개`);
  console.log(`   페이지: ${Object.keys(pageResults).length}개`);
}

main().catch(console.error);
