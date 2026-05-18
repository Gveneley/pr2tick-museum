export type GameScreen =
  | 'splash'
  | 'mainMenu'
  | 'lobby'
  | 'characterCreate'
  | 'game'
  | 'inventory'
  | 'shop'
  | 'achievements'
  | 'leaderboard'
  | 'sessionEnd';

export type PlayerClass = 'explorer' | 'freeloader' | 'outcast' | 'titan';
export type PlayerGender = 'male' | 'female';
// re-export to avoid unused warning
export type { PlayerGender as Gender };

export type Currency = {
  bronze: number;
  silver: number;
  gold: number;
};

export type PlayerAbility = {
  id: string;
  name: string;
  description: string;
  icon: string;
  used: boolean;
};

export type QuestType = 'exploration' | 'logic' | 'coop' | 'minigame';

export type Quest = {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  completed: boolean;
  reward: { bronze: number; silver: number; gold: number };
  roomId: string;
  position?: { x: number; z: number };
};

export type Exhibit = {
  id: string;
  name: string;
  description: string;
  year: string;
  category: string;
  discovered: boolean;
  position: { x: number; y: number; z: number };
  roomId: string;
  glowColor: string;
};

export type Room = {
  id: string;
  name: string;
  description: string;
  color: string;
  hasSecretRoom: boolean;
  secretRoomUnlocked: boolean;
  exhibits: Exhibit[];
};

export type Player = {
  id: string;
  name: string;
  gender: PlayerGender;
  playerClass: PlayerClass;
  ability: PlayerAbility | null;
  currency: Currency;
  position: { x: number; y: number; z: number };
  rotation: number;
  animation: 'idle' | 'walk' | 'wave' | 'jump' | 'crouch' | 'hold';
  isReady: boolean;
  color: string;
};

export type LobbyPlayer = {
  id: string;
  name: string;
  playerClass: PlayerClass;
  gender: PlayerGender;
  color: string;
  isReady: boolean;
  isHost: boolean;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
};

export type InventoryItem = {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  quantity: number;
};

export type Match3Cell = {
  type: number;
  matched: boolean;
  falling: boolean;
};

export type GameNotification = {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration: number;
};
