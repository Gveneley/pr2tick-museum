import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type {
  GameScreen, Player, Quest, Room, Exhibit, LobbyPlayer,
  Achievement, InventoryItem, GameNotification, PlayerClass,
  PlayerAbility, Currency, Match3Cell
} from '../types/game';

const ABILITIES: PlayerAbility[] = [
  { id: 'timefreeze', name: 'Стоп-время', description: 'Заморозить всё на 10 сек', icon: '⏱️', used: false },
  { id: 'xray', name: 'Рентген', description: 'Видеть сквозь стены', icon: '👁️', used: false },
  { id: 'speedboost', name: 'Турбо', description: 'Скорость ×3 на 30 сек', icon: '⚡', used: false },
  { id: 'magnet', name: 'Магнит', description: 'Притянуть все монеты', icon: '🧲', used: false },
  { id: 'reveal', name: 'Откровение', description: 'Открыть все тайники', icon: '✨', used: false },
  { id: 'double', name: 'Двойник', description: 'Удвоить награду', icon: '💫', used: false },
];

const PLAYER_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A'];

const EXHIBITS: Exhibit[] = [
  { id: 'e1', name: 'Диплом основателя УрФУ', description: 'Первый диплом Уральского федерального университета, подписанный в 1920 году. Символ начала высшего образования на Урале.', year: '1920', category: 'Документы', discovered: false, position: { x: -8, y: 0, z: -5 }, roomId: 'hall1', glowColor: '#FFD700' },
  { id: 'e2', name: 'Печать УПИ', description: 'Официальная печать Уральского политехнического института. Использовалась для заверения важнейших документов университета.', year: '1934', category: 'Артефакты', discovered: false, position: { x: 8, y: 0, z: -5 }, roomId: 'hall1', glowColor: '#C0C0C0' },
  { id: 'e3', name: 'Первый учебник физики', description: 'Редкий экземпляр учебника по физике, использовавшегося в первые годы существования университета. Рукописные заметки преподавателей.', year: '1925', category: 'Книги', discovered: false, position: { x: 0, y: 0, z: -12 }, roomId: 'hall1', glowColor: '#87CEEB' },
  { id: 'e4', name: 'Атомная модель', description: 'Демонстрационная модель атома, созданная кафедрой ядерной физики. Использовалась для обучения студентов в эпоху атомной науки.', year: '1955', category: 'Наука', discovered: false, position: { x: -8, y: 0, z: 5 }, roomId: 'hall2', glowColor: '#00FF7F' },
  { id: 'e5', name: 'Первый компьютер УПИ', description: 'ЭВМ первого поколения, установленная в УПИ. Положила начало цифровой эпохе в уральской науке и образовании.', year: '1962', category: 'Техника', discovered: false, position: { x: 8, y: 0, z: 5 }, roomId: 'hall2', glowColor: '#9370DB' },
  { id: 'e6', name: 'Орден Трудового Красного Знамени', description: 'Орден, которым был награждён университет за выдающийся вклад в развитие науки и образования СССР.', year: '1970', category: 'Награды', discovered: false, position: { x: 0, y: 0, z: 5 }, roomId: 'hall2', glowColor: '#FF4500' },
  { id: 'e7', name: 'Архив фотографий', description: 'Уникальная коллекция фотографий студенческой жизни УрФУ с 1950-х по 2000-е годы. Более 1000 снимков эпохи.', year: '1950-2000', category: 'Фото', discovered: false, position: { x: -8, y: 0, z: 0 }, roomId: 'hall3', glowColor: '#FF69B4' },
  { id: 'e8', name: 'Макет кампуса', description: 'Детализированный архитектурный макет кампуса УрФУ, показывающий его развитие и расширение за 100 лет.', year: '2020', category: 'Архитектура', discovered: false, position: { x: 8, y: 0, z: 0 }, roomId: 'hall3', glowColor: '#1E90FF' },
  { id: 'e9', name: 'Флаг победителей', description: 'Флаг команды УрФУ — победителей международной олимпиады по математике. Символ интеллектуального превосходства Урала.', year: '2015', category: 'Спорт', discovered: false, position: { x: 0, y: 0, z: -8 }, roomId: 'hall3', glowColor: '#FFD700' },
  { id: 'e10', name: 'Секретный манускрипт', description: 'ТАЙНЫЙ экспонат! Зашифрованный документ, содержащий секреты основания университета. Доступен только избранным!', year: '???', category: 'Тайны', discovered: false, position: { x: 0, y: 0, z: 0 }, roomId: 'secret', glowColor: '#FF00FF' },
];

const QUESTS: Quest[] = [
  { id: 'q1', title: 'Первые шаги', description: 'Исследуйте Зал 1 и найдите 2 экспоната', type: 'exploration', completed: false, reward: { bronze: 150, silver: 1, gold: 0 }, roomId: 'hall1' },
  { id: 'q2', title: 'Хранитель истории', description: 'Прочитайте описание диплома основателя', type: 'exploration', completed: false, reward: { bronze: 200, silver: 1, gold: 0 }, roomId: 'hall1' },
  { id: 'q3', title: 'Логическая загадка', description: 'Решите головоломку атомной модели', type: 'logic', completed: false, reward: { bronze: 300, silver: 2, gold: 0 }, roomId: 'hall2' },
  { id: 'q4', title: 'Цифровая эпоха', description: 'Изучите первый компьютер УПИ', type: 'exploration', completed: false, reward: { bronze: 250, silver: 1, gold: 0 }, roomId: 'hall2' },
  { id: 'q5', title: 'Match-3 Мастер', description: 'Пройдите мини-игру "3 в ряд"', type: 'minigame', completed: false, reward: { bronze: 400, silver: 3, gold: 0 }, roomId: 'hall2' },
  { id: 'q6', title: 'Командная работа', description: 'Соберитесь всей командой у макета кампуса', type: 'coop', completed: false, reward: { bronze: 500, silver: 4, gold: 0 }, roomId: 'hall3' },
  { id: 'q7', title: 'Фотоохотник', description: 'Найдите архив фотографий и откройте галерею', type: 'exploration', completed: false, reward: { bronze: 200, silver: 1, gold: 0 }, roomId: 'hall3' },
  { id: 'q8', title: 'Чемпион', description: 'Изучите флаг победителей', type: 'exploration', completed: false, reward: { bronze: 300, silver: 2, gold: 0 }, roomId: 'hall3' },
  { id: 'q9', title: 'Исследователь тайн', description: 'Найдите вход в тайную комнату', type: 'exploration', completed: false, reward: { bronze: 800, silver: 5, gold: 0 }, roomId: 'secret' },
  { id: 'q10', title: 'Легенда УрФУ', description: 'Откройте тайный манускрипт (уникальная награда!)', type: 'exploration', completed: false, reward: { bronze: 0, silver: 10, gold: 1 }, roomId: 'secret' },
];

const ROOMS: Room[] = [
  { id: 'hall1', name: 'Зал Основания', description: 'История основания УрФУ (1920–1945)', color: '#1a237e', hasSecretRoom: false, secretRoomUnlocked: false, exhibits: EXHIBITS.filter(e => e.roomId === 'hall1') },
  { id: 'hall2', name: 'Зал Науки', description: 'Научные достижения и технологии (1945–1990)', color: '#1b5e20', hasSecretRoom: false, secretRoomUnlocked: false, exhibits: EXHIBITS.filter(e => e.roomId === 'hall2') },
  { id: 'hall3', name: 'Зал Современности', description: 'УрФУ в новом тысячелетии (1990–2024)', color: '#4a148c', hasSecretRoom: false, secretRoomUnlocked: false, exhibits: EXHIBITS.filter(e => e.roomId === 'hall3') },
  { id: 'secret', name: '🔐 Тайная Комната', description: 'Секреты и легенды УрФУ', color: '#b71c1c', hasSecretRoom: true, secretRoomUnlocked: false, exhibits: EXHIBITS.filter(e => e.roomId === 'secret') },
];

const ACHIEVEMENTS: Achievement[] = [
  { id: 'a1', title: 'Первый Шаг', description: 'Войдите в музей впервые', icon: '🚶', unlocked: false, progress: 0, maxProgress: 1 },
  { id: 'a2', title: 'Исследователь', description: 'Откройте 5 экспонатов', icon: '🔍', unlocked: false, progress: 0, maxProgress: 5 },
  { id: 'a3', title: 'Коллаборатор', description: 'Выполните кооперативное задание', icon: '🤝', unlocked: false, progress: 0, maxProgress: 1 },
  { id: 'a4', title: 'Match-3 Гений', description: 'Победите в мини-игре', icon: '💎', unlocked: false, progress: 0, maxProgress: 1 },
  { id: 'a5', title: 'Охотник за тайнами', description: 'Найдите тайную комнату', icon: '🔐', unlocked: false, progress: 0, maxProgress: 1 },
  { id: 'a6', title: 'Миллионер', description: 'Накопите 1 gold', icon: '🥇', unlocked: false, progress: 0, maxProgress: 1 },
  { id: 'a7', title: 'Полный музей', description: 'Выполните все 10 заданий', icon: '🏛️', unlocked: false, progress: 0, maxProgress: 10 },
  { id: 'a8', title: 'Социальная бабочка', description: 'Поиграйте с 3 игроками', icon: '🦋', unlocked: false, progress: 0, maxProgress: 3 },
];

const INVENTORY_ITEMS: InventoryItem[] = [
  { id: 'i1', name: 'Лупа историка', description: 'Увеличивает детали экспонатов', icon: '🔬', rarity: 'common', quantity: 1 },
  { id: 'i2', name: 'Университетский пропуск', description: 'Открывает закрытые залы', icon: '🎫', rarity: 'rare', quantity: 1 },
  { id: 'i3', name: 'Золотая медаль', description: 'Символ академического превосходства', icon: '🏅', rarity: 'epic', quantity: 0 },
  { id: 'i4', name: 'Книга тайн УрФУ', description: 'Содержит скрытые знания', icon: '📖', rarity: 'legendary', quantity: 0 },
];

function generateLobbyCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

interface GameState {
  screen: GameScreen;
  player: Player | null;
  lobbyCode: string;
  lobbyPlayers: LobbyPlayer[];
  rooms: Room[];
  exhibits: Exhibit[];
  quests: Quest[];
  achievements: Achievement[];
  inventory: InventoryItem[];
  notifications: GameNotification[];
  currentRoomId: string;
  showExhibit: Exhibit | null;
  showMatch3: boolean;
  match3Grid: Match3Cell[][];
  match3Score: number;
  match3Moves: number;
  match3Won: boolean;
  sessionStats: { questsDone: number; exhibitsFound: number; timeSeconds: number };
  multiplayer: boolean;
  showSecretRoom: boolean;
  activeQuestId: string | null;
  totalEarned: Currency;

  setScreen: (screen: GameScreen) => void;
  createPlayer: (name: string, gender: 'male' | 'female', playerClass: PlayerClass) => void;
  createLobby: () => void;
  joinLobby: (code: string) => void;
  setPlayerReady: () => void;
  startGame: () => void;
  movePlayer: (x: number, y: number, z: number, rotation: number) => void;
  setAnimation: (anim: Player['animation']) => void;
  discoverExhibit: (id: string) => void;
  openExhibit: (exhibit: Exhibit | null) => void;
  completeQuest: (id: string) => void;
  setCurrentRoom: (roomId: string) => void;
  addNotification: (message: string, type: GameNotification['type']) => void;
  removeNotification: (id: string) => void;
  useAbility: () => void;
  openMatch3: () => void;
  closeMatch3: () => void;
  match3Swap: (r1: number, c1: number, r2: number, c2: number) => void;
  unlockSecretRoom: () => void;
  setMultiplayer: (v: boolean) => void;
  addCurrency: (bronze?: number, silver?: number, gold?: number) => void;
  checkAchievements: () => void;
  endSession: () => void;
}

function createMatch3Grid(): Match3Cell[][] {
  const types = 6;
  return Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => ({
      type: Math.floor(Math.random() * types),
      matched: false,
      falling: false,
    }))
  );
}

function findMatches(grid: Match3Cell[][]): [number, number][] {
  const matched: [number, number][] = [];
  const rows = grid.length, cols = grid[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols - 2; c++) {
      if (grid[r][c].type === grid[r][c + 1].type && grid[r][c].type === grid[r][c + 2].type) {
        matched.push([r, c], [r, c + 1], [r, c + 2]);
      }
    }
  }
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows - 2; r++) {
      if (grid[r][c].type === grid[r + 1][c].type && grid[r][c].type === grid[r + 2][c].type) {
        matched.push([r, c], [r + 1, c], [r + 2, c]);
      }
    }
  }
  return matched;
}

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'splash',
  player: null,
  lobbyCode: '',
  lobbyPlayers: [],
  rooms: ROOMS,
  exhibits: EXHIBITS,
  quests: QUESTS,
  achievements: ACHIEVEMENTS,
  inventory: INVENTORY_ITEMS,
  notifications: [],
  currentRoomId: 'hall1',
  showExhibit: null,
  showMatch3: false,
  match3Grid: createMatch3Grid(),
  match3Score: 0,
  match3Moves: 20,
  match3Won: false,
  sessionStats: { questsDone: 0, exhibitsFound: 0, timeSeconds: 0 },
  multiplayer: false,
  showSecretRoom: false,
  activeQuestId: null,
  totalEarned: { bronze: 0, silver: 0, gold: 0 },

  setScreen: (screen) => set({ screen }),

  createPlayer: (name, gender, playerClass) => {
    const ability = ABILITIES[Math.floor(Math.random() * ABILITIES.length)];
    const colorIndex = Math.floor(Math.random() * PLAYER_COLORS.length);
    const player: Player = {
      id: nanoid(),
      name,
      gender,
      playerClass,
      ability: { ...ability },
      currency: { bronze: 500, silver: 5, gold: 0 },
      position: { x: 0, y: 0, z: 0 },
      rotation: 0,
      animation: 'idle',
      isReady: false,
      color: PLAYER_COLORS[colorIndex],
    };
    set({ player });
    get().addNotification(`Добро пожаловать, ${name}! Способность: ${ability.icon} ${ability.name}`, 'success');
  },

  createLobby: () => {
    const code = generateLobbyCode();
    const p = get().player;
    if (!p) return;
    const lobbyPlayer: LobbyPlayer = {
      id: p.id, name: p.name, playerClass: p.playerClass, gender: p.gender,
      color: p.color, isReady: false, isHost: true,
    };
    const bots: LobbyPlayer[] = [
      { id: nanoid(), name: 'Алексей', playerClass: 'explorer', gender: 'male', color: PLAYER_COLORS[1], isReady: true, isHost: false },
      { id: nanoid(), name: 'Мария', playerClass: 'titan', gender: 'female', color: PLAYER_COLORS[2], isReady: true, isHost: false },
    ];
    set({ lobbyCode: code, lobbyPlayers: [lobbyPlayer, ...bots], multiplayer: true });
    get().addNotification(`Лобби создано! Код: ${code}`, 'info');
  },

  joinLobby: (code) => {
    const p = get().player;
    if (!p) return;
    const lobbyPlayer: LobbyPlayer = {
      id: p.id, name: p.name, playerClass: p.playerClass, gender: p.gender,
      color: p.color, isReady: false, isHost: false,
    };
    const host: LobbyPlayer = {
      id: nanoid(), name: 'Игрок-хост', playerClass: 'outcast', gender: 'male',
      color: PLAYER_COLORS[0], isReady: true, isHost: true,
    };
    set({ lobbyCode: code.toUpperCase(), lobbyPlayers: [host, lobbyPlayer], multiplayer: true });
    get().addNotification(`Вы вошли в лобби ${code.toUpperCase()}`, 'success');
  },

  setPlayerReady: () => {
    const p = get().player;
    if (!p) return;
    set(state => ({
      lobbyPlayers: state.lobbyPlayers.map(lp =>
        lp.id === p.id ? { ...lp, isReady: true } : lp
      )
    }));
  },

  startGame: () => {
    const hasSecret = Math.random() < 0.2;
    set(state => ({
      screen: 'game',
      showSecretRoom: hasSecret,
      rooms: state.rooms.map(r => r.id === 'secret' ? { ...r, hasSecretRoom: hasSecret } : r),
      quests: QUESTS.filter(q => hasSecret || q.roomId !== 'secret').slice(0, 10),
    }));
    get().addNotification('🏛️ Добро пожаловать в музей УрФУ! Исследуйте и выполняйте задания.', 'info');
    if (get().showSecretRoom) {
      setTimeout(() => get().addNotification('🔐 Обнаружена тайная комната! Найдите вход...', 'warning'), 3000);
    }
    get().checkAchievements();
  },

  movePlayer: (x, y, z, rotation) => {
    set(state => ({
      player: state.player ? { ...state.player, position: { x, y, z }, rotation } : null
    }));
  },

  setAnimation: (anim) => {
    set(state => ({ player: state.player ? { ...state.player, animation: anim } : null }));
  },

  discoverExhibit: (id) => {
    set(state => ({
      exhibits: state.exhibits.map(e => e.id === id ? { ...e, discovered: true } : e)
    }));
    const ex = get().exhibits.find(e => e.id === id);
    if (ex) {
      get().addNotification(`🔍 Обнаружен экспонат: "${ex.name}"`, 'success');
      get().addCurrency(50, 0, 0);
      set(state => ({
        sessionStats: { ...state.sessionStats, exhibitsFound: state.sessionStats.exhibitsFound + 1 }
      }));
    }
    get().checkAchievements();
  },

  openExhibit: (exhibit) => set({ showExhibit: exhibit }),

  completeQuest: (id) => {
    const quest = get().quests.find(q => q.id === id);
    if (!quest || quest.completed) return;
    set(state => ({
      quests: state.quests.map(q => q.id === id ? { ...q, completed: true } : q),
      sessionStats: { ...state.sessionStats, questsDone: state.sessionStats.questsDone + 1 }
    }));
    get().addCurrency(quest.reward.bronze, quest.reward.silver, quest.reward.gold);
    get().addNotification(`✅ Задание выполнено: "${quest.title}"! +${quest.reward.silver}💎`, 'success');
    get().checkAchievements();
    const done = get().quests.filter(q => q.completed).length;
    if (done >= 10) setTimeout(() => get().endSession(), 2000);
  },

  setCurrentRoom: (roomId) => set({ currentRoomId: roomId }),

  addNotification: (message, type) => {
    const n: GameNotification = { id: nanoid(), message, type, duration: 4000 };
    set(state => ({ notifications: [...state.notifications.slice(-4), n] }));
    setTimeout(() => get().removeNotification(n.id), n.duration);
  },

  removeNotification: (id) => {
    set(state => ({ notifications: state.notifications.filter(n => n.id !== id) }));
  },

  useAbility: () => {
    const p = get().player;
    if (!p || !p.ability || p.ability.used) return;
    set(state => ({
      player: state.player ? { ...state.player, ability: state.player.ability ? { ...state.player.ability, used: true } : null } : null
    }));
    get().addNotification(`⚡ Способность "${p.ability.name}" активирована!`, 'warning');
  },

  openMatch3: () => set({ showMatch3: true, match3Grid: createMatch3Grid(), match3Score: 0, match3Moves: 20, match3Won: false }),
  closeMatch3: () => set({ showMatch3: false }),

  match3Swap: (r1, c1, r2, c2) => {
    set(state => {
      if (state.match3Moves <= 0 || state.match3Won) return state;
      const grid = state.match3Grid.map(row => row.map(cell => ({ ...cell })));
      const tmp = grid[r1][c1].type;
      grid[r1][c1].type = grid[r2][c2].type;
      grid[r2][c2].type = tmp;
      const matches = findMatches(grid);
      if (matches.length === 0) {
        grid[r1][c1].type = grid[r2][c2].type;
        grid[r2][c2].type = tmp;
        return { ...state, match3Grid: grid };
      }
      matches.forEach(([r, c]) => { grid[r][c].matched = true; });
      let score = state.match3Score + matches.length * 10;
      const moves = state.match3Moves - 1;
      const won = score >= 100;
      if (won) {
        setTimeout(() => {
          get().completeQuest('q5');
          get().addCurrency(400, 3, 0);
          get().addNotification('🎉 Match-3 пройден! Награда получена!', 'success');
        }, 500);
      }
      return { ...state, match3Grid: grid, match3Score: score, match3Moves: moves, match3Won: won };
    });
  },

  unlockSecretRoom: () => {
    set(state => ({
      rooms: state.rooms.map(r => r.id === 'secret' ? { ...r, secretRoomUnlocked: true } : r)
    }));
    get().addNotification('🔐 Тайная комната открыта!', 'warning');
    get().completeQuest('q9');
  },

  setMultiplayer: (v) => set({ multiplayer: v }),

  addCurrency: (bronze = 0, silver = 0, gold = 0) => {
    set(state => {
      const curr = state.player?.currency ?? { bronze: 0, silver: 0, gold: 0 };
      let nb = curr.bronze + bronze;
      let ns = curr.silver + silver;
      let ng = curr.gold + gold;
      ns += Math.floor(nb / 100); nb = nb % 100;
      ng += Math.floor(ns / 1000); ns = ns % 1000;
      const newCurrency = { bronze: nb, silver: ns, gold: ng };
      return {
        player: state.player ? { ...state.player, currency: newCurrency } : null,
        totalEarned: { bronze: state.totalEarned.bronze + bronze, silver: state.totalEarned.silver + silver, gold: state.totalEarned.gold + gold },
      };
    });
  },

  checkAchievements: () => {
    const state = get();
    const discovered = state.exhibits.filter(e => e.discovered).length;
    const questsDone = state.quests.filter(q => q.completed).length;
    const secretUnlocked = state.rooms.find(r => r.id === 'secret')?.secretRoomUnlocked ?? false;
    set(prev => ({
      achievements: prev.achievements.map(a => {
        let progress = a.progress;
        if (a.id === 'a1') progress = state.screen === 'game' ? 1 : 0;
        if (a.id === 'a2') progress = discovered;
        if (a.id === 'a4') progress = state.quests.find(q => q.id === 'q5')?.completed ? 1 : 0;
        if (a.id === 'a5') progress = secretUnlocked ? 1 : 0;
        if (a.id === 'a6') progress = (state.player?.currency.gold ?? 0) >= 1 ? 1 : 0;
        if (a.id === 'a7') progress = questsDone;
        if (a.id === 'a8') progress = state.lobbyPlayers.length;
        return { ...a, progress, unlocked: progress >= a.maxProgress };
      })
    }));
  },

  endSession: () => {
    set({ screen: 'sessionEnd' });
    get().addNotification('🏁 Игровая сессия завершена!', 'info');
  },
}));
