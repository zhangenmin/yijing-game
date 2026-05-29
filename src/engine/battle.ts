// ============================================================
// 战斗引擎
// ============================================================
import type {
  BattleState, PlayerState, Enemy, HexagramCard,
  PlayerState as PS,
} from "../types/index.js";
import { createEnergySystem } from "./energy.js";
import { createDeckSystem } from "./deck.js";

const energy = createEnergySystem();
const deckSys = createDeckSystem();

/** 五行生克伤害倍率 */
const WUXING_MULTIPLIER: Record<string, Record<string, number>> = {
  金: { 金: 1.0, 木: 1.25, 水: 1.0, 火: 1.0, 土: 1.0 },  // 金克木
  木: { 金: 1.0, 木: 1.0, 水: 1.0, 火: 1.0, 土: 1.25 },   // 木克土
  水: { 金: 1.0, 木: 1.0, 水: 1.0, 火: 1.25, 土: 1.0 },   // 水克火
  火: { 金: 1.25, 木: 1.0, 水: 1.0, 火: 1.0, 土: 1.0 },   // 火克金
  土: { 金: 1.0, 木: 1.0, 水: 1.25, 火: 1.0, 土: 1.0 },   // 土克水
};

/** 五行相生加成 */
const WUXING_BOOST: Record<string, string> = {
  木: "火",  // 木生火
  火: "土",  // 火生土
  土: "金",  // 土生金
  金: "水",  // 金生水
  水: "木",  // 水生木
};

let lastPlayedWuXing: string | null = null; // 上回合打出的五行

export function createBattleEngine() {
  return {
    /** 初始化战斗 */
    initBattle(player: PlayerState, enemy: Enemy): BattleState {
      // 重置手牌和牌堆
      player.drawPile = [...player.deck];
      player.hand = [];
      player.discardPile = [];
      player.shield = 0;
      player.yangEnergy = 0;
      player.yinEnergy = 0;
      lastPlayedWuXing = null;

      // 洗牌
      player.drawPile = [...player.deck].sort(() => Math.random() - 0.5);

      return {
        player,
        enemy: { ...enemy },
        turn: 1,
        log: [`⚔ 战斗开始！ 面对: ${enemy.name}「${enemy.description}」`],
        phase: "player_turn",
      };
    },

    /** 玩家回合开始 */
    startPlayerTurn(state: BattleState): void {
      state.phase = "player_turn";
      energy.startTurn(state.player);
      deckSys.drawToMax(state.player);
      state.log.push(`\n--- 第 ${state.turn} 回合 ---`);
      state.log.push(`阳能: ${state.player.yangEnergy} | 阴能: ${state.player.yinEnergy} | HP: ${state.player.hp}/${state.player.maxHp} | 护盾: ${state.player.shield}`);
    },

    /** 玩家打出一张牌 */
    playCard(state: BattleState, handIndex: number): string {
      if (state.phase !== "player_turn") return "现在不是你的回合！";

      const player = state.player;
      const card = player.hand[handIndex];
      if (!card) return "无效的选择！";

      if (!energy.canPlay(player, card.yangCost, card.yinCost)) {
        return `能量不足！需要 ${card.yangCost}阳 ${card.yinCost}阴, 当前 ${player.yangEnergy}阳 ${player.yinEnergy}阴`;
      }

      // 消耗能量
      energy.spend(player, card.yangCost, card.yinCost);

      // 从手牌移除
      const played = deckSys.playCard(player, handIndex);
      if (!played) return "出牌失败！";

      const logLines: string[] = [];
      logLines.push(`\n▶ 打出: ${played.upperTrigram}  ${played.name} [${played.wuXing}]`);
      logLines.push(`        ${played.lowerTrigram}`);
      logLines.push(`  ${played.activeEffect.description}`);

      // 五行相生加成
      let multiplier = 1.0;
      if (lastPlayedWuXing && WUXING_BOOST[lastPlayedWuXing] === played.wuXing) {
        multiplier = 1.3;
        logLines.push(`  🔥 五行相生: ${lastPlayedWuXing}生${played.wuXing}, 效果+30%`);
      }

      // 五行克制
      const enemyWuXing = state.enemy.wuXing;
      const wuxingMult = WUXING_MULTIPLIER[played.wuXing]?.[enemyWuXing] ?? 1.0;
      if (wuxingMult > 1.0) {
        logLines.push(`  ⚡ 五行克敌: ${played.wuXing}克${enemyWuXing}, 伤害+25%`);
      }

      // 处理主动效果
      const eff = played.activeEffect;
      switch (eff.type) {
        case "damage": {
          const baseDamage = eff.value;
          const totalDamage = Math.floor(baseDamage * multiplier * wuxingMult + player.strength);
          const blocked = Math.min(player.shield, 0); // shield on player doesn't block
          // 先削护盾
          let remainingDmg = totalDamage;
          if (state.enemy.shield && state.enemy.shield > 0) {
            const blocked = Math.min(state.enemy.shield, remainingDmg);
            state.enemy.shield -= blocked;
            remainingDmg -= blocked;
            logLines.push(`  🛡 破盾 ${blocked}, 穿透 ${remainingDmg}`);
          }
          state.enemy.hp -= remainingDmg;
          logLines.push(`  💥 造成 ${totalDamage} 点伤害 → 敌人HP: ${Math.max(0, state.enemy.hp)}/${state.enemy.maxHp}`);
          break;
        }
        case "heal": {
          const healAmt = Math.floor(eff.value * multiplier);
          player.hp = Math.min(player.maxHp, player.hp + healAmt);
          logLines.push(`  💚 回复 ${healAmt} 点生命 → HP: ${player.hp}/${player.maxHp}`);
          break;
        }
        case "shield": {
          const shieldAmt = Math.floor(eff.value * multiplier);
          player.shield += shieldAmt;
          logLines.push(`  🛡 获得 ${shieldAmt} 点护盾 → 护盾: ${player.shield}`);
          break;
        }
        case "drawCard": {
          deckSys.drawCards(player, Math.floor(eff.value * multiplier));
          logLines.push(`  🃏 抽 ${Math.floor(eff.value * multiplier)} 张牌`);
          break;
        }
        case "energyGain": {
          energy.gain(player, eff.value, 0);
          logLines.push(`  ☀ 获得 ${eff.value} 点阳能`);
          break;
        }
        case "debuff": {
          // 简化: 对敌人造成伤害+减攻效果
          const dmg = Math.floor(eff.value * multiplier);
          state.enemy.hp -= dmg;
          // 减少敌人下回合攻击
          if (!(state.enemy as any).debuffAttack) (state.enemy as any).debuffAttack = 0;
          (state.enemy as any).debuffAttack += 3;
          logLines.push(`  💥 造成 ${dmg} 点伤害, 敌人下回合攻击-3`);
          break;
        }
      }

      lastPlayedWuXing = played.wuXing;

      // 检查敌人是否死亡
      if (state.enemy.hp <= 0) {
        state.enemy.hp = 0;
        state.phase = "victory";
        logLines.push(`\n🎉 胜利！击败了 ${state.enemy.name}！`);
      }

      state.log.push(...logLines);
      return logLines.join("\n");
    },

    /** 结束玩家回合 */
    endPlayerTurn(state: BattleState): string {
      if (state.phase !== "player_turn") return "";
      state.phase = "enemy_turn";

      // 弃掉手牌
      const handSize = state.player.hand.length;
      deckSys.discardHand(state.player);
      
      const logLines: string[] = [];
      logLines.push(`\n--- 弃掉 ${handSize} 张手牌 ---`);

      // 能量溢出警告
      const warnings = energy.endTurn(state.player);
      logLines.push(...warnings);

      // 敌人回合
      logLines.push(...this.enemyTurn(state));

      state.log.push(...logLines);
      return logLines.join("\n");
    },

    /** 敌人回合 */
    enemyTurn(state: BattleState): string[] {
      const logLines: string[] = [];
      const enemy = state.enemy;
      const player = state.player;

      // 处理debuff (攻击降低)
      const debuffAtk = (enemy as any).debuffAttack ?? 0;
      const atk = Math.max(1, enemy.attack - debuffAtk);
      if (debuffAtk > 0) {
        logLines.push(`  😈 敌人攻击被削弱 (${enemy.attack}→${atk})`);
        (enemy as any).debuffAttack = 0; // 仅持续一回合
      }

      logLines.push(`\n👹 敌人回合: ${enemy.name}`);

      // 简单的AI: 血量>50%时攻击, 否则可能防御
      if (enemy.hp > enemy.maxHp * 0.3 && Math.random() > 0.3) {
        // 攻击
        let dmg = atk;
        if (player.shield > 0) {
          const blocked = Math.min(player.shield, dmg);
          player.shield -= blocked;
          dmg -= blocked;
          logLines.push(`  🛡 护盾抵挡 ${blocked} 点`);
        }
        if (dmg > 0) {
          player.hp -= dmg;
        }
        logLines.push(`  💔 敌人造成 ${atk} 点伤害 → HP: ${player.hp}/${player.maxHp}`);
      } else {
        // 防御: 给自己加护盾
        const shieldAmt = Math.floor(atk * 0.6);
        if (!enemy.shield) enemy.shield = 0;
        enemy.shield += shieldAmt;
        logLines.push(`  🛡 敌人获得 ${shieldAmt} 点护盾`);
      }

      // 检查玩家是否死亡
      if (player.hp <= 0) {
        player.hp = 0;
        state.phase = "defeat";
        logLines.push(`\n💀 败北...`);
      } else {
        state.turn++;
        state.phase = "player_turn";
      }

      return logLines;
    },

    /** 获取当前可打出牌 */
    getPlayableCards(state: BattleState): { card: HexagramCard; index: number; playable: boolean }[] {
      return state.player.hand.map((card, index) => ({
        card,
        index,
        playable: energy.canPlay(state.player, card.yangCost, card.yinCost),
      }));
    },

    /** 创建敌人 */
    createEnemy(id: string, name: string, hexagramId: number, hp: number, attack: number, wuXing: import("../types/index.js").WuXing): Enemy {
      return {
        id,
        name,
        hexagram: hexagramId,
        hp,
        maxHp: hp,
        attack,
        wuXing,
        intent: { type: "attack", value: attack, description: `造成${attack}点伤害` },
        description: `HP:${hp} ATK:${attack}`,
        shield: 0,
      };
    },
  };
}
