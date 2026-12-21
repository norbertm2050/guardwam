import { PAPER, type FaqItem, type InnovationItem, type MetricItem } from "./paper";

export const PAPER_ZH = {
  title: "GuardWAM：面向世界动作模型的免训练自适应执行框架",
  englishTitle:
    "GuardWAM: Training-Free Adaptive Execution for World Action Models",
  authorDisplay: "匿名投稿（Anonymous Submission）",
  codeStatement: "代码将公开释放（Code will be publicly released）",
  metaDescription:
    "GuardWAM：面向冻结世界动作模型（WAM）的免训练自适应执行框架。RoboTwin 2.0 全部 50 任务 Motus 达 94.4%（调用 -51.5%、耗时 -11.2%），τ₀-WM (tau0-WM) 达 81.5%，扰动恢复率超 82%。",
  abstract:
    "世界动作模型（World Action Models, WAMs）能够预测场景在机器人动作下的演化，但实际部署的控制器仍习惯固定执行动作块的前若干步再获取新反馈。在物理操作任务中，这种僵化承诺会造成难以调和的折中：长前缀会在物体接触改变场景时持续传播过时动作，短前缀则会在高度可预测的自由空间运动中浪费昂贵的模型推理。为此，我们提出 GuardWAM——一种免训练的自适应执行框架，将冻结 WAM 的原生视觉预测直接转化为闭环控制器。给定策略提出的动作块，GuardWAM 固定动作不变，从 WAM 中采样多条未来视觉隐空间轨迹，并用这一共享预测批次统一驱动两项耦合决策：执行前，通过采样未来之间的成对一致性选择安全执行视界，在可预测片段保持长前缀、在不确定接触附近缩短承诺；执行中，将实时观测与缓存未来进行比对，一旦偏差持续出现便迅速中断并重规划。GuardWAM 无需任何参数更新、辅助核验器或动作生成改动。在 RoboTwin 2.0 基准上，GuardWAM 搭配 Motus 取得 94.4% 成功率，搭配 τ₀-WM（τ0-WM / tau0-WM）取得 81.5% 成功率；相比短视界 Motus 执行，它将策略调用减少 51.5%、回合总耗时缩短 11.2%，并在两个模型底座上都能从物理扰动中稳定恢复。代码将公开释放。",
  keywords: [
    "GuardWAM",
    "世界动作模型",
    "World Action Models",
    "WAM",
    "免训练自适应执行",
    "动作分块",
    "闭环机器人操作",
    "执行视界选择",
    "在线视觉核验",
    "RoboTwin 2.0",
    "Motus",
    "τ₀-WM",
    "τ0-WM",
    "tau0-WM",
    "双臂操作",
    "物理扰动恢复",
  ],
  headlineMetrics: [
    {
      value: "94.4%",
      label: "GuardWAM + Motus 成功率",
      detail:
        "覆盖 RoboTwin 2.0 全部 50 个任务（超越 H = 16 达 +7.4 pp，超越 H = 4 达 +5.2 pp，超越最优核验固定步长 H = 6 达 +3.0 pp）",
    },
    {
      value: "81.5%",
      label: "GuardWAM + τ₀-WM (tau0-WM) 成功率",
      detail:
        "零改动跨架构迁移至 τ₀-WM（较长前缀 71.8% 提升 +9.7 pp，较短前缀 77.2% 提升 +4.3 pp）",
    },
    {
      value: "-51.5%",
      label: "GuardWAM 策略调用骤降",
      detail:
        "Motus 每回合调用由 19.4 次降至 9.4 次（τ₀-WM / tau0-WM 同步下降 46.9%：由 21.1 次降至 11.2 次）",
    },
    {
      value: "-11.2%",
      label: "端到端墙钟耗时更短",
      detail:
        "GuardWAM 相比 Motus H = 4 将回合总耗时由 64.9 s 降至 57.6 s（已完整计入未来预测采样与在线核验开销）",
    },
    {
      value: ">82%",
      label: "GuardWAM 物理扰动高恢复率",
      detail:
        "12 任务诊断套件：目标偏移 85.8%、物体滑落 82.7%、障碍入侵 88.7%（开环 H = 16 仅 38.2%–49.2%）",
    },
    {
      value: ">3.5×",
      label: "陈旧动作大幅缩减",
      detail:
        "GuardWAM 将扰动后滞后执行步数从 7.5 步压至 2.1 步，零训练成本，误干预率低至 4.2%",
    },
  ] as MetricItem[],
  innovations: [
    {
      tag: "完全免训练",
      title: "GuardWAM 100% 冻结权重，零外挂核验器",
      summary:
        "不微调任何参数、不训练额外核验器（区别于 FFDC、TempoWAM）、不引入外部世界模型，也不修改扩散/流匹配动作采样流程，开箱即用。",
    },
    {
      tag: "单次共享缓存",
      title: "GuardWAM 固定动作块采样一批未来，一鱼两吃",
      summary:
        "固定当前规划动作块 A⋆ (A*)，仅改变未来噪声采样 K = 4 条视觉隐空间轨迹，将“环境/接触不确定性”与“多模态动作选择”彻底解耦；同一缓存复用两项决策，每回合直接省下 10.6 s。",
    },
    {
      tag: "事前事中耦合",
      title: "视界选择与展度归一化核验天然互补",
      summary:
        "执行前未来分歧可提前预警接触风险（失败预判 AUROC 达 0.76），收紧步长；执行中用局部预测展度归一化残差，让高共识阶段的突发扰动立刻被捕捉（误干预率由 8.3% 减半至 4.2%）。",
    },
    {
      tag: "免标注迁移",
      title: "GuardWAM 仅用正常轨迹分位数标定，无缝跨架构通用",
      summary:
        "阈值 τ_U (tau_U) 与 τ_R (tau_R) 在每个模型底座的每个任务上使用 20 条独立的正常轨迹计算经验 95% 分位数（Q_0.95），无需任何失败标签或奖励函数，同一套公式 Eqs. (2)–(10) 直接从 Motus 迁移至 τ₀-WM（τ0-WM / tau0-WM）。",
    },
  ] as InnovationItem[],
  faqs: [
    {
      id: "faq-core-problem",
      question: "GuardWAM 解决的是机器人操作中的什么核心痛点？",
      answer:
        "主流视觉运动策略和世界动作模型（WAM）通常一次输出一段动作块（action chunk），再固定执行若干步后重新规划。步长设太长时，物体一碰偏或打滑，机械臂仍会盲目执行过期指令抓空；步长设太短时，在空旷空间平顺移动阶段也会白白浪费昂贵的神经网络推理，且容易造成动作衔接抖动。GuardWAM 把固定步长升级为预测感知的自适应闭环控制：安全时大步快走，临近接触或遇意外持续偏差时缩短步长并打断重规划。",
    },
    {
      id: "faq-training-free",
      question: "GuardWAM 需要重新训练模型、训练核验器或修改动作生成方式吗？",
      answer:
        "完全不需要。GuardWAM 是 100% 免训练框架，WAM 的策略网络、预测器和视觉编码器权重全部保持冻结，不需要辅助核验器或外部世界模型，也不改动动作采样配方。只要目标 WAM 支持固定动作下的随机隐空间推演、原生图像编码、因果检查点对齐以及动作队列取消，就能直接接入。",
    },
    {
      id: "faq-fixed-action-sampling",
      question: "为什么 GuardWAM 要把动作块固定，再采样 K = 4 条随机未来轨迹？",
      answer:
        "GuardWAM 固定完全相同的动作张量 A⋆ (A*) 而只扰动未来高斯噪声，可以把“物理接触结果的不确定性”从“动作本身的多模态选择”中剥离出来。这样多条预测轨迹之间的分歧就精准反映环境对这串动作的响应是否可靠；同时保留各自独立的轨迹而非求平均，可以保住“稳妥抓起”与“轻微打滑”等不同接触假设，不被均值模糊掉。",
    },
    {
      id: "faq-shared-cache-synergy",
      question: "为什么 GuardWAM 的“视界选择”和“在线核验”必须共享同一缓存协同工作？",
      answer:
        "两者恰好补齐对方的盲区且不增加额外推演成本。在 Motus 全部 50 个任务上，单独使用视界选择成功率为 89.6%（9.3 次调用），单独使用在线核验为 90.3%（9.6 次调用），而 GuardWAM 共享缓存联合使用在相近策略调用次数（9.4 次/回合）下将成功率提升 +4.1 至 +4.8 个百分点至 94.4%。未来发散时，视界选择提前截断步长，防止最近邻匹配过于宽容；未来高度一致时，展度归一化放大突发偏差，让在线核验迅速打断。复用同一缓存还能每回合节省 10.6 秒。",
    },
    {
      id: "faq-prediction-space-feedback",
      question: "为什么 GuardWAM 的隐空间视觉预测反馈远胜动作启发式和原始图像漂移？",
      answer:
        "在动作空间里，夹爪闭合抓到杯子和闭合抓空对应的电机轨迹完全一样，导致动作启发式的扰动召回率仅 59.4%。直接拿当前画面和出发时刻比对隐空间漂移，则会把正常的机械臂移动和腕部相机视角变化误判为异常，误干预率高达 13.6%（召回率仅 64.5%）。仅用单条预测未来虽能将召回率提到 79.8%，仍因容不下无害微小变化而产生 11.8% 误干预。GuardWAM 的多未来隐空间比对将召回率提升至 86.5%，同时将误干预率压低至 5.4%（完整系统仅 4.2%），且全程无需解码高维 RGB 图像。",
    },
    {
      id: "faq-wall-clock-speed",
      question: "GuardWAM 每块采样 4 条未来不会拖慢速度吗？整体耗时到底快了还是慢了？",
      answer:
        "相比短步长与核验基线整体显著更快。策略前向推理占主要耗时，而 GuardWAM 在缓存隐空间里做在线核验只需跑一次冻结编码器和轻量余弦距离计算。相比短步长 Motus（H = 4），GuardWAM 把策略调用砍掉 51.5%（19.4 次降至 9.4 次），连同未来预测和在线核验在内的回合总墙钟耗时降低 11.2%（64.9 s 降至 57.6 s），模型计算总时间由 46.6 s 降至 33.9 s；相比成功率最高的固定步长核验基线 H = 6（91.4%，63.5 s），成功率高出 3.0 个百分点且快了 5.9 秒。",
    },
    {
      id: "faq-cross-backbone-transfer",
      question: "GuardWAM 能否跨不同结构的世界动作模型直接迁移？",
      answer:
        "可以。仅靠原生固定动作隐空间推演与免标注 95% 分位数标定，GuardWAM 的核心公式 Eqs. (2)–(10) 零修改即可从 Motus 迁移到 τ₀-WM（τ0-WM / tau0-WM，视频-动作策略 + 动作条件视频模拟器）。在 τ₀-WM 上，GuardWAM 达到 81.5% 成功率（高于长前缀 71.8% 与短前缀 77.2%），同时比短前缀减少 46.9% 策略调用（21.1 → 11.2），墙钟耗时由 79.8 s 降至 72.3 s，模型计算耗时由 58.0 s 降至 47.1 s。",
    },
    {
      id: "faq-disturbance-recovery",
      question: "GuardWAM 遇到突发物理扰动、短暂遮挡、未见物体或预测偏差时表现如何？",
      answer:
        "在 12 任务诊断扰动套件上，目标偏移、物体滑落与障碍入侵让开环 H = 16 的成功率骤降至 49.2%、41.3% 和 38.2%，而 GuardWAM 分别恢复到 85.8%、82.7% 和 88.7%，并把扰动后的陈旧动作步数从 7.5 步压缩至 2.1 步（缩减超 3.5 倍）。在短暂相机遮挡下，单未来监控跌至 71.8%，GuardWAM 借助多未来匹配与连续两步确认（q = 2）稳守 84.8%；面对未见物体实例（82.8%）和共享预测偏差（86.7%）同样保持高稳健性。",
    },
    {
      id: "faq-label-free-calibration",
      question: "GuardWAM 的阈值 τ_U (tau_U) 和 τ_R (tau_R) 如何设定？需要人工标注失败样本吗？",
      answer:
        "不需要任何失败标签、奖励设计或权重更新。每个模型底座在每个任务上使用 20 条独立的正常轨迹计算经验 95% 分位数（Eq. (11)），即令 τ_U = Q_0.95({U_j}_cal)、τ_R = Q_0.95({S_j}_cal)，一次标定即可全任务通用。",
    },
  ] as FaqItem[],
};

export function buildChineseMarkdown(siteUrl: string): string {
  const t1Rows = PAPER.tables.table1Motus50Tasks
    .map(
      (r) =>
        `| ${r.rule} | ${r.sr.toFixed(1)} | ${r.policyCalls.toFixed(1)} | ${r.execHorizon.toFixed(1)} | ${r.episodeTimeS.toFixed(1)} | ${r.fir === null ? "–" : r.fir.toFixed(1)} |`,
    )
    .join("\n");

  const t2Rows = PAPER.tables.table2FeedbackSources
    .map(
      (r) =>
        `| ${r.source} | ${r.sr.toFixed(1)} | ${r.fir.toFixed(1)} | ${r.recall.toFixed(1)} |`,
    )
    .join("\n");

  const t3Rows = PAPER.tables.table3CrossBackbone
    .map(
      (r) =>
        `| ${r.backbone}${r.backbone !== r.backboneAscii ? ` (${r.backboneAscii})` : ""} | ${r.rule} | ${r.sr.toFixed(1)} | ${r.policyCalls.toFixed(1)} | ${r.wallTimeS.toFixed(1)} | ${r.modelTimeS.toFixed(1)} |`,
    )
    .join("\n");

  const fig5Rows = PAPER.tables.fig5Perturbations12Tasks
    .map(
      (r) =>
        `| ${r.condition} | ${r.openLoopH16.toFixed(1)}% | ${r.singleFuture.toFixed(1)}% | **${r.guardWAM.toFixed(1)}%** | **+${r.gainVsOpenLoopPp.toFixed(1)} pp** |`,
    )
    .join("\n");

  const eqBlocks = PAPER.equations
    .map(
      (eq) => `### ${eq.id} — ${eq.name}

\`\`\`math
${eq.latex}
\`\`\`

- 纯文本公式：\`${eq.plainText}\`（[HTML 锚点](${siteUrl}/zh/${eq.anchor})）`,
    )
    .join("\n\n");

  const faqBlock = PAPER_ZH.faqs
    .map((f) => `### Q：${f.question}\n\n${f.answer}`)
    .join("\n\n");

  return `# ${PAPER_ZH.title}

- **英文标题：** ${PAPER_ZH.englishTitle}
- **中文网页：** ${siteUrl}/zh/ | **英文规范主站：** ${siteUrl}/
- **作者：** ${PAPER_ZH.authorDisplay} | **年份：** ${PAPER.year} | **更新时间：** ${PAPER.lastModified}
- **代码声明：** ${PAPER_ZH.codeStatement}
- **其他端点：** [llms.txt](${siteUrl}/llms.txt) | [paper.md](${siteUrl}/paper.md) | [paper-facts.json](${siteUrl}/paper-facts.json) | [paper-summary.json](${siteUrl}/paper-summary.json) | [guardwam.bib](${siteUrl}/guardwam.bib)

---

## 核心摘要与关键指标

${PAPER_ZH.abstract}

${PAPER_ZH.headlineMetrics.map((m) => `- **${m.value} — ${m.label}：** ${m.detail}`).join("\n")}

定性双臂操作案例包括 **挂马克杯（Mug Hanging）**（腕部与顶视隐空间共同识别倾斜抓取并提前纠偏）与 **平底锅放面包（Bread Placement）**（双臂联合动作块未来隐空间协同追踪面包与移动平底锅）。

---

## 方法公式（Eqs. (1)–(11)）与 Algorithm 1

GuardWAM 围绕单次固定动作隐空间未来缓存协同驱动 Future Sampling、Horizon Selection 与 Online Check（K = 4，H_min = 2，w = 1，q = 2；每个模型底座在每个任务上使用 20 条独立的正常轨迹计算经验 95% 分位数 Q_0.95；诊断子集归一化阈值 τ_U = 0.57）。

${eqBlocks}

### Algorithm 1

\`\`\`text
${PAPER.algorithm1}
\`\`\`

---

## 核心实验表格

### 表 1（Table 1）：冻结 Motus 全部 50 个 RoboTwin 2.0 任务（[锚点](${siteUrl}/zh/#table-1)）

| 执行策略 | SR (%) ↑ | 策略调用 ↓ | 平均执行步长 | 回合耗时 (s) ↓ | FIR (%) ↓ |
| :--- | :---: | :---: | :---: | :---: | :---: |
${t1Rows}

### 表 2（Table 2）：不同执行反馈来源对比（H = 16，q = 2，[锚点](${siteUrl}/zh/#table-2)）

| 反馈来源 | SR (%) ↑ | FIR (%) ↓ | Recall (%) ↑ |
| :--- | :---: | :---: | :---: |
${t2Rows}

### 表 3（Table 3）：跨冻结 WAM 架构迁移（Motus 与 τ₀-WM / tau0-WM，[锚点](${siteUrl}/zh/#table-3)）

| WAM 底座 | 执行策略 | SR (%) ↑ | 策略调用 ↓ | 墙钟耗时 (s) ↓ | 模型计算耗时 (s) ↓ |
| :--- | :--- | :---: | :---: | :---: | :---: |
${t3Rows}

### 图 5（Figure 5）：12 任务物理扰动与分布偏移恢复率（[锚点](${siteUrl}/zh/#table-perturbation)）

GuardWAM 在全部 6 种受控条件下均高于 82%，并将扰动后的平均陈旧执行步数从 7.5 步压低至 2.1 步（缩减超 3.5 倍）。

| 测试条件 | 开环 H = 16 | 单未来监控 | GuardWAM | 相对 H = 16 提升 |
| :--- | :---: | :---: | :---: | :---: |
${fig5Rows}

---

## 常见问题（FAQ）

${faqBlock}

---

## BibTeX

\`\`\`bibtex
${PAPER.bibtex}
\`\`\`
`;
}
