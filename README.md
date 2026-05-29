# 易途 (Yì Tú — The Path of Change)

> 易经主题 Roguelike 卡牌构筑游戏 · 六十四卦为牌、五行为法、变卦为机

![version](https://img.shields.io/badge/version-0.2.0-blue)
![license](https://img.shields.io/badge/license-MIT-green)
![lang](https://img.shields.io/badge/lang-TypeScript-3178c6)

---

## 简介

玩家操控"阴阳师"踏上六爻之路，以六十四卦为卡牌，在随机生成的卦象地图中抉择前行。每一次出牌都是一次演易，每一局都是一段命运。

**双模式**：CLI 终端单人 PvE + Web 双人 PvP 对战。

## 快速开始

```bash
# CLI 终端版
npm install
npm run dev

# Web PvP 版
cd web
npm install
npm run dev
# 浏览器打开 http://localhost:3000/
```

## 核心机制

### 六十四卦卡牌

每张卦牌具有五行属性、阴阳消耗、主动/被动效果。消耗由爻象决定：

> 阳消耗 = floor(阳爻数 / 2)，阴消耗 = floor(阴爻数 / 2)

| 卦名 | 爻象 | 五行 | 消耗 | 稀有度 |
|------|------|------|------|--------|
| 乾卦 | ䷀ | 金 | 阳3 阴0 | 传说 |
| 坤卦 | ䷁ | 土 | 阳0 阴3 | 传说 |
| 泰卦 | ䷊ | 土 | 阳1 阴1 | 普通 |

### 阴阳能量

每回合自动回复 3 阳能 + 3 阴能（上限 10），打牌扣减对应能量。

### 五行生克

```
      火
     ↗   ↘
   木      土
   ↗       ↘
 水 ← 金 ←
```

- **相生**：连续相生五行 → 效果 ×1.3
- **相克**：克制敌人五行 → 伤害 ×1.25

### 卦象地图

六层地图对应六爻，每层随机生成战斗/精英/事件/商店/休息节点。

## 项目结构

```
src/           CLI 终端版
├── data/      六十四卦数据
├── engine/    战斗/牌组/能量/地图引擎
├── types/     类型定义
├── ui/        终端渲染
└── index.ts   主入口

web/           Web PvP 版
├── src/engine/  PvP 战斗引擎
├── src/ui/      Web UI 渲染
└── index.html   蛋仔派对风格界面
```

## 设计文档

详见 [yijing-game-design](https://github.com/zhangenmin/yijing-game-design)

## License

MIT
