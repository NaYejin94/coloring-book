export type PageTheme = '본캐와부캐' | '일상속판타지' | '자연힐링' | '판타지세계';
export type PageDifficulty = 'simple' | 'standard' | 'detailed';

export interface PageMeta {
  id: string;
  title: string;
  subtitle: string;
  grid: number[][];          // 2D 배열: 0 = 흰 배경(인터랙션 없음), 1~N = 유저가 채우는 칸
  numberColors: Record<number, string>;
  theme: PageTheme;          // 테마 카테고리
  difficulty: PageDifficulty; // 난이도: 20x20=simple, 25x25=standard, 30x30+=detailed
}

export interface TileItem {
  tileIndex: number;         // 0 ~ tileCols*tileRows-1
  grid: number[][];          // tileH × tileW
}

export interface CanvasMeta {
  id: string;
  title: string;
  subtitle: string;
  tileCols: number;          // 타일 열 수 (e.g. 10)
  tileRows: number;          // 타일 행 수 (e.g. 8)
  tileW: number;             // 타일당 셀 너비 (e.g. 9)
  tileH: number;             // 타일당 셀 높이 (e.g. 11)
  numberColors: Record<number, string>;  // 전체 공유 팔레트
  tiles: TileItem[];         // 길이 = tileCols × tileRows
}
