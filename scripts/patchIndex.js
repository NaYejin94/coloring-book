/**
 * converted_patterns.ts 내용으로 index.ts의 AI 도안 섹션을 교체
 */
const fs = require('fs');
const path = require('path');

const indexPath  = path.join(__dirname, '..', 'src', 'pages', 'index.ts');
const patternsPath = path.join(__dirname, 'converted_patterns.ts');

let index    = fs.readFileSync(indexPath, 'utf8');
const patterns = fs.readFileSync(patternsPath, 'utf8');

// ── 1. 색상 팔레트 5줄 추출 ──────────────────────────────────────────
const paletteRe = /const CAT_TEACUP_COLORS[^\n]+\nconst RABBIT_FLOWER_COLORS[^\n]+\nconst SQUIRREL_BAKER_COLORS[^\n]+\nconst REDPANDA_STUDY_COLORS[^\n]+\nconst TERRARIUM_DEER_COLORS[^\n]+/;
const newPaletteMatch = patterns.match(paletteRe);
if (!newPaletteMatch) { console.error('❌ 팔레트 추출 실패'); process.exit(1); }
const newPalettes = newPaletteMatch[0];

// ── 2. 그리드 함수 5개 추출 (/** cat_teacup 부터 파일 끝) ────────────
const funcStart = patterns.indexOf('/** cat_teacup');
if (funcStart === -1) { console.error('❌ 함수 섹션 시작점 없음'); process.exit(1); }
const newFunctions = patterns.slice(funcStart).trimEnd();

// ── 3. index.ts 팔레트 교체 ──────────────────────────────────────────
if (!paletteRe.test(index)) { console.error('❌ index.ts 팔레트 패턴 없음'); process.exit(1); }
index = index.replace(paletteRe, newPalettes);
console.log('✅ 색상 팔레트 교체 완료');

// ── 4. index.ts 그리드 함수 교체 ─────────────────────────────────────
const funcBlockRe = /\/\* ── AI 생성 도안 시리즈 그리드 함수 ── \*\/[\s\S]+?(?=\/\* ── 페이지 목록)/;
if (!funcBlockRe.test(index)) { console.error('❌ 함수 블록 패턴 없음'); process.exit(1); }
index = index.replace(
  funcBlockRe,
  `/* ── AI 생성 도안 시리즈 그리드 함수 ── */\n\n${newFunctions}\n\n`
);
console.log('✅ 그리드 함수 교체 완료');

// ── 5. 저장 ──────────────────────────────────────────────────────────
fs.writeFileSync(indexPath, index, 'utf8');
console.log('✅ index.ts 저장 완료');
