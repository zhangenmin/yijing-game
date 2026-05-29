// ============================================================
// 卦象地图生成 & 敌人数据
// ============================================================
import type { GameMap, MapNode, Enemy, WuXing } from "../types/index.js";
import { ALL_HEXAGRAMS } from "../data/hexagrams.js";

/** 生成卦象地图 */
export function generateMap(): GameMap {
  const nodes: MapNode[] = [];
  
  // 6层对应六爻
  const levelConfigs = [
    { level: 1, count: 3, types: ["battle", "battle", "event"] as const },
    { level: 2, count: 3, types: ["battle", "event", "rest"] as const },
    { level: 3, count: 2, types: ["elite", "battle"] as const },
    { level: 4, count: 2, types: ["shop", "event"] as const },
    { level: 5, count: 2, types: ["elite", "rest"] as const },
    { level: 6, count: 1, types: ["battle"] as const }, // Boss
  ];

  let prevLevelNodes: string[] = [];

  for (const cfg of levelConfigs) {
    const levelNodes: string[] = [];
    for (let i = 0; i < cfg.count; i++) {
      const hexId = Math.floor(Math.random() * 64) + 1;
      const node: MapNode = {
        id: `L${cfg.level}_${i}`,
        level: cfg.level,
        type: cfg.types[i],
        hexagram: hexId,
        connectedTo: [],
      };
      nodes.push(node);
      levelNodes.push(node.id);
    }

    // 连接上层节点
    if (prevLevelNodes.length > 0) {
      for (const pid of prevLevelNodes) {
        // 每个上层节点随机连接1-2个下层节点
        const targets = [...levelNodes].sort(() => Math.random() - 0.5).slice(0, 2);
        const parentNode = nodes.find(n => n.id === pid)!;
        parentNode.connectedTo.push(...targets);
      }
    }

    prevLevelNodes = levelNodes;
  }

  return {
    nodes,
    currentNodeId: nodes[0]?.id ?? "",
  };
}

/** 获取当前节点的可到达节点 */
export function getReachableNodes(map: GameMap): MapNode[] {
  const current = map.nodes.find(n => n.id === map.currentNodeId);
  if (!current) return [];
  return map.nodes.filter(n => current.connectedTo.includes(n.id));
}

/** 移动到节点 */
export function moveToNode(map: GameMap, nodeId: string): boolean {
  const reachable = getReachableNodes(map);
  if (reachable.some(n => n.id === nodeId)) {
    map.currentNodeId = nodeId;
    return true;
  }
  return false;
}

// ============================================================
// 敌人预设
// ============================================================

interface EnemyPreset {
  id: string;
  name: string;
  hexagramId: number;
  hp: number;
  attack: number;
  wuXing: WuXing;
  description: string;
}

const ENEMY_PRESETS: EnemyPreset[] = [
  // 初爻级: 3个小怪
  { id: "qianlong", name: "潜龙", hexagramId: 24, hp: 25, attack: 5, wuXing: "木", description: "潜龙勿用，阳在下也" },
  { id: "feilong", name: "飞龙", hexagramId: 1, hp: 28, attack: 6, wuXing: "金", description: "飞龙在天，大人造也" },
  { id: "kunlong", name: "坤马", hexagramId: 2, hp: 30, attack: 4, wuXing: "土", description: "牝马地类，行地无疆" },
  
  // 二爻级
  { id: "xianlong", name: "见龙", hexagramId: 19, hp: 35, attack: 7, wuXing: "水", description: "见龙在田，德施普也" },
  { id: "yangniao", name: "明夷鸟", hexagramId: 36, hp: 32, attack: 8, wuXing: "火", description: "明入地中，利艰贞" },
  
  // 三爻级: 精英
  { id: "tilong", name: "惕龙", hexagramId: 1, hp: 50, attack: 9, wuXing: "金", description: "君子终日乾乾，夕惕若厉" },
  { id: "dazhuang", name: "大壮", hexagramId: 34, hp: 55, attack: 10, wuXing: "木", description: "大壮，利贞" },
  
  // 四爻级
  { id: "yuelong", name: "跃龙", hexagramId: 34, hp: 40, attack: 8, wuXing: "木", description: "或跃在渊，进无咎也" },
  
  // 五爻级: 精英
  { id: "guai", name: "夬", hexagramId: 43, hp: 60, attack: 11, wuXing: "金", description: "夬，决也。刚决柔也" },
  
  // 六爻级: Boss
  { id: "weiji_boss", name: "未济·亢龙", hexagramId: 64, hp: 80, attack: 12, wuXing: "火", description: "亢龙有悔。火在水上，未济。" },
];

export function getEnemyForLevel(level: number, isElite: boolean): Enemy {
  let pool = ENEMY_PRESETS;
  if (level === 6) {
    pool = ENEMY_PRESETS.filter(e => e.id === "weiji_boss");
  } else if (isElite) {
    pool = ENEMY_PRESETS.filter(e => e.id === "tilong" || e.id === "dazhuang" || e.id === "guai");
  } else {
    pool = ENEMY_PRESETS.filter(e => 
      !["weiji_boss", "tilong", "dazhuang", "guai"].includes(e.id)
    );
  }
  
  const preset = pool[Math.floor(Math.random() * pool.length)];
  // 随等级微调数值
  const scale = 1 + (level - 1) * 0.15;
  return {
    id: preset.id + "_" + level,
    name: preset.name,
    hexagram: preset.hexagramId,
    hp: Math.floor(preset.hp * scale),
    maxHp: Math.floor(preset.hp * scale),
    attack: Math.floor(preset.attack * scale),
    wuXing: preset.wuXing,
    intent: { type: "attack", value: Math.floor(preset.attack * scale), description: `造成 ${Math.floor(preset.attack * scale)} 点伤害` },
    description: preset.description,
  };
}
