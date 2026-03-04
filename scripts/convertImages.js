/**
 * public/ 폴더의 PNG 이미지를 보석 컬러링 도안(number[][])으로 변환
 * 사용법: node scripts/convertImages.js
 */
const Jimp = require('jimp-compact');
const fs   = require('fs');
const path = require('path');

const GRID_SIZE   = 50;   // 그리드 크기 (50x50)
const COLOR_COUNT = 12;   // 색상 수

// 변환할 이미지 목록 (파일명, id, 제목, 부제목)
const IMAGES = [
  { file: 'Gemini_Generated_Image_af76koaf76koaf76.png',         id: 'cat_teacup',    title: '우주 고양이',    subtitle: '찻잔 속 우주 탐험' },
  { file: 'Gemini_Generated_Image_fuowrqfuowrqfuow.png',         id: 'rabbit_flower', title: '꽃다발 토끼',    subtitle: '봄날의 꽃 배달부' },
  { file: 'Gemini_Generated_Image_fuowrqfuowrqfuow (1).png',     id: 'squirrel_baker',title: '다람쥐 베이커',  subtitle: '도토리 빵을 굽는 중' },
  { file: 'Gemini_Generated_Image_fuowrqfuowrqfuow (2).png',     id: 'redpanda_study',title: '레드판다 작업중', subtitle: '헤드폰 끼고 집중 중' },
  { file: 'Gemini_Generated_Image_fuowrqfuowrqfuow (3).png',     id: 'terrarium_deer',title: '테라리움 사슴',  subtitle: '유리병 속 미니 숲' },
];

// ── k-means 색상 클러스터링 ─────────────────────────────────────────
function rgbDist(a, b) {
  return (a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2;
}

function kMeans(pixels, k, iterations = 30) {
  // 초기 중심: k-means++ (더 균일한 초기 중심 → 색상 품질 향상)
  let centers = [];
  centers.push([...pixels[Math.floor(pixels.length / 2)]]);
  for (let ci = 1; ci < k; ci++) {
    const dists = pixels.map(p => {
      let minD = Infinity;
      for (const c of centers) { const d = rgbDist(p, c); if (d < minD) minD = d; }
      return minD;
    });
    const total = dists.reduce((a, b) => a + b, 0);
    let rand = Math.random() * total;
    let chosen = 0;
    for (let i = 0; i < dists.length; i++) { rand -= dists[i]; if (rand <= 0) { chosen = i; break; } }
    centers.push([...pixels[chosen]]);
  }

  let assignments = new Array(pixels.length).fill(0);

  for (let iter = 0; iter < iterations; iter++) {
    // 할당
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

    // 중심 재계산
    const sums = Array.from({ length: k }, () => [0, 0, 0]);
    const counts = new Array(k).fill(0);
    for (let i = 0; i < pixels.length; i++) {
      const c = assignments[i];
      sums[c][0] += pixels[i][0];
      sums[c][1] += pixels[i][1];
      sums[c][2] += pixels[i][2];
      counts[c]++;
    }
    for (let j = 0; j < k; j++) {
      if (counts[j] > 0) {
        centers[j] = [
          Math.round(sums[j][0] / counts[j]),
          Math.round(sums[j][1] / counts[j]),
          Math.round(sums[j][2] / counts[j]),
        ];
      }
    }
  }
  return { centers, assignments };
}

function toHex(r, g, b) {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

// ── 그리드 노이즈 제거 (고립된 픽셀 → 주변 다수 색으로 교체) ────────
function denoiseGrid(grid, passes = 3) {
  const rows = grid.length;
  const cols = grid[0].length;
  let g = grid.map(r => [...r]);

  for (let p = 0; p < passes; p++) {
    const next = g.map(r => [...r]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (g[r][c] === 0) continue;
        // 상하좌우 + 대각선 8방향 이웃 수집
        const neighbors = [];
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] !== 0) {
              neighbors.push(g[nr][nc]);
            }
          }
        }
        if (neighbors.length === 0) continue;
        // 현재 값과 같은 이웃 수
        const sameCount = neighbors.filter(v => v === g[r][c]).length;
        // 고립된 픽셀(같은 이웃 0~1개)이면 다수 이웃 색으로 교체
        if (sameCount <= 1) {
          const freq = {};
          for (const v of neighbors) freq[v] = (freq[v] || 0) + 1;
          const majority = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
          next[r][c] = Number(majority);
        }
      }
    }
    g = next;
  }
  return g;
}

// ── 이미지 변환 ─────────────────────────────────────────────────────
async function convertImage(imgPath, gridSize, colorCount) {
  const img = await Jimp.read(imgPath);

  // 정사각형 크롭 (중앙)
  const minDim = Math.min(img.bitmap.width, img.bitmap.height);
  img.crop(
    Math.floor((img.bitmap.width  - minDim) / 2),
    Math.floor((img.bitmap.height - minDim) / 2),
    minDim, minDim
  );

  // gridSize x gridSize 로 리사이즈
  img.resize(gridSize, gridSize, Jimp.RESIZE_BICUBIC);

  // 픽셀 추출 (흰색/투명 배경 제외)
  const pixels = [];
  const rawPixels = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const rgba = Jimp.intToRGBA(img.getPixelColor(c, r));
      rawPixels.push(rgba);
      // 알파 0 or 흰색에 가까운 픽셀은 배경으로 처리
      const isWhite = rgba.r > 230 && rgba.g > 230 && rgba.b > 230;
      const isTransparent = rgba.a < 50;
      if (!isWhite && !isTransparent) {
        pixels.push([rgba.r, rgba.g, rgba.b]);
      }
    }
  }

  if (pixels.length === 0) throw new Error('유효한 픽셀 없음');

  // k-means 클러스터링
  const { centers, assignments } = kMeans(pixels, colorCount);

  // 색상 번호 맵 만들기 (1부터 시작, 0=배경)
  const numberColors = {};
  centers.forEach((c, i) => { numberColors[i + 1] = toHex(c[0], c[1], c[2]); });

  // 그리드 생성
  let pixelIdx = 0;
  const grid = [];
  for (let r = 0; r < gridSize; r++) {
    const row = [];
    for (let c = 0; c < gridSize; c++) {
      const rgba = rawPixels[r * gridSize + c];
      const isWhite = rgba.r > 230 && rgba.g > 230 && rgba.b > 230;
      const isTransparent = rgba.a < 50;
      if (isWhite || isTransparent) {
        row.push(0);
      } else {
        row.push(assignments[pixelIdx] + 1);
        pixelIdx++;
      }
    }
    grid.push(row);
  }

  // 노이즈 제거 (고립된 픽셀 평탄화 3회)
  const cleanGrid = denoiseGrid(grid, 3);

  return { grid: cleanGrid, numberColors };
}

// ── TypeScript 코드 생성 ─────────────────────────────────────────────
function generateCode(entries) {
  let code = '\n/* ── AI 생성 도안 시리즈 ── */\n\n';

  for (const { id, grid, numberColors } of entries) {
    const constName = id.toUpperCase().replace(/-/g, '_') + '_COLORS';

    // 색상 팔레트
    const colorEntries = Object.entries(numberColors)
      .map(([k, v]) => `${k}: '${v}'`)
      .join(', ');
    code += `const ${constName} = { ${colorEntries} } as Record<number,string>;\n`;
  }

  code += '\n';

  for (const { id, grid, numberColors } of entries) {
    const fnName = 'make' + id.split('_').map(s => s[0].toUpperCase() + s.slice(1)).join('');
    const constName = id.toUpperCase().replace(/-/g, '_') + '_COLORS';
    const S = grid.length;

    code += `/** ${id} (${S}x${S} - AI 생성) */\n`;
    code += `function ${fnName}(): number[][] {\n`;
    code += `  return [\n`;
    for (const row of grid) {
      code += `    [${row.join(',')}],\n`;
    }
    code += `  ];\n}\n\n`;
  }

  return code;
}

function generatePageEntries(entries, imageInfos) {
  return entries.map(({ id, grid, numberColors }, i) => {
    const info = imageInfos[i];
    const fnName = 'make' + id.split('_').map(s => s[0].toUpperCase() + s.slice(1)).join('');
    const constName = id.toUpperCase().replace(/-/g, '_') + '_COLORS';
    return `  { id: '${id}', title: '${info.title}', subtitle: '${info.subtitle}', grid: ${fnName}(), numberColors: ${constName} },`;
  }).join('\n');
}

// ── 메인 ────────────────────────────────────────────────────────────
async function main() {
  const publicDir = path.join(__dirname, '..', 'public');
  const outFile   = path.join(__dirname, 'converted_patterns.ts');

  const entries = [];
  for (const info of IMAGES) {
    const imgPath = path.join(publicDir, info.file);
    if (!fs.existsSync(imgPath)) {
      console.warn(`⚠️  파일 없음: ${info.file}`);
      continue;
    }
    console.log(`변환 중: ${info.title}...`);
    try {
      const { grid, numberColors } = await convertImage(imgPath, GRID_SIZE, COLOR_COUNT);
      entries.push({ id: info.id, grid, numberColors });
      console.log(`  ✅ 완료 (색상 ${Object.keys(numberColors).length}개)`);
    } catch (e) {
      console.error(`  ❌ 실패: ${e.message}`);
    }
  }

  const code = generateCode(entries);
  const pageEntries = generatePageEntries(entries, IMAGES);

  fs.writeFileSync(outFile, code, 'utf8');
  console.log(`\n✅ 변환 완료! → scripts/converted_patterns.ts`);
  console.log('\nPAGES 배열에 추가할 항목:');
  console.log(pageEntries);
}

main().catch(console.error);
