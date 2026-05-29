// ============================================================
// 终端UI — 游戏界面渲染
// ============================================================
import type { BattleState, PlayerState, Enemy, HexagramCard, GameMap, MapNode } from "../types/index.js";
import { ALL_HEXAGRAMS } from "../data/hexagrams.js";

const DIVIDER = "═══════════════════════════════════════";

/** 清屏 */
export function clearScreen(): void {
  process.stdout.write("\x1b[2J\x1b[0f");
}

/** 显示标题 */
export function showTitle(): void {
  console.log(`
╔═══════════════════════════════════════╗
║                                       ║
║      ☰ ☱ ☲ ☳ 易 途 ☴ ☵ ☶ ☷        ║
║         Yì Tú — The Path             ║
║             of Change                 ║
║                                       ║
║    Roguelike 卡牌构筑 · 易经主题      ║
║                                       ║
╚═══════════════════════════════════════╝
`);
}

/** 显示战斗画面 */
export function renderBattle(state: BattleState): void {
  clearScreen();
  const p = state.player;
  const e = state.enemy;

  console.log(`
${DIVIDER}
  ⚔ 第 ${state.turn} 回合  |  阶段: ${state.phase === "player_turn" ? "你的回合" : state.phase === "enemy_turn" ? "敌人回合" : state.phase}
${DIVIDER}
`);
  
  // 敌人信息
  console.log(`  👹 ${e.name}  [${e.wuXing}]`);
  const eHpBar = renderHpBar(e.hp, e.maxHp);
  console.log(`     HP: ${eHpBar} ${e.hp}/${e.maxHp}`);
  if (e.shield && e.shield > 0) console.log(`     🛡 护盾: ${e.shield}`);
  console.log(`     ATK: ${e.attack}  |  ${e.description}`);
  
  console.log();
  
  // 玩家信息
  console.log(`  🧙 阴阳师`);
  const pHpBar = renderHpBar(p.hp, p.maxHp);
  console.log(`     HP: ${pHpBar} ${p.hp}/${p.maxHp}`);
  if (p.shield > 0) console.log(`     🛡 护盾: ${p.shield}`);
  console.log(`     ☀ 阳能: ${renderEnergyBar(p.yangEnergy, p.maxYangEnergy)} ${p.yangEnergy}/${p.maxYangEnergy}`);
  console.log(`     ☽ 阴能: ${renderEnergyBar(p.yinEnergy, p.maxYinEnergy)} ${p.yinEnergy}/${p.maxYinEnergy}`);
  console.log(`     💪 力量: ${p.strength}`);
  
  console.log(`\n${DIVIDER}`);
}

/** 渲染手牌 */
export function renderHand(state: BattleState): void {
  const playable = state.player.hand.map((card, i) => {
    const canPlay = state.player.yangEnergy >= card.yangCost && state.player.yinEnergy >= card.yinCost;
    return { card, index: i + 1, canPlay };
  });

  if (playable.length === 0) {
    console.log("  🃏 手牌: (无)");
    return;
  }

  console.log("  🃏 手牌:");
  for (const { card, index, canPlay } of playable) {
    const marker = canPlay ? "✓" : "✗";
    const costStr = `[阳${card.yangCost} 阴${card.yinCost}]`;
    const effectStr = card.activeEffect.description;
    const colorTag = `[${card.wuXing}]`;
    const symLines = card.symbol.split("\n");
    console.log(`    ${index}. ${marker} ${symLines[0]}  ${card.name} ${colorTag} ${costStr}`);
    console.log(`       ${symLines[1] ?? ""}   ${effectStr}`);
    if (card.passiveEffect.type !== "none") {
      console.log(`       被动: ${card.passiveEffect.description}`);
    }
  }
}

/** 渲染地图 */
export function renderMap(map: GameMap): void {
  clearScreen();
  console.log(`\n${DIVIDER}`);
  console.log("  🗺 卦象地图");
  console.log(`${DIVIDER}\n`);

  const byLevel = new Map<number, MapNode[]>();
  for (const node of map.nodes) {
    const arr = byLevel.get(node.level) ?? [];
    arr.push(node);
    byLevel.set(node.level, arr);
  }

  const levelNames = ["", "初爻", "二爻", "三爻", "四爻", "五爻", "上爻"];
  
  for (let lv = 1; lv <= 6; lv++) {
    const nodes = byLevel.get(lv) ?? [];
    const items = nodes.map(n => {
      const hex = ALL_HEXAGRAMS.find(h => h.id === n.hexagram);
      const marker = n.id === map.currentNodeId ? "●" : "○";
      const typeIcon = nodeTypeIcon(n.type);
      const upper = hex?.upperTrigram ?? "?";
      const lower = hex?.lowerTrigram ?? "?";
      const name = hex?.name ?? "?";
      return { marker, typeIcon, upper, lower, name };
    });
    // 上行：标记+图标+上卦+卦名
    const upperLine = items.map(it => `${it.marker}${it.typeIcon} ${it.upper}  ${it.name}`).join("  |  ");
    // 下行：下卦居中（对齐上卦位置，上卦前有3字符：标记1字符+图标1字符+空格）
    const lowerLine = items.map(it => `   ${it.lower}`).join("       ");
    console.log(`  ${levelNames[lv]}： ${upperLine}`);
    console.log(`        ${lowerLine}`);
  }

  // 可到达节点
  const current = map.nodes.find(n => n.id === map.currentNodeId);
  if (current) {
    const reachable = map.nodes.filter(n => current.connectedTo.includes(n.id));
    if (reachable.length > 0) {
      console.log(`\n  → 可选路径:`);
      for (const r of reachable) {
        const hex = ALL_HEXAGRAMS.find(h => h.id === r.hexagram);
        const levelName = levelNames[r.level];
        console.log(`    [${r.id}] ${nodeTypeIcon(r.type)} ${hex?.upperTrigram ?? "?"}  ${hex?.name ?? "?"} (${levelName}) - ${nodeTypeName(r.type)}\n                ${hex?.lowerTrigram ?? "?"}`);
      }
    }
  }
  console.log();
}

function nodeTypeIcon(type: MapNode["type"]): string {
  switch (type) {
    case "battle": return "⚔";
    case "elite": return "💀";
    case "event": return "❓";
    case "shop": return "💰";
    case "rest": return "🏕";
  }
}

function nodeTypeName(type: MapNode["type"]): string {
  switch (type) {
    case "battle": return "战斗";
    case "elite": return "精英";
    case "event": return "事件";
    case "shop": return "商店";
    case "rest": return "休息";
  }
}

/** 辅助渲染函数 */
function renderHpBar(current: number, max: number, width: number = 20): string {
  const ratio = Math.max(0, current / max);
  const filled = Math.round(ratio * width);
  const empty = width - filled;
  const color = ratio > 0.5 ? "█" : ratio > 0.25 ? "▓" : "░";
  return `[${color.repeat(filled)}${" ".repeat(empty)}]`;
}

function renderEnergyBar(current: number, max: number, width: number = 10): string {
  const ratio = Math.max(0, current / max);
  const filled = Math.round(ratio * width);
  return `[${"▌".repeat(filled)}${"·".repeat(width - filled)}]`;
}

/** 显示最近战斗日志 */
export function renderLog(log: string[], count: number = 8): void {
  const recent = log.slice(-count);
  console.log("  📜 战斗日志:");
  for (const line of recent) {
    console.log(`  ${line}`);
  }
  console.log(`\n${DIVIDER}`);
}

/** 暂停等待 */
export async function pause(msg: string = "按 Enter 继续..."): Promise<void> {
  console.log(`\n  ${msg}`);
  // 简化: 不等待
}

/** 显示游戏结束 */
export function showGameOver(state: BattleState): void {
  console.log(`
${DIVIDER}
  💀 游戏结束 💀
${DIVIDER}
  你败给了: ${state.enemy.name}
  坚持了 ${state.turn} 回合
  易之道，循环往复。再开一局吧！
${DIVIDER}
`);
}
