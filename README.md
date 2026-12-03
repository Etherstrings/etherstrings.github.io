# etherstrings.github.io

Boyu Wu 的个人能力展示页。纯静态，不需要构建：`index.html` + `cases/` 下三个案例页 + `assets/site.css`（四个页面共用）。

本地预览：`python3 -m http.server 4173`，打开 http://localhost:4173 。

## 页面

| 文件 | 内容 |
|---|---|
| `index.html` | 首页：三个案例入口、Community Jury、其他项目、背景 |
| `cases/pricing-diagnostic-agents.html` | 案例 1：工作中的定价异常诊断 Agent（脱敏） |
| `cases/falsification-backtest-engine.html` | 案例 2：本地优先的证伪与回测引擎（`~/Projects/Stock`） |
| `cases/game-community-platform.html` | 案例 3：小鱿流量暴涨期的排查与运营 + OWCS 3D 场馆页 |

## 数字的出处（改数字前先核对）

**首页 / 案例 3**
- 注册数、日活、页面浏览、小程序占比：`~/Projects/OwBlackList/reports/2026-11-21-ux-review.md`、`2026-11-19-root-cause.md`、`2026-11-19-traffic-control.md`。日活 1,502 按「账号或 IP 哈希」去重；小程序 86% 是 48 小时口径。
- 对局查询 29% / 36% / 0.21%、缺索引、643 个上游任务：`ux-review.md:28`、`docs/reliability-2026-11-26.md`（在 `claude/auth-sync-fix` 分支）、`reports/owcs-20261204-monitor/LATEST.md`（12-03 17:43 的采样）。
- 代码量 336 个 Go 文件 / 约 8.4 万行 / 147 个测试文件 / 93 个迁移：`claude/auth-sync-fix` 分支 `44b6316`，不是本地检出的 `jury-v2`。
- 场馆页：`~/Projects/dashen-seat`（40 个看台块、24 个分区、约 12,800 座、JS 588,717 字节 / gzip 153,721 字节）。截图取自 `shots/`，是试玩模式的假数据。
- 12-04 至 12-06 决赛周末的数字还没有，页面上写明了「还没出」。赛后补。

**案例 1**
- 全部来自本机工作笔记里的验收、复核、效果评估文档（2026-11-22 至 11-26），不在这个仓库里。页面只用工程指标：样本量、通过数、耗时、字数上限。

**案例 2**
- `~/Projects/Stock/reports/交易系统_v1.md`、`v2.md`、`v3_统一.md`、`earn_profit_path_2026-11-02.md`、`Umar_最终规则回测_2026-11-10.md`，以及 `review/unified.py`、`bt_strategy.py`、`bt_refute.py` 的文件头注释。

**其他**
- 异常检测数字：`~/Projects/AiopsLab/experiments/nab/REPORT_PRED.md`、`REPORT_80_PRED.md`。
- tonghuashun-ifind-skill 的星数：GitHub，2026-12-03 读到 39。

## 不写

- 「千万级流量」「高并发」「High-Traffic」：找不到依据。峰值日是 1,502 日活、约 10 万次 API 请求。
- 「实时」：产品里没有 WebSocket，是轮询。
- 案例 1 里：公司名、竞对名、任何内部系统 / 仓库 / 表 / 接口 / 工单号、人名、任何业务量、比率和金额、定价引擎的具体缺陷细节。只写工程指标。「多 Agent 体系」「金标集回归」只是设计稿，页面上已写明没做。
- 案例 2 里：个人持仓、账户金额、盈亏、券商账号、具体标的和候选名单、任何读起来像荐股的话。
- 案例 3 里：服务器地址、支付和小程序的各类账号标识、上游数据源的接入细节、任何收入金额、合作方和联系人。
- JusticePlutus（源自 daily_stock_analysis，未注明出处）。
