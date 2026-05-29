// ============================================================
// 易途 — 核心类型定义
// ============================================================

/** 五行 */
export type WuXing = "金" | "木" | "水" | "火" | "土";

/** 爻: 阳爻(⚊) 或 阴爻(⚋) */
export type Yao = "阳" | "阴";

/** 阴阳比: [阳爻数, 阴爻数] */
export type YinYangRatio = [number, number];

/** 卡牌稀有度 */
export type Rarity = "传说" | "稀有" | "精良" | "普通";

/** 六爻表示: 从初爻到上爻, 共6爻 */
export type SixYao = [Yao, Yao, Yao, Yao, Yao, Yao];

/** 卦象卡牌 */
export interface HexagramCard {
  id: number;              // 卦序 1-64
  name: string;            // 卦名
  nameCN: string;          // 中文名
  upperTrigram: string;    // 上卦八卦名
  lowerTrigram: string;    // 下卦八卦名
  symbol: string;          // 卦象符号 ☰☰
  wuXing: WuXing;          // 五行属性
  sixYao: SixYao;          // 六爻
  rarity: Rarity;          // 稀有度
  yangCost: number;        // 阳能消耗
  yinCost: number;         // 阴能消耗
  activeEffect: ActiveEffect;   // 主动效果
  passiveEffect: PassiveEffect; // 被动效果
  transformTo: number | null;   // 变卦潜力(卦序)
  transformYaoIndex: number;    // 可变之爻(0-5, -1表示不可变)
  description: string;          // 卦辞描述
}

export interface ActiveEffect {
  type: "damage" | "heal" | "shield" | "drawCard" | "energyGain" | "debuff";
  value: number;
  element?: WuXing;
  description: string;
}

export interface PassiveEffect {
  type: "none" | "yangPerTurn" | "yinPerTurn" | "damageBoost" | "shieldBoost";
  value: number;
  description: string;
}

/** 敌人 */
export interface Enemy {
  id: string;
  name: string;
  hexagram: number;        // 关联卦序
  hp: number;
  maxHp: number;
  shield?: number;
  attack: number;
  wuXing: WuXing;
  intent: EnemyIntent;
  description: string;
}

export interface EnemyIntent {
  type: "attack" | "defend" | "buff" | "debuff";
  value: number;
  description: string;
}

/** 玩家状态 */
export interface PlayerState {
  hp: number;
  maxHp: number;
  yangEnergy: number;
  yinEnergy: number;
  maxYangEnergy: number;
  maxYinEnergy: number;
  shield: number;
  strength: number;        // 力量加成
  deck: HexagramCard[];
  hand: HexagramCard[];
  drawPile: HexagramCard[];
  discardPile: HexagramCard[];
  relics: Relic[];
}

/** 遗器 */
export interface Relic {
  id: string;
  name: string;
  source: string;          // 出自哪句卦辞
  effect: RelicEffect;
  description: string;
}

export interface RelicEffect {
  type: string;
  value: number;
  trigger: string;
}

/** 战斗状态 */
export interface BattleState {
  player: PlayerState;
  enemy: Enemy;
  turn: number;
  log: string[];
  phase: "player_turn" | "enemy_turn" | "victory" | "defeat";
}

/** 地图节点 */
export interface MapNode {
  id: string;
  level: number;           // 爻位 1-6
  type: "battle" | "elite" | "event" | "shop" | "rest";
  hexagram: number;
  connectedTo: string[];
}

/** 游戏地图 */
export interface GameMap {
  nodes: MapNode[];
  currentNodeId: string;
}
