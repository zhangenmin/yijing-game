// ============================================================
// 阴阳能量系统
// ============================================================
import type { PlayerState } from "../types/index.js";

const BASE_YANG_PER_TURN = 3;
const BASE_YIN_PER_TURN = 3;
const MAX_ENERGY = 10;

export function createEnergySystem() {
  return {
    /** 回合开始: 恢复基础能量 + 遗器加成 */
    startTurn(player: PlayerState): void {
      let yangGain = BASE_YANG_PER_TURN;
      let yinGain = BASE_YIN_PER_TURN;

      // 遗器加成(从passive effect)
      for (const relic of player.relics) {
        if (relic.effect.type === "yangPerTurn") {
          yangGain += relic.effect.value;
        }
        if (relic.effect.type === "yinPerTurn") {
          yinGain += relic.effect.value;
        }
      }

      player.yangEnergy = Math.min(player.maxYangEnergy, player.yangEnergy + yangGain);
      player.yinEnergy = Math.min(player.maxYinEnergy, player.yinEnergy + yinGain);
    },

    /** 检查是否有足够能量打出某张牌 */
    canPlay(player: PlayerState, yangCost: number, yinCost: number): boolean {
      return player.yangEnergy >= yangCost && player.yinEnergy >= yinCost;
    },

    /** 消耗能量 */
    spend(player: PlayerState, yangCost: number, yinCost: number): void {
      player.yangEnergy = Math.max(0, player.yangEnergy - yangCost);
      player.yinEnergy = Math.max(0, player.yinEnergy - yinCost);
    },

    /** 获得额外能量 */
    gain(player: PlayerState, yang: number, yin: number): void {
      player.yangEnergy = Math.min(player.maxYangEnergy, player.yangEnergy + yang);
      player.yinEnergy = Math.min(player.maxYinEnergy, player.yinEnergy + yin);
    },

    /** 回合结束: 处理能量溢出 */
    endTurn(player: PlayerState): string[] {
      const warnings: string[] = [];
      if (player.yangEnergy >= MAX_ENERGY) {
        warnings.push("⚠ 阳能过剩！下回合抽牌-1");
      }
      if (player.yinEnergy >= MAX_ENERGY) {
        warnings.push("⚠ 阴能过剩！敌人获得先攻");
      }
      return warnings;
    },

    BASE_YANG_PER_TURN,
    BASE_YIN_PER_TURN,
    MAX_ENERGY,
  };
}
