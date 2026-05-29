// ============================================================
// 易途 — 主游戏入口
// ============================================================
import * as readline from "node:readline";
import { ALL_HEXAGRAMS } from "./data/hexagrams.js";
import { createBattleEngine } from "./engine/battle.js";
import { createEnergySystem } from "./engine/energy.js";
import { createDeckSystem } from "./engine/deck.js";
import { generateMap, getEnemyForLevel, getReachableNodes, moveToNode } from "./engine/map.js";
import {
  clearScreen, showTitle, renderBattle, renderHand,
  renderLog, renderMap, showGameOver,
} from "./ui/terminal.js";
import type { PlayerState, BattleState, GameMap, HexagramCard } from "./types/index.js";

const energySys = createEnergySystem();
const deckSys = createDeckSystem();
const battleEng = createBattleEngine();

// ============================================================
// 起始牌组: 12张初始卡
// ============================================================
const STARTER_DECK_IDS = [
  1,   // 乾卦 ☰☰
  2,   // 坤卦 ☷☷
  3,   // 屯卦 ☵☳
  4,   // 蒙卦 ☶☵
  5,   // 需卦 ☵☰
  11,  // 泰卦 ☷☰
  24,  // 复卦 ☷☳
  27,  // 颐卦 ☶☳
  29,  // 坎卦 ☵☵
  30,  // 离卦 ☲☲
  51,  // 震卦 ☳☳
  52,  // 艮卦 ☶☶
];

// ============================================================
// RNG 种子
// ============================================================
function seedRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// ============================================================
// 游戏状态
// ============================================================
interface GameState {
  player: PlayerState;
  map: GameMap;
  currentBattle: BattleState | null;
  rng: () => number;
}

function createPlayer(): PlayerState {
  const deck = STARTER_DECK_IDS.map(id => {
    const hex = ALL_HEXAGRAMS.find(h => h.id === id)!;
    return { ...hex };
  });

  return {
    hp: 70,
    maxHp: 70,
    yangEnergy: 0,
    yinEnergy: 0,
    maxYangEnergy: 10,
    maxYinEnergy: 10,
    shield: 0,
    strength: 0,
    deck,
    hand: [],
    drawPile: [],
    discardPile: [],
    relics: [],
  };
}

// ============================================================
// 主循环
// ============================================================

async function main() {
  clearScreen();
  showTitle();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = (q: string): Promise<string> =>
    new Promise(resolve => rl.question(q, resolve));

  console.log("  欢迎来到易途！");
  console.log("  你是阴阳师，踏上六爻之路。");
  console.log("  每次出牌都是一次演易，每一局都是一段命运。\n");

  await ask("  按 Enter 开始...");

  const seed = Date.now();
  const rng = seedRandom(seed);

  const game: GameState = {
    player: createPlayer(),
    map: generateMap(),
    currentBattle: null,
    rng,
  };

  // ========== 地图阶段 ==========
  // 先处理起始节点
  const startNode = game.map.nodes.find(n => n.id === game.map.currentNodeId);
  if (startNode) {
    const result = await processNode(game, startNode, rl, ask);
    if (result === "dead") { rl.close(); return; }
    if (result === "victory_final") {
      console.log("\n🎉 恭喜通关！");
      rl.close();
      return;
    }
  }

  while (true) {
    const currentNode = game.map.nodes.find(n => n.id === game.map.currentNodeId);
    if (!currentNode) break;

    renderMap(game.map);
    const reachable = getReachableNodes(game.map);

    if (reachable.length === 0) {
      console.log("\n  旅途结束。");
      break;
    }

    console.log("  输入节点ID选择路径 (或 q 退出):");
    const choice = await ask("  > ");
    if (choice.toLowerCase() === "q") break;

    if (reachable.some(n => n.id === choice)) {
      moveToNode(game.map, choice);
      const newNode = game.map.nodes.find(n => n.id === choice)!;
      const result = await processNode(game, newNode, rl, ask);
      if (result === "dead") { rl.close(); return; }
      if (result === "victory_final") {
        console.log("\n🎉 恭喜通关！");
        rl.close();
        return;
      }
    } else {
      console.log("  无效的节点ID！");
    }
  }

  rl.close();
}

// ============================================================
// 节点处理
// ============================================================
async function processNode(
  game: GameState,
  node: { level: number; type: string },
  rl: readline.Interface,
  ask: (q: string) => Promise<string>,
): Promise<"continue" | "dead" | "victory_final"> {
  switch (node.type) {
    case "battle":
    case "elite": {
      const isElite = node.type === "elite";
      const enemyLevel = node.level;
      const enemy = getEnemyForLevel(enemyLevel, isElite);

      console.log(`\n  ⚔ 遭遇: ${enemy.name} (${isElite ? "精英" : "普通"})`);
      await ask("  按 Enter 进入战斗...");

      const result = await runBattle(game, enemy, rl, ask);
      if (result === "dead") return "dead";

      // 战斗奖励
      await battleReward(game, rl, ask);
      
      // 检查是否最终Boss
      if (enemyLevel === 6) return "victory_final";
      return "continue";
    }

    case "event": {
      console.log("\n  ❓ 遭遇事件...");
      await processEvent(game, rl, ask);
      return "continue";
    }

    case "rest": {
      const heal = Math.floor(game.player.maxHp * 0.3);
      game.player.hp = Math.min(game.player.maxHp, game.player.hp + heal);
      console.log(`\n  🏕 休息恢复 ${heal} 点生命 → HP: ${game.player.hp}/${game.player.maxHp}`);
      await ask("  按 Enter 继续...");
      return "continue";
    }

    case "shop": {
      console.log("\n  💰 商店 (暂未实现)");
      await ask("  按 Enter 继续...");
      return "continue";
    }

    default:
      return "continue";
  }
}

// ============================================================
// 战斗循环
// ============================================================
async function runBattle(
  game: GameState,
  enemy: import("./types/index.js").Enemy,
  rl: readline.Interface,
  ask: (q: string) => Promise<string>,
): Promise<"victory" | "dead"> {
  let battle = battleEng.initBattle(game.player, enemy);
  game.currentBattle = battle;

  while (battle.phase !== "victory" && battle.phase !== "defeat") {
    // 回合开始
    if (battle.phase === "player_turn") {
      battleEng.startPlayerTurn(battle);

      // 玩家回合: 出牌直到选择结束
      let playerDone = false;
      while (!playerDone && battle.phase === "player_turn") {
        renderBattle(battle);
        renderHand(battle);
        renderLog(battle.log, 5);

        console.log("\n  选择: [1-7] 出牌 | [E] 结束回合 | [Q] 放弃");
        const input = await ask("  > ");

        if (input.toLowerCase() === "e") {
          battleEng.endPlayerTurn(battle);
          playerDone = true;
        } else if (input.toLowerCase() === "q") {
          console.log("  你选择了放弃...");
          battle.phase = "defeat";
          showGameOver(battle);
          return "dead";
        } else {
          const idx = parseInt(input) - 1;
          if (isNaN(idx) || idx < 0 || idx >= battle.player.hand.length) {
            console.log("  无效选择！");
            continue;
          }
          const result = battleEng.playCard(battle, idx);
          if (result.startsWith("能量不足") || result.startsWith("现在不是")) {
            console.log(`  ${result}`);
          }
        }
      }
    }

    // 如果敌人还活着且还没到玩家回合, 继续
    if (battle.phase === "enemy_turn") {
      // 敌人回合在endPlayerTurn中已处理
      // 不需要额外操作
    }
  }

  if (battle.phase === "victory") {
    return "victory";
  }
  return "dead";
}

// ============================================================
// 战斗奖励
// ============================================================
async function battleReward(
  game: GameState,
  rl: readline.Interface,
  ask: (q: string) => Promise<string>,
): Promise<void> {
  // 随机提供3张奖励卡选1
  const pool = ALL_HEXAGRAMS.filter(h => 
    !game.player.deck.some(d => d.id === h.id) // 不重复已有
  );
  
  if (pool.length === 0) {
    console.log("  已收集所有卦象！");
    return;
  }

  const choices = pool.sort(() => Math.random() - 0.5).slice(0, 3);
  
  console.log("\n  📦 战斗奖励: 选择一张卦象加入牌组");
  for (let i = 0; i < choices.length; i++) {
    const c = choices[i];
    console.log(`    ${i + 1}. ${c.upperTrigram}  ${c.name} [${c.wuXing}] [${c.rarity}]`);
    console.log(`       ${c.lowerTrigram}   ${c.activeEffect.description}`);
    console.log(`       消耗: 阳${c.yangCost} 阴${c.yinCost}`);
  }
  console.log("    [S] 跳过");

  const input = await ask("  > ");
  const idx = parseInt(input) - 1;
  if (!isNaN(idx) && idx >= 0 && idx < choices.length) {
    deckSys.addToDeck(game.player, choices[idx].id);
    console.log(`  ✅ 获得: ${choices[idx].upperTrigram}  ${choices[idx].name}`);
    console.log(`          ${choices[idx].lowerTrigram}`);
  } else {
    console.log("  跳过了奖励。");
  }
}

// ============================================================
// 事件处理
// ============================================================
async function processEvent(
  game: GameState,
  rl: readline.Interface,
  ask: (q: string) => Promise<string>,
): Promise<void> {
  const events = [
    {
      title: "密云不雨",
      desc: "天空中乌云密布，迟迟不下雨。你感受到能量的积压。",
      choices: [
        { text: "耐心等待 (获得3阳能)", action: () => { energySys.gain(game.player, 3, 0); console.log("  阳能+3"); } },
        { text: "主动求变 (随机变卦一张)", action: () => { console.log("  变卦功能尚未实现"); } },
      ],
    },
    {
      title: "履霜坚冰",
      desc: "脚下踩到霜，知坚冰将至。预兆需要提前准备。",
      choices: [
        { text: "加强防御 (获得10护盾)", action: () => { game.player.shield += 10; console.log("  护盾+10"); } },
        { text: "积蓄力量 (回复15HP)", action: () => { game.player.hp = Math.min(game.player.maxHp, game.player.hp + 15); console.log("  HP+15"); } },
      ],
    },
    {
      title: "同人于野",
      desc: "在旷野中遇见一位隐居的智者。",
      choices: [
        { text: "请教智慧 (移除一张牌)", action: () => { console.log("  移除牌功能尚未实现"); } },
        { text: "结伴同行 (获得5力量)", action: () => { game.player.strength += 5; console.log("  力量+5"); } },
      ],
    },
  ];

  const event = events[Math.floor(Math.random() * events.length)];
  
  console.log(`\n  ┌─ 事件: ${event.title} ─┐`);
  console.log(`  │ ${event.desc}`);
  console.log(`  └────────────────────┘`);
  for (let i = 0; i < event.choices.length; i++) {
    console.log(`    ${i + 1}. ${event.choices[i].text}`);
  }

  const input = await ask("  > ");
  const idx = parseInt(input) - 1;
  if (!isNaN(idx) && idx >= 0 && idx < event.choices.length) {
    event.choices[idx].action();
  }
}

// ============================================================
// 启动
// ============================================================
main().catch(console.error);
