import { CanvasMeta } from '../types';

// tileCols=8, tileRows=9 → 72타일 / tileW=10, tileH=10 → 80×90 그리드
const TILE_COLS = 8;
const TILE_ROWS = 9;
const TILE_W    = 10;
const TILE_H    = 10;

export const CANVASES: CanvasMeta[] = [
  // ── 일상속판타지 ──
  { id: 'duck_bathtub',    title: '보석 욕조 오리',    subtitle: '반짝반짝 목욕 중',        theme: '일상속판타지', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/duck_bathtub.png')    },
  { id: 'cat_icecream',    title: '아이스크림 냥',     subtitle: '선글라스 고양이의 여름',   theme: '일상속판타지', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/cat_icecream.png')    },
  { id: 'pearl_hamster',   title: '진주귀걸이 햄스터', subtitle: '베르메르 햄스터',          theme: '일상속판타지', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/pearl_hamster.png')   },
  { id: 'cat_monalisa',    title: '모나리자 냥',       subtitle: '레오나르도의 고양이',      theme: '일상속판타지', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/cat_monalisa.png')    },
  { id: 'cat_starrynight', title: '별밤의 고양이',     subtitle: '반 고흐 스타일',           theme: '일상속판타지', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/cat_starrynight.png') },
  { id: 'hamster_scream',  title: '절규 햄스터',       subtitle: '뭉크 햄스터의 절규',       theme: '일상속판타지', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/hamster_scream.png')  },
  { id: 'cat_milkmaid',    title: '우유 따르는 냥',    subtitle: '베르메르 고양이',          theme: '일상속판타지', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/cat_milkmaid.png')    },
  { id: 'cat_kiss',        title: '키스 냥',           subtitle: '클림트 고양이의 키스',     theme: '일상속판타지', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/cat_kiss.png')        },
  { id: 'cat_teacup',      title: '티컵 고양이',       subtitle: '홍차 한 잔의 여유',        theme: '일상속판타지', difficulty: 'simple',   tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/cat_teacup.png')      },
  // ── 본캐와부캐 ──
  { id: 'otter_cereal',    title: '시리얼 수달',       subtitle: '아침밥은 시리얼',          theme: '본캐와부캐',  difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/otter_cereal.png')    },
  { id: 'cat_keyboard',    title: '키보드 냥',         subtitle: '오늘도 야근 중',           theme: '본캐와부캐',  difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/cat_keyboard.png')    },
  { id: 'hamster_ramen',   title: '컵라면 햄스터',     subtitle: '3분 기다리는 중',          theme: '본캐와부캐',  difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/hamster_ramen.png')   },
  { id: 'squirrel_baker',  title: '제빵사 다람쥐',     subtitle: '오늘의 빵은 도토리빵',     theme: '본캐와부캐',  difficulty: 'simple',   tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/squirrel_baker.png')  },
  { id: 'redpanda_study',  title: '공부 레서판다',     subtitle: '열공 중인 레서판다',       theme: '본캐와부캐',  difficulty: 'simple',   tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/redpanda_study.png')  },
  // ── 자연힐링 ──
  { id: 'otter_donut',     title: '도넛 수달',         subtitle: '도넛 튜브 타고 둥둥',      theme: '자연힐링',   difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/otter_donut.png')     },
  { id: 'hamster_harvest', title: '황금들판 햄스터',   subtitle: '풍요로운 수확의 계절',     theme: '자연힐링',   difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/hamster_harvest.png') },
  { id: 'hamster_camping', title: '캠핑 햄스터',       subtitle: '캠프파이어 야경',          theme: '자연힐링',   difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/hamster_camping.png') },
  { id: 'raccoon_fishing', title: '낚시 너구리',       subtitle: '별빛 아래 낚시',           theme: '자연힐링',   difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/raccoon_fishing.png') },
  { id: 'redpanda_bike',   title: '자전거 레서판다',   subtitle: '페달 밟아 달려요',         theme: '자연힐링',   difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/redpanda_bike.png')   },
  { id: 'rabbit_flower',   title: '꽃다발 토끼',       subtitle: '봄날의 토끼',              theme: '자연힐링',   difficulty: 'simple',   tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/rabbit_flower.png')  },
  // ── 판타지세계 ──
  { id: 'sky_whale',       title: '하늘 고래',         subtitle: '도시 위를 나는 고래',      theme: '판타지세계', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/sky_whale.png')       },
  { id: 'bunny_coffee',    title: '커피잔 토끼',       subtitle: '픽셀아트 카페 토끼',       theme: '판타지세계', difficulty: 'standard', tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/bunny_coffee.png')    },
  { id: 'terrarium_deer',  title: '테라리움 사슴',     subtitle: '유리병 속 작은 세계',      theme: '판타지세계', difficulty: 'simple',   tileCols: TILE_COLS, tileRows: TILE_ROWS, tileW: TILE_W, tileH: TILE_H, numberColors: {}, tiles: [], imageSource: require('../../assets/designs/terrarium_deer.png')  },
];
