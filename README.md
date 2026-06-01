# 海外新机监控平台 (Overseas Phone Launch Monitor)

一个基于 **Next.js 14 + TypeScript + TailwindCSS + Recharts** 的实时监控平台，按月查看海外区域新机发售情况。

---

## ✨ 功能特性

- 📅 **时间范围**：2023-01 至当前月份，按月切换
- 🌍 **7 大海外区域**：西欧 / 东北欧 / 东南亚 / 南太 / 中东非 / 拉美 / 欧亚（俄罗斯）
- 📱 **6 大目标厂商**：荣耀、小米、OPPO、VIVO、Samsung、Transsion（覆盖 Redmi/POCO/Realme/OnePlus/iQOO/Tecno/Infinix 等子品牌）
- 📊 **实时统计**：区域分布柱状图、品牌占比饼图
- 🔍 **多维筛选**：月份 + 区域 + 品牌 + 关键词组合筛选
- 🎨 现代 UI，响应式设计

---

## 🔑 真实数据来源（ScraperAPI + GSMArena）

> **重要说明**：GSMArena 现已启用 Cloudflare Turnstile 防爬，纯 fetch 拿不到数据。本平台采用 **ScraperAPI 代理穿透 + GSMArena 真实数据** 方案，5 分钟即可跑起来。

### 申请 ScraperAPI Key（5 分钟，免费 5000 次/月）

| 步骤 | 操作 |
|---|---|
| 1 | 打开 [https://www.scraperapi.com/](https://www.scraperapi.com/) → **Sign Up** |
| 2 | 邮箱注册（无需信用卡） |
| 3 | 登录后 Dashboard 顶部显示 **API Key** |
| 4 | 复制后填到 `.env.local` 的 `SCRAPERAPI_KEY=` |

**配额规划**：
- 平台默认每个品牌抓 2 页（约 80 台新机/品牌）→ 单次刷新约 **12 次调用**
- Next.js 自动缓存 24 小时，每天只刷新一次 → **月用约 360 次**
- ScraperAPI 免费额度 5000 次/月 → **充裕余量给您调试和扩展**

### 备用数据源（可选）

| 服务 | 用途 | 费用 |
|---|---|---|
| **RapidAPI** GSMArena 镜像 | 备用 | 免费 100~500 次/月 |
| **Counterpoint Research** | 商业级出货量 | $20k+/年 |
| **IDC Mobile Phone Tracker** | 商业级季度报告 | $20k+/年 |
| **Canalys Smartphone Analysis** | 商业级区域分析 | $15k+/年 |

商业方案联系：
- Counterpoint：`info@counterpointresearch.com`
- IDC：[https://www.idc.com/about/contact](https://www.idc.com/about/contact)
- Canalys：[https://www.canalys.com/contact](https://www.canalys.com/contact)

---

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
```bash
cp .env.local.example .env.local
# 然后编辑 .env.local，填入您的 SCRAPERAPI_KEY
```

### 3. 启动开发服务器
```bash
npm run dev
```

打开浏览器：
- 主面板：[http://localhost:3000](http://localhost:3000)
- 健康检查：[http://localhost:3000/api/health](http://localhost:3000/api/health)
- 数据接口：[http://localhost:3000/api/phones](http://localhost:3000/api/phones)

### 4. 生产部署（Vercel）
```bash
npm run build
npm run start
```
推荐部署到 **Vercel**：自动注入环境变量，免运维。

---

## 📂 项目结构

```
phone-launch-monitor/
├── app/
│   ├── layout.tsx               # 根布局
│   ├── page.tsx                 # 主面板
│   ├── globals.css              # 全局样式
│   └── api/
│       ├── phones/route.ts      # 数据聚合接口
│       └── health/route.ts      # ScraperAPI 健康检查
├── components/                  # 5 个 React 组件
│   ├── FilterBar.tsx            # 筛选栏
│   ├── PhoneCard.tsx            # 机型卡片
│   ├── RegionStats.tsx          # 区域分布柱状图
│   ├── BrandStats.tsx           # 品牌占比饼图
│   └── Summary.tsx              # 顶部摘要卡片
├── lib/
│   ├── types.ts                 # TS 类型定义
│   ├── regions.ts               # 区域/品牌常量映射
│   ├── gsmarena.ts              # ⭐ ScraperAPI + GSMArena 抓取层
│   ├── rapidapi.ts              # 备用数据源
│   ├── aggregator.ts            # 筛选 & 统计逻辑
│   └── utils.ts                 # 工具函数
├── .env.local                   # 您的 Key（已配置）
├── .env.local.example           # 环境变量示例
└── package.json
```

---

## 🎯 区域定义

| 区域 Key | 中文标签 | 主要国家 (ISO-2) |
|---|---|---|
| `europe_west` | 西欧 | GB, FR, DE, IT, ES, PT, NL, BE, LU, IE, AT, CH |
| `europe_northeast` | 东北欧 | PL, CZ, SK, HU, RO, BG, SE, NO, FI, DK, EE, LV, LT |
| `apac_sea` | 东南亚 | ID, VN, TH, PH, MY, SG, MM, KH, LA, BN |
| `apac_south` | 南太 | AU, NZ, FJ, PG |
| `mea` | 中东非 | AE, SA, EG, IL, TR, ZA, NG, KE, MA 等 |
| `latam` | 拉美 | MX, BR, AR, CL, CO, PE, VE, UY, EC 等 |
| `eurasia` | 欧亚（俄罗斯） | RU, BY, KZ, UZ, KG, TJ, TM, AM, AZ, GE, MD, UA |

---

## 📊 GSMArena 品牌 ID 映射（已内置）

| 厂商 | 子品牌 | GSMArena ID |
|---|---|---|
| 荣耀 | Honor | 121 |
| 小米 | Xiaomi（含 Redmi/POCO） | 80 |
| OPPO | OPPO | 82 |
| OPPO 集团 | Realme | 118 |
| OPPO 集团 | OnePlus | 95 |
| VIVO | Vivo（含 iQOO） | 98 |
| Samsung | Samsung | 9 |
| Transsion | Tecno | 120 |
| Transsion | Infinix | 119 |
| Transsion | Itel | 132 |

---

## ⚠️ 数据准确度说明

| 数据维度 | 准确度 | 说明 |
|---|---|---|
| **机型 + 发售日期 + 规格** | ⭐⭐⭐⭐⭐ (>95%) | GSMArena 是全球权威库 |
| **品牌识别** | ⭐⭐⭐⭐⭐ | 自动识别 6 大厂商 + 子品牌 |
| **国家/区域上市信息** | ⭐⭐⭐ | 当前默认"全球性发售"，未来可通过详情页 4G/5G 频段精确化 |

**如需精确到"该机型在某国是否上市"**，建议补充：
1. 各品牌官网 Newsroom 爬虫（荣耀、小米、OPPO 各国官网）
2. Counterpoint / IDC / Canalys 季度区域出货量报告
3. 当地运营商上架数据（Vodafone、Telefónica、Reliance Jio 等）

---

## 🔧 故障排查

### 问题 1：页面提示"未配置 SCRAPERAPI_KEY"
**解决**：确认 `.env.local` 中 `SCRAPERAPI_KEY=xxx` 已正确填写，重启 `npm run dev`。

### 问题 2：访问 `/api/health` 返回 ok=false
**可能原因**：
- ScraperAPI Key 输错 → 检查 Dashboard
- 当月配额用完 → ScraperAPI Dashboard 看 Credits Used
- 网络代理问题 → 关闭本机 VPN/代理重试

### 问题 3：列表为空
**调试**：访问 [http://localhost:3000/api/phones?pages=1](http://localhost:3000/api/phones?pages=1) 看 `meta.rawTotal` 是否大于 0。

---

## 📝 License

MIT
