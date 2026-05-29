// ============================================================
// 六十四卦完整数据
// ============================================================
import type { HexagramCard, ActiveEffect, PassiveEffect, WuXing, SixYao } from "../types/index.js";

// --- 八卦符号 ---
const QIAN = "☰", DUI = "☱", LI = "☲", ZHEN = "☳";
const XUN = "☴", KAN = "☵", GEN = "☶", KUN = "☷";

// --- 八卦五行映射 ---
const trigramWuXing: Record<string, WuXing> = {
  [QIAN]: "金", [DUI]: "金",
  [LI]: "火",
  [ZHEN]: "木", [XUN]: "木",
  [KAN]: "水",
  [GEN]: "土", [KUN]: "土",
};

function yao(s: string): SixYao {
  return [...s].map(c => c === "1" ? "阳" : "阴") as SixYao;
}

function symbol(upper: string, lower: string): string {
  return upper + "\n" + lower;
}

function rarityFromRatio(yang: number, yin: number): "传说" | "稀有" | "精良" | "普通" {
  if (yang === 6 || yin === 6) return "传说";
  if (yang === 5 || yin === 5) return "稀有";
  if (yang === 4 || yin === 4) return "精良";
  return "普通";
}

// yaos: 从上爻到初爻 (上五 五四 四三 三二 二初)
// 六位字符串: 上爻第一位, 初爻第六位, 1=阳 0=阴

interface HexData {
  id: number; name: string; upper: string; lower: string;
  yaoStr: string; wuXing?: WuXing;
}

const raw: HexData[] = [
  { id: 1,  name: "乾", upper: QIAN, lower: QIAN, yaoStr: "111111" },
  { id: 2,  name: "坤", upper: KUN, lower: KUN, yaoStr: "000000" },
  { id: 3,  name: "屯", upper: KAN, lower: ZHEN, yaoStr: "010001" },
  { id: 4,  name: "蒙", upper: GEN, lower: KAN, yaoStr: "100010" },
  { id: 5,  name: "需", upper: KAN, lower: QIAN, yaoStr: "010111" },
  { id: 6,  name: "讼", upper: QIAN, lower: KAN, yaoStr: "111010" },
  { id: 7,  name: "师", upper: KUN, lower: KAN, yaoStr: "000010" },
  { id: 8,  name: "比", upper: KAN, lower: KUN, yaoStr: "010000" },
  { id: 9,  name: "小畜", upper: XUN, lower: QIAN, yaoStr: "110111" },
  { id: 10, name: "履", upper: QIAN, lower: DUI, yaoStr: "111011" },
  { id: 11, name: "泰", upper: KUN, lower: QIAN, yaoStr: "000111" },
  { id: 12, name: "否", upper: QIAN, lower: KUN, yaoStr: "111000" },
  { id: 13, name: "同人", upper: QIAN, lower: LI, yaoStr: "111101" },
  { id: 14, name: "大有", upper: LI, lower: QIAN, yaoStr: "101111" },
  { id: 15, name: "谦", upper: KUN, lower: GEN, yaoStr: "000100" },
  { id: 16, name: "豫", upper: ZHEN, lower: KUN, yaoStr: "001000" },
  { id: 17, name: "随", upper: DUI, lower: ZHEN, yaoStr: "011001" },
  { id: 18, name: "蛊", upper: GEN, lower: XUN, yaoStr: "100110" },
  { id: 19, name: "临", upper: KUN, lower: DUI, yaoStr: "000011" },
  { id: 20, name: "观", upper: XUN, lower: KUN, yaoStr: "110000" },
  { id: 21, name: "噬嗑", upper: LI, lower: ZHEN, yaoStr: "101001" },
  { id: 22, name: "贲", upper: GEN, lower: LI, yaoStr: "100101" },
  { id: 23, name: "剥", upper: GEN, lower: KUN, yaoStr: "100000" },
  { id: 24, name: "复", upper: KUN, lower: ZHEN, yaoStr: "000001" },
  { id: 25, name: "无妄", upper: QIAN, lower: ZHEN, yaoStr: "111001" },
  { id: 26, name: "大畜", upper: GEN, lower: QIAN, yaoStr: "100111" },
  { id: 27, name: "颐", upper: GEN, lower: ZHEN, yaoStr: "100001" },
  { id: 28, name: "大过", upper: DUI, lower: XUN, yaoStr: "011110" },
  { id: 29, name: "坎", upper: KAN, lower: KAN, yaoStr: "010010" },
  { id: 30, name: "离", upper: LI, lower: LI, yaoStr: "101101" },
  { id: 31, name: "咸", upper: DUI, lower: GEN, yaoStr: "011100" },
  { id: 32, name: "恒", upper: ZHEN, lower: XUN, yaoStr: "001110" },
  { id: 33, name: "遁", upper: QIAN, lower: GEN, yaoStr: "111100" },
  { id: 34, name: "大壮", upper: ZHEN, lower: QIAN, yaoStr: "001111" },
  { id: 35, name: "晋", upper: LI, lower: KUN, yaoStr: "101000" },
  { id: 36, name: "明夷", upper: KUN, lower: LI, yaoStr: "000101" },
  { id: 37, name: "家人", upper: XUN, lower: LI, yaoStr: "110101" },
  { id: 38, name: "睽", upper: LI, lower: DUI, yaoStr: "101011" },
  { id: 39, name: "蹇", upper: KAN, lower: GEN, yaoStr: "010100" },
  { id: 40, name: "解", upper: ZHEN, lower: KAN, yaoStr: "001010" },
  { id: 41, name: "损", upper: GEN, lower: DUI, yaoStr: "100011" },
  { id: 42, name: "益", upper: XUN, lower: ZHEN, yaoStr: "110001" },
  { id: 43, name: "夬", upper: DUI, lower: QIAN, yaoStr: "011111" },
  { id: 44, name: "姤", upper: QIAN, lower: XUN, yaoStr: "111110" },
  { id: 45, name: "萃", upper: DUI, lower: KUN, yaoStr: "011000" },
  { id: 46, name: "升", upper: KUN, lower: XUN, yaoStr: "000110" },
  { id: 47, name: "困", upper: DUI, lower: KAN, yaoStr: "011010" },
  { id: 48, name: "井", upper: KAN, lower: XUN, yaoStr: "010110" },
  { id: 49, name: "革", upper: DUI, lower: LI, yaoStr: "011101" },
  { id: 50, name: "鼎", upper: LI, lower: XUN, yaoStr: "101110" },
  { id: 51, name: "震", upper: ZHEN, lower: ZHEN, yaoStr: "001001" },
  { id: 52, name: "艮", upper: GEN, lower: GEN, yaoStr: "100100" },
  { id: 53, name: "渐", upper: XUN, lower: GEN, yaoStr: "110100" },
  { id: 54, name: "归妹", upper: ZHEN, lower: DUI, yaoStr: "001011" },
  { id: 55, name: "丰", upper: ZHEN, lower: LI, yaoStr: "001101" },
  { id: 56, name: "旅", upper: LI, lower: GEN, yaoStr: "101100" },
  { id: 57, name: "巽", upper: XUN, lower: XUN, yaoStr: "110110" },
  { id: 58, name: "兑", upper: DUI, lower: DUI, yaoStr: "011011" },
  { id: 59, name: "涣", upper: XUN, lower: KAN, yaoStr: "110010" },
  { id: 60, name: "节", upper: KAN, lower: DUI, yaoStr: "010011" },
  { id: 61, name: "中孚", upper: XUN, lower: DUI, yaoStr: "110011" },
  { id: 62, name: "小过", upper: ZHEN, lower: GEN, yaoStr: "001100" },
  { id: 63, name: "既济", upper: KAN, lower: LI, yaoStr: "010101" },
  { id: 64, name: "未济", upper: LI, lower: KAN, yaoStr: "101010" },
];

// --- 主动效果预设 ---
interface EffectPreset {
  type: ActiveEffect["type"]; value: number; description: string;
}

const effects: Record<string, EffectPreset> = {
  乾: { type: "damage", value: 12, description: "天行健 — 造成 {v} 点阳伤" },
  坤: { type: "shield", value: 10, description: "地势坤 — 获得 {v} 点护盾" },
  屯: { type: "damage", value: 4, description: "刚柔始交 — 造成 {v} 点伤害，下回合获得2临时能量" },
  蒙: { type: "drawCard", value: 2, description: "童蒙求我 — 抽 {v} 张牌" },
  需: { type: "shield", value: 5, description: "需于郊 — 获得 {v} 点护盾，下回合阳能+1" },
  讼: { type: "damage", value: 8, description: "天水违行 — 造成 {v} 点伤害" },
  师: { type: "damage", value: 5, description: "师出以律 — 造成 {v} 点伤害，若阴能≥3则+3额外伤害" },
  比: { type: "shield", value: 6, description: "亲比万国 — 获得 {v} 点护盾，抽1张牌" },
  小畜: { type: "energyGain", value: 3, description: "密云不雨 — 获得 {v} 点阳能" },
  履: { type: "damage", value: 7, description: "履虎尾 — 造成 {v} 点伤害，若本回合已出过牌则+4" },
  泰: { type: "damage", value: 6, description: "天地交泰 — 造成 {v} 点伤害，阴阳皆+1" },
  否: { type: "debuff", value: 4, description: "天地不交 — 造成 {v} 点伤害，敌人下回合攻击-3" },
  同人: { type: "damage", value: 9, description: "同人于野 — 造成 {v} 点伤害" },
  大有: { type: "energyGain", value: 4, description: "其德刚健 — 获得 {v} 点阳能" },
  谦: { type: "shield", value: 8, description: "谦谦君子 — 获得 {v} 点护盾" },
  豫: { type: "damage", value: 5, description: "雷出地奋 — 造成 {v} 点伤害，抽1张牌" },
  随: { type: "drawCard", value: 2, description: "天下随时 — 抽 {v} 张牌" },
  蛊: { type: "debuff", value: 3, description: "干父之蛊 — 造成 {v} 点毒伤(每回合-2HP, 持续2回合)" },
  临: { type: "shield", value: 5, description: "泽上有地 — 获得 {v} 点护盾" },
  观: { type: "drawCard", value: 2, description: "观国之光 — 抽 {v} 张牌" },
  噬嗑: { type: "damage", value: 10, description: "雷电噬嗑 — 造成 {v} 点伤害" },
  贲: { type: "shield", value: 6, description: "山下有火 — 获得 {v} 点护盾" },
  剥: { type: "damage", value: 6, description: "剥床以足 — 造成 {v} 点伤害，剝除敌人2点护盾" },
  复: { type: "heal", value: 6, description: "七日来复 — 回复 {v} 点生命" },
  无妄: { type: "damage", value: 8, description: "天命不佑 — 造成 {v} 点真实伤害(无视护盾)" },
  大畜: { type: "shield", value: 8, description: "日新其德 — 获得 {v} 点护盾" },
  颐: { type: "heal", value: 4, description: "自求口实 — 回复 {v} 点生命，抽1张牌" },
  大过: { type: "damage", value: 14, description: "栋桡 — 造成 {v} 点伤害，自身损失2HP" },
  坎: { type: "damage", value: 6, description: "习坎 — 造成 {v} 点伤害，下回合额外抽1张牌" },
  离: { type: "damage", value: 5, description: "明两作 — 造成 {v} 点火焰伤害，施加灼烧(每回合-2HP)" },
  咸: { type: "shield", value: 5, description: "山上有泽 — 获得 {v} 点护盾" },
  恒: { type: "damage", value: 7, description: "雷风相与 — 造成 {v} 点伤害" },
  遁: { type: "shield", value: 7, description: "天下有山 — 获得 {v} 点护盾" },
  大壮: { type: "damage", value: 11, description: "雷在天上 — 造成 {v} 点伤害" },
  晋: { type: "damage", value: 6, description: "明出地上 — 造成 {v} 点伤害，下回合阴能+2" },
  明夷: { type: "shield", value: 7, description: "明入地中 — 获得 {v} 点护盾，下回合额外抽1张牌" },
  家人: { type: "heal", value: 4, description: "风自火出 — 回复 {v} 点生命" },
  睽: { type: "damage", value: 8, description: "上火下泽 — 造成 {v} 点伤害" },
  蹇: { type: "shield", value: 8, description: "山上有水 — 获得 {v} 点护盾" },
  解: { type: "damage", value: 7, description: "雷雨作 — 造成 {v} 点伤害，清除自身debuff" },
  损: { type: "damage", value: 9, description: "损下益上 — 造成 {v} 点伤害，弃1张牌抽2张" },
  益: { type: "heal", value: 5, description: "天施地生 — 回复 {v} 点生命，阴阳各+1" },
  夬: { type: "damage", value: 13, description: "泽上于天 — 造成 {v} 点伤害" },
  姤: { type: "debuff", value: 5, description: "天下有风 — 造成 {v} 点伤害，施加虚弱(攻击-3, 持续1回合)" },
  萃: { type: "shield", value: 6, description: "泽上于地 — 获得 {v} 点护盾" },
  升: { type: "energyGain", value: 3, description: "地中生木 — 获得 {v} 点阴能" },
  困: { type: "debuff", value: 4, description: "泽无水 — 造成 {v} 点伤害，敌人下回合无法攻击" },
  井: { type: "heal", value: 3, description: "木上有水 — 回复 {v} 点生命，抽1张牌" },
  革: { type: "damage", value: 9, description: "泽中有火 — 造成 {v} 点伤害，若敌人有灼烧则+5" },
  鼎: { type: "damage", value: 7, description: "木上有火 — 造成 {v} 点伤害，获得3点阳能" },
  震: { type: "damage", value: 10, description: "洊雷 — 造成 {v} 点伤害" },
  艮: { type: "shield", value: 9, description: "兼山 — 获得 {v} 点护盾" },
  渐: { type: "damage", value: 6, description: "山上有木 — 造成 {v} 点伤害，下回合抽牌+1" },
  归妹: { type: "damage", value: 7, description: "泽上有雷 — 造成 {v} 点伤害" },
  丰: { type: "damage", value: 12, description: "雷电皆至 — 造成 {v} 点火焰伤害" },
  旅: { type: "drawCard", value: 3, description: "山上有火 — 抽 {v} 张牌" },
  巽: { type: "drawCard", value: 2, description: "随风 — 抽 {v} 张牌，下回合阴能+2" },
  兑: { type: "energyGain", value: 3, description: "丽泽 — 获得 {v} 点阳能和阴能" },
  涣: { type: "damage", value: 6, description: "风行水上 — 造成 {v} 点伤害，抽1张牌" },
  节: { type: "shield", value: 6, description: "泽上有水 — 获得 {v} 点护盾" },
  中孚: { type: "heal", value: 5, description: "泽上有风 — 回复 {v} 点生命" },
  小过: { type: "damage", value: 8, description: "山上有雷 — 造成 {v} 点伤害" },
  既济: { type: "damage", value: 7, description: "水在火上 — 造成 {v} 点伤害，阴阳各+1" },
  未济: { type: "damage", value: 8, description: "火在水上 — 造成 {v} 点伤害，抽1张牌" },
};

// --- 被动效果预设 ---
const passives: Record<string, PassiveEffect> = {
  乾: { type: "yangPerTurn", value: 1, description: "每回合额外+1阳能" },
  坤: { type: "shieldBoost", value: 2, description: "获得的护盾+2" },
  屯: { type: "none", value: 0, description: "无" },
  蒙: { type: "none", value: 0, description: "无" },
  需: { type: "yinPerTurn", value: 1, description: "每回合额外+1阴能" },
  讼: { type: "none", value: 0, description: "无" },
  师: { type: "none", value: 0, description: "无" },
  比: { type: "shieldBoost", value: 1, description: "获得的护盾+1" },
  小畜: { type: "none", value: 0, description: "无" },
  履: { type: "damageBoost", value: 2, description: "连击时额外+2伤害" },
  泰: { type: "yangPerTurn", value: 1, description: "每回合额外+1阳能" },
  否: { type: "none", value: 0, description: "无" },
  同人: { type: "none", value: 0, description: "无" },
  大有: { type: "yangPerTurn", value: 1, description: "每回合额外+1阳能" },
  谦: { type: "none", value: 0, description: "无" },
  豫: { type: "none", value: 0, description: "无" },
  随: { type: "none", value: 0, description: "无" },
  蛊: { type: "none", value: 0, description: "无" },
  临: { type: "shieldBoost", value: 1, description: "获得的护盾+1" },
  观: { type: "none", value: 0, description: "无" },
  噬嗑: { type: "none", value: 0, description: "无" },
  贲: { type: "none", value: 0, description: "无" },
  剥: { type: "none", value: 0, description: "无" },
  复: { type: "yinPerTurn", value: 1, description: "每回合额外+1阴能" },
  无妄: { type: "none", value: 0, description: "无" },
  大畜: { type: "none", value: 0, description: "无" },
  颐: { type: "yinPerTurn", value: 1, description: "每回合额外+1阴能" },
  大过: { type: "none", value: 0, description: "无" },
  坎: { type: "none", value: 0, description: "无" },
  离: { type: "none", value: 0, description: "无" },
  咸: { type: "none", value: 0, description: "无" },
  恒: { type: "none", value: 0, description: "无" },
  遁: { type: "none", value: 0, description: "无" },
  大壮: { type: "damageBoost", value: 2, description: "攻击+2" },
  晋: { type: "none", value: 0, description: "无" },
  明夷: { type: "none", value: 0, description: "无" },
  家人: { type: "none", value: 0, description: "无" },
  睽: { type: "none", value: 0, description: "无" },
  蹇: { type: "none", value: 0, description: "无" },
  解: { type: "none", value: 0, description: "无" },
  损: { type: "none", value: 0, description: "无" },
  益: { type: "yinPerTurn", value: 1, description: "每回合额外+1阴能" },
  夬: { type: "damageBoost", value: 2, description: "攻击+2" },
  姤: { type: "none", value: 0, description: "无" },
  萃: { type: "none", value: 0, description: "无" },
  升: { type: "yinPerTurn", value: 1, description: "每回合额外+1阴能" },
  困: { type: "none", value: 0, description: "无" },
  井: { type: "none", value: 0, description: "无" },
  革: { type: "none", value: 0, description: "无" },
  鼎: { type: "yangPerTurn", value: 1, description: "每回合额外+1阳能" },
  震: { type: "none", value: 0, description: "无" },
  艮: { type: "shieldBoost", value: 2, description: "获得的护盾+2" },
  渐: { type: "none", value: 0, description: "无" },
  归妹: { type: "none", value: 0, description: "无" },
  丰: { type: "none", value: 0, description: "无" },
  旅: { type: "none", value: 0, description: "无" },
  巽: { type: "yinPerTurn", value: 1, description: "每回合额外+1阴能" },
  兑: { type: "yangPerTurn", value: 1, description: "每回合额外+1阳能" },
  涣: { type: "none", value: 0, description: "无" },
  节: { type: "none", value: 0, description: "无" },
  中孚: { type: "none", value: 0, description: "无" },
  小过: { type: "none", value: 0, description: "无" },
  既济: { type: "yangPerTurn", value: 1, description: "每回合额外+1阳能" },
  未济: { type: "none", value: 0, description: "无" },
};

// --- 变卦映射 ---
const transforms: Record<string, number | null> = {
  乾: 44,  // 乾初九变 → 姤
  坤: 24,  // 坤初六变 → 复
  复: 19,  // 复初九变 → 临
  临: 11,  // 临九二变 → 泰
  泰: 34,  // 泰九三变 → 大壮
  大壮: 43, // 大壮九四变 → 夬
  夬: 5,   // 夬九五变 → 需
  需: 5,   // 需 -> 需(不变)
};

function getTransform(name: string): number | null {
  return transforms[name] ?? null;
}

function getTransformYaoIndex(name: string): number {
  // 简化: 有变卦潜力的从初爻开始 (index 5, 因为六爻从初爻开始)
  return transforms[name] ? 0 : -1;
}

// --- 卦名中文描述 ---
const descriptions: Record<string, string> = {
  乾: "元亨利贞。天行健，君子以自强不息。",
  坤: "元亨。利牝马之贞。地势坤，君子以厚德载物。",
  屯: "元亨利贞。勿用有攸往。云雷屯，君子以经纶。",
  蒙: "亨。匪我求童蒙，童蒙求我。山下出泉，君子以果行育德。",
  需: "有孚，光亨，贞吉。云上于天，君子以饮食宴乐。",
  讼: "有孚窒惕，中吉。天与水违行，君子以作事谋始。",
  师: "贞，丈人吉，无咎。地中有水，君子以容民畜众。",
  比: "吉。原筮，元永贞，无咎。地上有水，君子以建万国亲诸侯。",
  小畜: "亨。密云不雨，自我西郊。",
  履: "履虎尾，不咥人，亨。",
  泰: "小往大来，吉亨。天地交而万物通也。",
  否: "否之匪人，不利君子贞。天地不交而万物不通也。",
  同人: "同人于野，亨。利涉大川。",
  大有: "元亨。其德刚健而文明。",
  谦: "亨，君子有终。地中有山，君子以裒多益寡。",
  豫: "利建侯行师。雷出地奋。",
  随: "元亨利贞，无咎。泽中有雷，君子以向晦入宴息。",
  蛊: "元亨，利涉大川。山下有风，君子以振民育德。",
  临: "元亨利贞。泽上有地，君子以教思无穷。",
  观: "盥而不荐，有孚颙若。",
  噬嗑: "亨。利用狱。雷电噬嗑。",
  贲: "亨。小利有攸往。山下有火，君子以明庶政。",
  剥: "不利有攸往。山附于地。",
  复: "亨。出入无疾，朋来无咎。七日来复。",
  无妄: "元亨利贞。其匪正有眚。天下雷行，物与无妄。",
  大畜: "利贞。不家食吉。天在山中，君子以多识前言往行。",
  颐: "贞吉。观颐，自求口实。",
  大过: "栋桡。利有攸往，亨。",
  坎: "习坎，有孚，维心亨。水洊至，君子以常德行。",
  离: "利贞，亨。畜牝牛吉。明两作，大人以继明照于四方。",
  咸: "亨，利贞。取女吉。山上有泽，君子以虚受人。",
  恒: "亨，无咎，利贞。雷风相与，君子以立不易方。",
  遁: "亨，小利贞。天下有山，君子以远小人。",
  大壮: "利贞。雷在天上，君子以非礼弗履。",
  晋: "康侯用锡马蕃庶。明出地上，君子以自昭明德。",
  明夷: "利艰贞。明入地中，君子以莅众用晦而明。",
  家人: "利女贞。风自火出，君子以言有物而行有恒。",
  睽: "小事吉。上火下泽，君子以同而异。",
  蹇: "利西南，不利东北。山上有水，君子以反身修德。",
  解: "利西南。雷雨作，君子以赦过宥罪。",
  损: "有孚，元吉。山下有泽，君子以惩忿窒欲。",
  益: "利有攸往，利涉大川。风雷益，君子以见善则迁。",
  夬: "扬于王庭。孚号有厉。泽上于天，君子以施禄及下。",
  姤: "女壮，勿用取女。天下有风，君子以施命诰四方。",
  萃: "亨。王假有庙。泽上于地，君子以除戎器。",
  升: "元亨。用见大人。地中生木，君子以顺德积小。",
  困: "亨，贞，大人吉。泽无水，君子以致命遂志。",
  井: "改邑不改井。木上有水，君子以劳民劝相。",
  革: "巳日乃孚，元亨利贞。泽中有火，君子以治历明时。",
  鼎: "元吉，亨。木上有火，君子以正位凝命。",
  震: "亨。震来虩虩。洊雷，君子以恐惧修省。",
  艮: "艮其背，不获其身。兼山，君子以思不出其位。",
  渐: "女归吉，利贞。山上有木，君子以居贤德善俗。",
  归妹: "征凶，无攸利。泽上有雷，君子以永终知敝。",
  丰: "亨。王假之。雷电皆至，君子以折狱致刑。",
  旅: "小亨。旅贞吉。山上有火，君子以明慎用刑。",
  巽: "小亨。利有攸往。随风，君子以申命行事。",
  兑: "亨，利贞。丽泽，君子以朋友讲习。",
  涣: "亨。王假有庙。风行水上，君子以享帝立庙。",
  节: "亨。苦节不可贞。泽上有水，君子以制数度。",
  中孚: "豚鱼吉。泽上有风，君子以议狱缓死。",
  小过: "亨，利贞。山上有雷，君子以行过乎恭。",
  既济: "亨小，利贞。水在火上，君子以思患而预防之。",
  未济: "亨。小狐汔济。火在水上，君子以慎辨物居方。",
};

// --- 构建函数 ---
export function buildHexagrams(): HexagramCard[] {
  return raw.map(h => {
    const sy = yao(h.yaoStr);
    const yangCount = sy.filter(y => y === "阳").length;
    const yinCount = 6 - yangCount;
    const wuXing = h.wuXing ?? trigramWuXing[h.upper];
    const rarity = rarityFromRatio(yangCount, yinCount);
    const eff = effects[h.name];
    const pas = passives[h.name];
    
    const activeEffect: ActiveEffect = {
      type: eff?.type ?? "damage",
      value: eff?.value ?? 5,
      element: wuXing,
      description: (eff?.description ?? "造成 {v} 点伤害").replace("{v}", String(eff?.value ?? 5)),
    };
    
    return {
      id: h.id,
      name: h.name + "卦",
      nameCN: h.name,
      upperTrigram: h.upper,
      lowerTrigram: h.lower,
      symbol: symbol(h.upper, h.lower),
      wuXing,
      sixYao: sy,
      rarity,
      yangCost: Math.max(0, Math.floor(yangCount / 2)),
      yinCost: Math.max(0, Math.floor(yinCount / 2)),
      activeEffect,
      passiveEffect: pas ?? { type: "none", value: 0, description: "无" },
      transformTo: getTransform(h.name),
      transformYaoIndex: getTransformYaoIndex(h.name),
      description: descriptions[h.name] ?? "",
    };
  });
}

export function getHexagramById(id: number): HexagramCard | undefined {
  return ALL_HEXAGRAMS.find(h => h.id === id);
}

// 全部六十四卦
export const ALL_HEXAGRAMS: HexagramCard[] = buildHexagrams();

// 按五行分类
export function getHexagramsByWuXing(wx: WuXing): HexagramCard[] {
  return ALL_HEXAGRAMS.filter(h => h.wuXing === wx);
}
