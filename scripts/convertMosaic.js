/**
 * public/ 폴더 이미지를 10×8 타일 모자이크 도안으로 변환
 * - 전체 이미지 공유 팔레트 (25색)
 * - 각 타일: 9열 × 11행 셀
 * - 사용법: node scripts/convertMosaic.js
 */
const Jimp = require('jimp-compact');
const fs   = require('fs');
const path = require('path');

const CANVAS_COLS  = 10;   // 타일 열 수
const CANVAS_ROWS  = 8;    // 타일 행 수
const TILE_W       = 9;    // 타일당 셀 너비
const TILE_H       = 11;   // 타일당 셀 높이
const COLOR_COUNT  = 25;   // 공유 팔레트 색상 수
const FULL_W       = CANVAS_COLS * TILE_W;   // 90
const FULL_H       = CANVAS_ROWS * TILE_H;   // 88

const IMAGES = [
  { file: 'Gemini_Generated_Image_af76koaf76koaf76.png',     id: 'cat_teacup',    title: '우주 고양이',    subtitle: '찻잔 속 우주 탐험' },
  { file: 'Gemini_Generated_Image_fuowrqfuowrqfuow.png',     id: 'rabbit_flower', title: '꽃다발 토끼',    subtitle: '봄날의 꽃 배달부' },
  { file: 'Gemini_Generated_Image_fuowrqfuowrqfuow (1).png', id: 'squirrel_baker',title: '다람쥐 베이커',  subtitle: '도토리 빵을 굽는 중' },
  { file: 'Gemini_Generated_Image_fuowrqfuowrqfuow (2).png', id: 'redpanda_study',title: '레드판다 작업중',subtitle: '헤드폰 끼고 집중 중' },
  { file: 'Gemini_Generated_Image_fuowrqfuowrqfuow (3).png', id: 'terrarium_deer',title: '테라리움 사슴',  subtitle: '유리병 속 미니 숲' },
];

// ── k-means++ ────────────────────────────────────────────────────────
function rgbDist(a, b) {
  return (a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2;
}

function kMeanspp(pixels, k, iterations = 30) {
  const centers = [];
  centers.push([...pixels[Math.floor(pixels.length / 2)]]);
  for (let ci = 1; ci < k; ci++) {
    const dists = pixels.map(p => {
      let min = Infinity;
      for (const c of centers) { const d = rgbDist(p, c); if (d < min) min = d; }
      return min;
    });
    const total = dists.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let chosen = 0;
    for (let i = 0; i < dists.length; i++) { r -= dists[i]; if (r <= 0) { chosen = i; break; } }
    centers.push([...pixels[chosen]]);
  }

  let assignments = new Array(pixels.length).fill(0);
  for (let iter = 0; iter < iterations; iter++) {
    let changed = false;
    for (let i = 0; i < pixels.length; i++) {
      let best = 0, bestD = Infinity;
      for (let j = 0; j < k; j++) {
        const d = rgbDist(pixels[i], centers[j]);
        if (d < bestD) { bestD = d; best = j; }
      }
      if (assignments[i] !== best) { assignments[i] = best; changed = true; }
    }
    if (!changed) break;
    const sums = Array.from({ length: k }, () => [0,0,0]);
    const counts = new Array(k).fill(0);
    for (let i = 0; i < pixels.length; i++) {
      const c = assignments[i];
      sums[c][0] += pixels[i][0]; sums[c][1] += pixels[i][1]; sums[c][2] += pixels[i][2];
      counts[c]++;
    }
    for (let j = 0; j < k; j++) {
      if (counts[j] > 0) centers[j] = [
        Math.round(sums[j][0]/counts[j]),
        Math.round(sums[j][1]/counts[j]),
        Math.round(sums[j][2]/counts[j]),
      ];
    }
  }
  return { centers, assignments };
}

function toHex(r, g, b) {
  return '#' + [r,g,b].map(v => v.toString(16).padStart(2,'0')).join('');
}

// ── 노이즈 제거 (고립 픽셀 제거) ────────────────────────────────────
function denoiseGrid(grid, passes = 2) {
  const rows = grid.length, cols = grid[0].length;
  let g = grid.map(r => [...r]);
  for (let p = 0; p < passes; p++) {
    const next = g.map(r => [...r]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (g[r][c] === 0) continue;
        const neighbors = [];
        for (let dr = -1; dr <= 1; dr++)
          for (let dc = -1; dc <= 1; dc++) {
            if (dr===0 && dc===0) continue;
            const nr = r+dr, nc = c+dc;
            if (nr>=0 && nr<rows && nc>=0 && nc<cols && g[nr][nc]!==0)
              neighbors.push(g[nr][nc]);
          }
        if (neighbors.length===0) continue;
        const same = neighbors.filter(v => v===g[r][c]).length;
        if (same <= 1) {
          const freq = {};
          for (const v of neighbors) freq[v] = (freq[v]||0)+1;
          next[r][c] = Number(Object.entries(freq).sort((a,b)=>b[1]-a[1])[0][0]);
        }
      }
    }
    g = next;
  }
  return g;
}

// ── 메인 변환 ────────────────────────────────────────────────────────
async function convertToMosaic(imgPath) {
  const img = await Jimp.read(imgPath);

  // 정사각형 중앙 크롭
  const minDim = Math.min(img.bitmap.width, img.bitmap.height);
  img.crop(
    Math.floor((img.bitmap.width  - minDim) / 2),
    Math.floor((img.bitmap.height - minDim) / 2),
    minDim, minDim
  );

  // 전체 해상도로 리사이즈 (90×88)
  img.resize(FULL_W, FULL_H, Jimp.RESIZE_BICUBIC);

  // 전체 픽셀 추출 (배경 제외)
  const rawPixels = [];
  const colorPixels = [];   // k-means 입력용 (non-white)
  for (let r = 0; r < FULL_H; r++) {
    for (let c = 0; c < FULL_W; c++) {
      const rgba = Jimp.intToRGBA(img.getPixelColor(c, r));
      rawPixels.push(rgba);
      const isWhite = rgba.r>220 && rgba.g>220 && rgba.b>220;
      const isTransparent = rgba.a < 50;
      if (!isWhite && !isTransparent) colorPixels.push([rgba.r, rgba.g, rgba.b]);
    }
  }
  if (colorPixels.length === 0) throw new Error('유효한 픽셀 없음');

  // 전체 이미지 공유 팔레트 생성
  const { centers, assignments } = kMeanspp(colorPixels, COLOR_COUNT);
  const numberColors = {};
  centers.forEach((c, i) => { numberColors[i+1] = toHex(c[0], c[1], c[2]); });

  // 전체 그리드 생성 (90×88)
  let colorIdx = 0;
  const fullGrid = [];
  for (let r = 0; r < FULL_H; r++) {
    const row = [];
    for (let c = 0; c < FULL_W; c++) {
      const rgba = rawPixels[r * FULL_W + c];
      const isWhite = rgba.r>220 && rgba.g>220 && rgba.b>220;
      const isTransparent = rgba.a < 50;
      if (isWhite || isTransparent) { row.push(0); }
      else { row.push(assignments[colorIdx]+1); colorIdx++; }
    }
    fullGrid.push(row);
  }

  // 전체 그리드 노이즈 제거
  const cleanGrid = denoiseGrid(fullGrid, 2);

  // 80개 타일로 분할
  const tiles = [];
  for (let tr = 0; tr < CANVAS_ROWS; tr++) {
    for (let tc = 0; tc < CANVAS_COLS; tc++) {
      const tileIndex = tr * CANVAS_COLS + tc;
      const grid = [];
      for (let r = 0; r < TILE_H; r++) {
        const row = [];
        for (let c = 0; c < TILE_W; c++) {
          row.push(cleanGrid[tr * TILE_H + r][tc * TILE_W + c]);
        }
        grid.push(row);
      }
      tiles.push({ tileIndex, grid });
    }
  }

  return { numberColors, tiles };
}

// ── TypeScript 코드 생성 ─────────────────────────────────────────────
function generateTS(entries) {
  let code = `import { CanvasMeta } from '../types';\n\n/* ── 모자이크 캔버스 목록 ── */\nexport const CANVASES: CanvasMeta[] = [\n`;

  for (const { id, title, subtitle, numberColors, tiles } of entries) {
    const colorStr = Object.entries(numberColors).map(([k,v]) => `${k}:'${v}'`).join(',');
    code += `  {\n`;
    code += `    id: '${id}', title: '${title}', subtitle: '${subtitle}',\n`;
    code += `    tileCols: ${CANVAS_COLS}, tileRows: ${CANVAS_ROWS}, tileW: ${TILE_W}, tileH: ${TILE_H},\n`;
    code += `    numberColors: {${colorStr}},\n`;
    code += `    tiles: [\n`;
    for (const { tileIndex, grid } of tiles) {
      const rows = grid.map(row => `[${row.join(',')}]`).join(',');
      code += `      { tileIndex: ${tileIndex}, grid: [${rows}] },\n`;
    }
    code += `    ],\n`;
    code += `  },\n`;
  }

  code += `];\n`;
  return code;
}

// ── 실행 ─────────────────────────────────────────────────────────────
async function main() {
  const publicDir = path.join(__dirname, '..', 'public');
  const outDir    = path.join(__dirname, '..', 'src', 'canvases');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const entries = [];
  for (const info of IMAGES) {
    const imgPath = path.join(publicDir, info.file);
    if (!fs.existsSync(imgPath)) { console.warn(`⚠️  파일 없음: ${info.file}`); continue; }
    console.log(`변환 중: ${info.title} (${FULL_W}×${FULL_H} → ${CANVAS_COLS*CANVAS_ROWS}타일)...`);
    try {
      const { numberColors, tiles } = await convertToMosaic(imgPath);
      entries.push({ ...info, numberColors, tiles });
      const nonEmpty = tiles.filter(t => t.grid.some(row => row.some(v => v>0))).length;
      console.log(`  ✅ 완료 (유효 타일 ${nonEmpty}/${tiles.length}, 색상 ${Object.keys(numberColors).length}개)`);
    } catch(e) {
      console.error(`  ❌ 실패: ${e.message}`);
    }
  }

  const code = generateTS(entries);
  fs.writeFileSync(path.join(outDir, 'index.ts'), code, 'utf8');
  console.log(`\n✅ 변환 완료! → src/canvases/index.ts`);
  console.log(`   타일 구성: ${CANVAS_COLS}열 × ${CANVAS_ROWS}행 = ${CANVAS_COLS*CANVAS_ROWS}타일`);
  console.log(`   타일 크기: ${TILE_W}×${TILE_H} 셀`);
  console.log(`   전체 해상도: ${FULL_W}×${FULL_H} 픽셀`);
}

main().catch(console.error);
