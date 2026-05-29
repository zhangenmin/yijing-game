// 易途 PvP — 类型定义
export type WuXing = "金" | "木" | "水" | "火" | "土";
export type Yao = "阳" | "阴";
export type SixYao = [Yao, Yao, Yao, Yao, Yao, Yao];
export type Rarity = "传说" | "稀有" | "精良" | "普通";

export interface HexagramCard {
  id: number; name: string; nameCN: string;
  upperTrigram: string; lowerTrigram: string; symbol: string;
  wuXing: WuXing; sixYao: SixYao; rarity: Rarity;
  yangCost: number; yinCost: number;
  activeEffect: ActiveEffect; passiveEffect: PassiveEffect;
  transformTo: number | null; transformYaoIndex: number;
  description: string;
}
export interface ActiveEffect {
  type: "damage" | "heal" | "shield" | "drawCard" | "energyGain" | "debuff";
  value: number; element?: WuXing; description: string;
}
export interface PassiveEffect {
  type: "none" | "yangPerTurn" | "yinPerTurn" | "damageBoost" | "shieldBoost";
  value: number; description: string;
}

/** 单个玩家状态 */
export interface PlayerState {
  id: 1 | 2;
  name: string;
  hp: number; maxHp: number;
  yangEnergy: number; yinEnergy: number;
  maxYangEnergy: number; maxYinEnergy: number;
  shield: number; strength: number;
  deck: HexagramCard[]; hand: HexagramCard[];
  drawPile: HexagramCard[]; discardPile: HexagramCard[];
  selectedCards: number[];  // 本回合选中的手牌索引
}

/** PvP 战斗状态 */
export interface PvPBattleState {
  player1: PlayerState;
  player2: PlayerState;
  turn: number;
  log: string[];
  phase: "p1_select" | "flip_screen" | "p2_select" | "reveal" | "resolve" | "victory_p1" | "victory_p2";
  revealCards: { player1: HexagramCard[]; player2: HexagramCard[] };
  p1Confirmed: boolean;
  p2Confirmed: boolean;
}