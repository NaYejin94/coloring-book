export interface PageMeta {
  id: string;
  title: string;
  subtitle: string;
  grid: number[][];          // 2D 배열: 0 = 흰 배경(인터랙션 없음), 1~N = 유저가 채우는 칸
  numberColors: Record<number, string>;
}
