// PvP 战斗引擎
import type { PvPBattleState, PlayerState, HexagramCard, WuXing } from "../types.ts";
import { createEnergySystem } from "./energy.ts";
import { createDeckSystem } from "./deck.ts";

const energy = createEnergySystem();
const deckSys = createDeckSystem();

const WUXING_KE: Record<string, Record<string, number>> = {
  金: { 金: 1.0, 木: 1.25, 水: 1.0, 火: 1.0, 土: 1.0 },
  木: { 金: 1.0, 木: 1.0, 水: 1.0, 火: 1.0, 土: 1.25 },
  水: { 金: 1.0, 木: 1.0, 水: 1.0, 火: 1.25, 土: 1.0 },
  火: { 金: 1.25, 木: 1.0, 水: 1.0, 火: 1.0, 土: 1.0 },
  土: { 金: 1.0, 木: 1.0, 水: 1.25, 火: 1.0, 土: 1.0 },
};
const WUXING_SHENG: Record<string, string> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };

export function createPvPEngine() {
  return {
    initBattle(p1: PlayerState, p2: PlayerState): PvPBattleState {
      for (const p of [p1, p2]) {
        p.drawPile = [...p.deck].sort(() => Math.random() - 0.5);
        p.hand = []; p.discardPile = [];
        p.shield = 0; p.selectedCards = [];
      }
      return {
        player1: p1, player2: p2, turn: 1, log: ["⚔ PvP 对战开始！"],
        phase: "p1_select",
        revealCards: { player1: [], player2: [] },
        p1Confirmed: false, p2Confirmed: false,
      };
    },

    /** 回合开始: 双方回能+抽牌 */
    startRound(state: PvPBattleState): void {
      for (const p of [state.player1, state.player2]) {
        energy.startTurn(p);
        deckSys.drawToMax(p);
        p.selectedCards = [];
      }
      state.p1Confirmed = false;
      state.p2Confirmed = false;
      state.revealCards = { player1: [], player2: [] };
      state.log.push(`\n--- 第 ${state.turn} 回合 ---`);
    },

    /** 玩家选择卡牌 */
    selectCard(player: PlayerState, handIndex: number): string | null {
      if (handIndex < 0 || handIndex >= player.hand.length) return "无效选择";
      const card = player.hand[handIndex];
      if (player.selectedCards.includes(handIndex)) {
        // 取消选择
        player.selectedCards = player.selectedCards.filter(i => i !== handIndex);
        return "已取消";
      }
      // 检查能量: 所有已选卡 + 新卡 的总消耗
      const totalYang = player.selectedCards.reduce((s, i) => s + player.hand[i].yangCost, 0) + card.yangCost;
      const totalYin = player.selectedCards.reduce((s, i) => s + player.hand[i].yinCost, 0) + card.yinCost;
      if (totalYang > player.yangEnergy || totalYin > player.yinEnergy) {
        return "能量不足！";
      }
      player.selectedCards.push(handIndex);
      return null; // OK
    },

    /** 确认选择 */
    confirmSelection(player: PlayerState): HexagramCard[] {
      const cards = player.selectedCards.map(i => player.hand[i]);
      // 消耗能量
      const totalYang = cards.reduce((s, c) => s + c.yangCost, 0);
      const totalYin = cards.reduce((s, c) => s + c.yinCost, 0);
      energy.spend(player, totalYang, totalYin);
      // 从手牌移除
      for (const idx of [...player.selectedCards].sort((a, b) => b - a)) {
        deckSys.playCard(player, idx);
      }
      return cards;
    },

    /** 揭晓并结算 */
    resolve(state: PvPBattleState): void {
      const c1 = state.revealCards.player1;
      const c2 = state.revealCards.player2;
      state.log.push("\n⚡ 揭晓！");

      // 逐张结算 (按出牌顺序交错)
      const maxLen = Math.max(c1.length, c2.length);
      for (let i = 0; i < maxLen; i++) {
        if (i < c1.length) resolveCard(state, state.player1, state.player2, c1[i], i === 0);
        if (i < c2.length) resolveCard(state, state.player2, state.player1, c2[i], i === 0);
      }

      // 检查胜负
      if (state.player1.hp <= 0) { state.player1.hp = 0; state.phase = "victory_p2"; state.log.push("\n🏆 玩家2 获胜！"); }
      else if (state.player2.hp <= 0) { state.player2.hp = 0; state.phase = "victory_p1"; state.log.push("\n🏆 玩家1 获胜！"); }
      else {
        // 下一回合
        state.turn++;
        state.phase = "p1_select";
        // 弃掉剩余手牌
        deckSys.discardHand(state.player1);
        deckSys.discardHand(state.player2);
      }
    },
  };
}

function resolveCard(state: PvPBattleState, attacker: PlayerState, defender: PlayerState, card: HexagramCard, isFirst: boolean) {
  const eff = card.activeEffect;
  let multiplier = 1.0;

  // 五行克制
  const keMult = WUXING_KE[card.wuXing]?.[defender.hand?.[0]?.wuXing ?? "土"] ?? 1.0;
  if (keMult > 1.0) multiplier *= keMult;

  state.log.push(`  ${attacker.name}: ${card.upperTrigram}${card.lowerTrigram} ${card.name} [${card.wuXing}]`);

  switch (eff.type) {
    case "damage": {
      let dmg = Math.floor(eff.value * multiplier + attacker.strength);
      if (defender.shield > 0) {
        const blocked = Math.min(defender.shield, dmg);
        defender.shield -= blocked;
        dmg -= blocked;
        if (blocked > 0) state.log.push(`    🛡 护盾抵挡 ${blocked}`);
      }
      defender.hp -= Math.max(0, dmg);
      state.log.push(`    💥 ${attacker.name} 造成 ${eff.value} 伤害 → ${defender.name} HP: ${Math.max(0, defender.hp)}`);
      break;
    }
    case "shield": {
      attacker.shield += eff.value;
      state.log.push(`    🛡 ${attacker.name} 获得 ${eff.value} 护盾`);
      break;
    }
    case "heal": {
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + eff.value);
      state.log.push(`    💚 ${attacker.name} 回复 ${eff.value} HP`);
      break;
    }
    case "energyGain": {
      energy.gain(attacker, eff.value, 0);
      state.log.push(`    ☀ ${attacker.name} 阳能+${eff.value}`);
      break;
    }
    case "drawCard": {
      deckSys.drawCards(attacker, eff.value);
      state.log.push(`    🃏 ${attacker.name} 抽 ${eff.value} 张牌`);
      break;
    }
    case "debuff": {
      let dmg = Math.floor(eff.value * multiplier);
      defender.hp -= dmg;
      defender.strength = Math.max(0, defender.strength - 2);
      state.log.push(`    💥 ${dmg} 伤害 + 削弱力量`);
      break;
    }
  }
}