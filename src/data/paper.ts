export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface InnovationItem {
  tag: string;
  title: string;
  summary: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const DEFAULT_SITE_URL = "https://guardwam.219214.xyz";

export function resolveSiteUrl(astroSite?: URL): string {
  const envSite = import.meta.env.SITE_URL as string | undefined;
  const rawOrigin = (envSite || astroSite?.toString() || DEFAULT_SITE_URL)
    .replace(/^http:\/\//i, "https://")
    .replace(/\/+$/, "");
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
  if (base && base !== "/" && !rawOrigin.endsWith(base)) {
    return `${rawOrigin}${base}`;
  }
  return rawOrigin;
}

export const PAPER = {
  shortName: "GuardWAM",
  title: "GuardWAM: Training-Free Adaptive Execution for World Action Models",
  authorDisplay: "Anonymous Submission",
  year: "2026",
  codeStatement: "Code will be publicly released.",
  keywords: [
    "GuardWAM",
    "World Action Models",
    "WAM",
    "training-free adaptive execution",
    "action chunking",
    "closed-loop robotic manipulation",
    "horizon selection",
    "online verification",
    "fixed-action future sampling",
    "latent space prediction",
    "disturbance recovery",
    "RoboTwin 2.0",
    "Motus",
    "tau0-WM",
    "bimanual manipulation",
  ],
  oneLinePitch:
    "GuardWAM turns any frozen World Action Model's own visual latent predictions into a training-free closed-loop controller that decides both how far to execute and when to interrupt mid-flight.",
  metaDescription:
    "GuardWAM is a training-free adaptive execution framework for frozen World Action Models (WAMs). Using one shared batch of fixed-action latent futures for horizon selection and online verification, GuardWAM reaches 94.4% success on Motus (+7.4 pp vs H=16, -51.5% policy calls and -11.2% episode time vs H=4) and 81.5% on tau0-WM (+9.7 pp) across all 50 RoboTwin 2.0 tasks, with >82% disturbance recovery.",
  abstract:
    "World Action Models (WAMs) predict how a scene evolves under robot actions, yet deployed controllers still execute a fixed prefix of an action chunk before querying new feedback. In physical manipulation, this rigid commitment creates an awkward compromise. Long prefixes propagate obsolete actions when object contact alters the scene, whereas short prefixes waste costly model queries during predictable motion. To address this problem, we present GuardWAM, a training-free adaptive execution framework that turns a frozen WAM's visual predictions into a closed-loop controller. Given a proposed action chunk, GuardWAM holds the actions fixed and samples several future visual latent trajectories from the WAM. This shared prediction batch governs two coupled decisions. Before motion starts, pairwise agreement among the sampled futures selects a safe execution horizon, keeping long prefixes in predictable segments and shortening commitment near uncertain contact. During execution, comparing incoming observations against the cached futures triggers prompt interruption and replanning whenever deviations persist. GuardWAM requires no parameter updates, auxiliary verifiers, or changes to action generation. On RoboTwin 2.0, GuardWAM achieves 94.4% success with Motus and 81.5% with tau0-WM. Moreover, compared with short-horizon Motus execution, it reduces policy calls by 51.5% and episode time by 11.2%, recovering reliably across physical disturbances on both backbones. Code will be publicly released.",
  plainLanguageSummary:
    "Most modern robot policies output a multi-step action chunk and then blindly execute a fixed number of steps before looking at the camera again. If the chunk is too long, a tiny bump or slip makes the gripper close on empty air. If the chunk is too short, the robot wastes heavy neural inference during simple free-space reaching. World Action Models (WAMs) already predict how the visual scene should unfold under a robot's planned actions, yet standard deployment pipelines throw those predictions away once execution starts. GuardWAM puts those native latent predictions directly to work without training a single parameter, adding any external verifier, or changing how actions are generated. Given a proposed action chunk, GuardWAM freezes the actions and draws four stochastic visual latent futures from the frozen WAM. Before moving, if all four imagined futures agree, the robot commits to a long, fast stride; the moment they diverge (such as approaching delicate contact), GuardWAM shortens the prefix to replan sooner. While moving, GuardWAM encodes live camera frames with the WAM's own frozen encoder and compares them to the exact same cached futures—canceling stale suffix actions and replanning immediately whenever reality persistently departs from expectation.",
  headlineMetrics: [
    {
      value: "94.4%",
      label: "Motus Success Rate",
      detail: "Across all 50 RoboTwin 2.0 tasks (+7.4 pp vs H=16, +5.2 pp vs H=4, +3.0 pp vs best checked H=6)",
    },
    {
      value: "81.5%",
      label: "τ₀-WM Success Rate",
      detail: "Drop-in cross-backbone transfer (+9.7 pp vs long prefix 71.8%, +4.3 pp vs short prefix 77.2%)",
    },
    {
      value: "-51.5%",
      label: "Fewer Policy Calls",
      detail: "9.4 vs 19.4 calls/episode on Motus (-46.9% on τ₀-WM: 11.2 vs 21.1 calls/episode)",
    },
    {
      value: "-11.2%",
      label: "Lower Episode Time",
      detail: "57.6 s vs 64.9 s wall-clock time on Motus (including future sampling & checking overhead)",
    },
    {
      value: ">82%",
      label: "Perturbation Recovery",
      detail: "85.8% target shift, 82.7% object slip, 88.7% obstacle intrusion (vs 38.2–49.2% open-loop)",
    },
    {
      value: ">3.5×",
      label: "Fewer Stale Actions",
      detail: "Cuts stale post-disturbance steps from 7.5 to 2.1 with 0 training & 4.2% false intervention rate",
    },
  ] as MetricItem[],
  innovations: [
    {
      tag: "Zero Extra Training",
      title: "100% Training-Free & Model-Preserving",
      summary:
        "No weight fine-tuning, no auxiliary learned verifiers (unlike FFDC or TempoWAM), no external world models, and no flow/diffusion solver edits. Every weight of the deployed WAM stays frozen.",
    },
    {
      tag: "Shared Latent Cache",
      title: "One Fixed-Action Batch Drives Both Decisions",
      summary:
        "Holding the proposed action chunk A* fixed while perturbing only future noise isolates physical/contact uncertainty from multimodal action choice. Reusing that single cache for both horizon selection and online verification saves 10.6 s per episode.",
    },
    {
      tag: "Coupled Control",
      title: "Anticipation & Live Monitoring Reinforce Each Other",
      summary:
        "Horizon Selection caps open-loop commitment whenever predicted futures diverge (0.76 pre-execution failure AUROC), while spread-normalized Online Check sharpens sensitivity whenever tight consensus is violated mid-flight (halving FIR from 8.3% to 4.2%).",
    },
    {
      tag: "Label-Free Transfer",
      title: "Plug-and-Play Across Distinct WAM Backbones",
      summary:
        "Thresholds τ_U and τ_R are calibrated once per backbone as the 95th percentile of nominal rollouts—requiring zero failure labels or rewards—transferring the exact same equations seamlessly from Motus to τ₀-WM.",
    },
  ] as InnovationItem[],
  hyperparameters: {
    sampleCountK: 4,
    minHorizonHmin: 2,
    temporalWindowW: 1,
    persistenceQ: 2,
    calibrationQuantile: "95th percentile (Q_0.95) over 20 nominal rollouts per task, no failure labels or rewards",
    motusControlRateHz: 10,
    motusFullHorizonHa: 16,
    diagnosticNormalizedTauU: 0.57,
  },
  tables: {
    table1Motus50Tasks: [
      { rule: "Motus (H = 16)", sr: 87.0, policyCalls: 7.1, execHorizon: 14.8, episodeTimeS: 46.8, fir: null },
      { rule: "Motus (H = 4)", sr: 89.2, policyCalls: 19.4, execHorizon: 4.0, episodeTimeS: 64.9, fir: null },
      { rule: "Single predicted future", sr: 88.8, policyCalls: 10.4, execHorizon: 9.4, episodeTimeS: 56.4, fir: 11.8 },
      { rule: "Online Check only", sr: 90.3, policyCalls: 9.6, execHorizon: 10.3, episodeTimeS: 58.6, fir: 5.4 },
      { rule: "Horizon Selection only", sr: 89.6, policyCalls: 9.3, execHorizon: 10.8, episodeTimeS: 55.4, fir: null },
      { rule: "GuardWAM", sr: 94.4, policyCalls: 9.4, execHorizon: 10.6, episodeTimeS: 57.6, fir: 4.2 },
    ],
    table2FeedbackSources: [
      { source: "Action-space heuristic", sr: 87.8, fir: 9.8, recall: 59.4 },
      { source: "Observed latent drift", sr: 88.3, fir: 13.6, recall: 64.5 },
      { source: "Single predicted future", sr: 88.8, fir: 11.8, recall: 79.8 },
      { source: "Multi-future feedback", sr: 90.3, fir: 5.4, recall: 86.5 },
    ],
    table3CrossBackbone: [
      { backbone: "Motus", rule: "H = 16", sr: 87.0, policyCalls: 7.1, wallTimeS: 46.8, modelTimeS: 17.0 },
      { backbone: "Motus", rule: "H = 4", sr: 89.2, policyCalls: 19.4, wallTimeS: 64.9, modelTimeS: 46.6 },
      { backbone: "Motus", rule: "GuardWAM", sr: 94.4, policyCalls: 9.4, wallTimeS: 57.6, modelTimeS: 33.9 },
      { backbone: "τ₀-WM", rule: "Long prefix", sr: 71.8, policyCalls: 8.3, wallTimeS: 56.4, modelTimeS: 22.8 },
      { backbone: "τ₀-WM", rule: "Short prefix", sr: 77.2, policyCalls: 21.1, wallTimeS: 79.8, modelTimeS: 58.0 },
      { backbone: "τ₀-WM", rule: "GuardWAM", sr: 81.5, policyCalls: 11.2, wallTimeS: 72.3, modelTimeS: 47.1 },
    ],
    fig5Perturbations12Tasks: [
      { condition: "Target shift", openLoopH16: 49.2, singleFuture: 73.7, guardWAM: 85.8 },
      { condition: "Object slip", openLoopH16: 41.3, singleFuture: 68.5, guardWAM: 82.7 },
      { condition: "Obstacle intrusion", openLoopH16: 38.2, singleFuture: 77.2, guardWAM: 88.7 },
      { condition: "Transient occlusion", openLoopH16: 79.3, singleFuture: 71.8, guardWAM: 84.8 },
      { condition: "Unseen instance", openLoopH16: 63.8, singleFuture: 75.3, guardWAM: 82.8 },
      { condition: "Prediction bias", openLoopH16: 82.2, singleFuture: 80.2, guardWAM: 86.7 },
    ],
  },
  faqs: [
    {
      question: "What core problem does GuardWAM solve in robotic manipulation?",
      answer:
        "Modern visuomotor policies and World Action Models (WAMs) execute a fixed number of steps per action chunk before checking new feedback. Long fixed prefixes cause open-loop drift whenever an object shifts, slips, or makes unexpected contact, while short fixed prefixes waste expensive neural inference during predictable free-space motion and introduce jerky chunk transitions. GuardWAM replaces fixed prefixes with prediction-aware adaptive execution that stretches horizons when futures are predictable and interrupts immediately when live observations deviate.",
    },
    {
      question: "Does GuardWAM require retraining the WAM, learning a verifier, or modifying action sampling?",
      answer:
        "No. GuardWAM is completely training-free and model-preserving. All WAM policy, predictor, and visual encoder weights stay frozen, no auxiliary verifier or external world model is trained, and the action generation recipe is untouched. Integrating GuardWAM onto a WAM requires only fixed-action stochastic latent rollouts, native observation encoding, causal checkpoint alignment, and action-queue cancellation.",
    },
    {
      question: "Why does GuardWAM hold the action chunk fixed while sampling K=4 stochastic visual futures?",
      answer:
        "Holding the exact proposed action tensor A* fixed and varying only future Gaussian noise isolates physical and contact uncertainty from multimodal action selection. Spread among the K=4 sampled trajectories therefore measures genuine ambiguity in how the environment will respond to that exact queued command—and keeping individual trajectories preserves distinct contact hypotheses (such as a clean grasp versus a slight slip) that averaging into a single blurry prediction would destroy.",
    },
    {
      question: "Why are both Horizon Selection and Online Check needed around the same shared prediction cache?",
      answer:
        "They close each other's failure modes at zero extra rollout cost. On all 50 RoboTwin 2.0 tasks with frozen Motus, Horizon Selection alone achieves 89.6% SR (9.3 calls/episode) and Online Check alone achieves 90.3% SR (9.6 calls/episode), while combining them around one shared cache jumps to 94.4% SR at 9.4 calls/episode. Horizon Selection caps open-loop commitment when futures are already diffuse before motion (0.76 pre-execution failure AUROC), preventing nearest-sample online matching from becoming overly permissive. Conversely, when futures tightly agree and a long horizon is granted, spread normalization sharpens Online Check so sudden mid-flight disturbances trigger rapid interruption. Reusing one cache also saves 10.6 s per episode.",
    },
    {
      question: "Why does latent prediction-space feedback outperform action-space heuristics, raw latent drift, and single-future prediction?",
      answer:
        "In action space, closing a gripper looks identical whether it grasps an object or closes on empty air (yielding only 59.4% disturbance recall). Comparing current images against dispatch-time latents via observed drift falsely penalizes normal arm transport and wrist-camera motion (13.6% false intervention rate, 64.5% recall). Single-future prediction reaches 79.8% recall but still suffers 11.8% FIR by rejecting harmless contact variations. Multi-future prediction reaches 86.5% recall and cuts FIR to 5.4% (4.2% in full GuardWAM) without decoding high-dimensional RGB images.",
    },
    {
      question: "Does GuardWAM actually save wall-clock time despite sampling K=4 latent futures per chunk?",
      answer:
        "Yes. Policy inference dominates per-call latency, whereas online latent verification runs only a single pass of the frozen native encoder plus lightweight cosine distance scoring over cached latents. Relative to short-horizon Motus (H=4), GuardWAM cuts policy calls by 51.5% (19.4 to 9.4), reduces wall-clock episode time by 11.2% (64.9 s to 57.6 s), and cuts model compute time from 46.6 s to 33.9 s—while surpassing even the best checked fixed-horizon baseline (H=6 + Online Check, 91.4% SR in 63.5 s) by +3.0 pp and finishing 5.9 s faster.",
    },
    {
      question: "How well does GuardWAM transfer across different World Action Model architectures?",
      answer:
        "Using the exact same equations (Eqs. 2–10) and label-free 95th-percentile nominal calibration (Eq. 11), GuardWAM transfers directly from Motus (clean-action world-model mode) to τ₀-WM (action-conditioned video simulator paired with a video-action policy). On τ₀-WM, GuardWAM boosts task success rate from 71.8% (long prefix) and 77.2% (short prefix) to 81.5%, while cutting policy calls by 46.9% (21.1 to 11.2), wall-clock time from 79.8 s to 72.3 s, and total model time from 58.0 s to 47.1 s.",
    },
    {
      question: "How does GuardWAM handle physical disturbances, transient camera occlusions, unseen objects, and prediction bias?",
      answer:
        "On the 12-task diagnostic perturbation suite, open-loop H=16 drops to 49.2% (target shift), 41.3% (object slip), and 38.2% (obstacle intrusion). GuardWAM restores success to 85.8%, 82.7%, and 88.7% while cutting average stale actions after perturbation from 7.5 to 2.1 steps (>3.5× reduction). Under transient occlusion, multi-future matching and two-step persistence (q=2) filter brief glitches to sustain 84.8% SR (vs 71.8% single-future). Spread normalization and local temporal-window matching (w=1) also preserve strong accuracy under unseen object instances (82.8%) and shared prediction bias (86.7%).",
    },
    {
      question: "How are the thresholds τ_U and τ_R calibrated without failure labels?",
      answer:
        "Thresholds are calibrated once per WAM backbone using 20 nominal rollouts per task with no failure labels, reward functions, or weight updates. GuardWAM sets τ_U = Q_0.95({U_j}_cal) and τ_R = Q_0.95({S_j}_cal), the empirical 95th percentiles of nominal disagreement and normalized residual.",
    },
  ] as FaqItem[],
  algorithm1: `Algorithm 1: GuardWAM Adaptive Execution
Require: frozen π_θ, G_θ, E_θ; K=4, H_min=2, alignment map κ; calibrated τ_U, τ_R; w=1, q=2
 1: while task is active do
 2:     (O, s) ← latest observations and robot state
 3:     A* ← π_θ(O, s, L)                                    ▷ Propose full action chunk (Eq. 1)
 4:     Ẑ^(1:K) ← G_θ(O, s, L, A*; ε_{1:K})                  ▷ Sample K fixed-action futures (Eq. 2)
 5:     cache Ẑ^(1:K); compute U_{1:J} and H_C               ▷ Pairwise disagreement & prefix (Eqs. 5–7)
 6:     c ← 0; h ← 0
 7:     while h < H_C do
 8:         execute next control step; h ← h + 1
 9:         if aligned observation checkpoint j arrives then
10:             compute normalized residual S_j              ▷ Local temporal match & spread norm (Eqs. 8–9)
11:             c ← c + 1 if S_j > τ_R, else c ← 0           ▷ Reset counter on any passing checkpoint
12:             if c ≥ q then
13:                 break                                    ▷ Interrupt early on persistent deviation (Eq. 10)
14:     cancel suffix; await acknowledgment; clear cache`,
};

export function buildFullMarkdown(siteUrl: string): string {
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
        `| ${r.backbone} | ${r.rule} | ${r.sr.toFixed(1)} | ${r.policyCalls.toFixed(1)} | ${r.wallTimeS.toFixed(1)} | ${r.modelTimeS.toFixed(1)} |`,
    )
    .join("\n");

  const fig5Rows = PAPER.tables.fig5Perturbations12Tasks
    .map(
      (r) =>
        `| ${r.condition} | ${r.openLoopH16.toFixed(1)}% | ${r.singleFuture.toFixed(1)}% | **${r.guardWAM.toFixed(1)}%** |`,
    )
    .join("\n");

  const faqBlock = PAPER.faqs
    .map((f) => `### Q: ${f.question}\n\n${f.answer}`)
    .join("\n\n");

  return `# ${PAPER.title}

- **Canonical Project Page:** ${siteUrl}/
- **Authors:** ${PAPER.authorDisplay}
- **Code Availability:** ${PAPER.codeStatement}
- **Machine-Readable Endpoints:** [llms.txt](${siteUrl}/llms.txt) | [llms-full.txt](${siteUrl}/llms-full.txt) | [paper.md](${siteUrl}/paper.md) | [paper-summary.json](${siteUrl}/paper-summary.json)

---

## Executive Summary (Plain Language)

${PAPER.plainLanguageSummary}

### Headline Quantitative Results

${PAPER.headlineMetrics.map((m) => `- **${m.value} — ${m.label}:** ${m.detail}`).join("\n")}

---

## Abstract

${PAPER.abstract}

---

## Core Innovations and Key Strengths

${PAPER.innovations.map((i) => `- **${i.title} (${i.tag}):** ${i.summary}`).join("\n")}

### Main Contributions (Directly from Paper)

1. **Prediction-aware adaptive execution for frozen WAMs:** Turns native action-conditioned visual predictions into a closed-loop execution controller without auxiliary training or policy edits.
2. **Shared fixed-action future cache:** Couples pre-execution Horizon Selection with spread-normalized Online Check, linking anticipated contact uncertainty directly to real-time disturbance detection at zero extra rollout cost.
3. **Comprehensive cross-backbone and perturbation validation:** Validated across all 50 RoboTwin 2.0 tasks, fixed-horizon sweeps ($H \\in \\{2, 4, 6, 8, 10, 12, 16\\}$), feedback-source comparisons, six perturbation/shift regimes, and two distinct frozen WAM architectures (Motus and $\\tau_0$-WM).

---

## Method: GuardWAM Framework

At policy step $t$, given observation history $O_t$, robot state $s_t$, and language instruction $L$, the frozen policy $\\pi_\\theta$ proposes a full action chunk of horizon $H_a$:

$$A_t^\\star = \\pi_\\theta(O_t, s_t, L) = [a_t^\\star, \\dots, a_{t+H_a-1}^\\star] \\quad (1)$$

An alignment map $\\kappa(j)$ maps discrete visual checkpoints $j \\in \\{1, \\dots, J\\}$ to low-level control indices with $\\kappa(0) = 0$ and $\\kappa(J) = H_a$.

### Why Prediction-Space Feedback?

- **Action-space heuristics fail** because a commanded gripper closure has the same motor profile whether the fingers securely enclose an object or close on empty air (59.4% recall).
- **Raw observed pixel/latent drift fails** because normal arm transport and wrist-camera motion alter visual appearance even during successful execution (13.6% FIR).
- **Action-conditioned latent predictions resolve both** by specifying how the scene *should* evolve if the queued command succeeds, separating expected motion from genuine failures without decoding RGB images.

### 1. Future Sampling (Shared Fixed-Action Prediction Cache)

GuardWAM holds $A_t^\\star$ identical and draws $K$ stochastic latent trajectories from the frozen WAM predictor $G_\\theta$ by varying only future Gaussian noise $\\epsilon_k \\sim \\mathcal{N}(0, I)$:

$$\\hat{Z}_{1:J}^{(k)} = G_\\theta(O_t, s_t, L, A_t^\\star; \\epsilon_k), \\quad \\epsilon_k \\sim \\mathcal{N}(0, I) \\quad (2)$$

$$\\mathcal{E}_j = \\{\\hat{z}_j^{(1)}, \\dots, \\hat{z}_j^{(K)}\\} \\quad (3)$$

Preserving individual latent trajectories retains distinct contact hypotheses (e.g., secure grasp vs. slight slip) that averaging would blur away. Discrepancy across $V$ camera views with flattened view latents $x_v = \\mathrm{vec}(z_v)$ uses view-balanced cosine distance:

$$D(z, z') = \\frac{1}{V} \\sum_{v=1}^{V} \\left(1 - \\frac{x_v^\\top x'_v}{\\max(\\|x_v\\|_2 \\|x'_v\\|_2, \\epsilon_d)}\\right) \\quad (4)$$

### 2. Horizon Selection (Pre-Execution Safe Prefix)

Before dispatching controls, GuardWAM computes median pairwise disagreement across the $K$ sampled futures at each checkpoint $j$:

$$d_j^{p,q} = D(\\hat{z}_j^{(p)}, \\hat{z}_j^{(q)}), \\quad U_j = \\mathrm{median}_{p<q}\\, d_j^{p,q} \\quad (5)$$

It selects the longest contiguous prefix whose checkpoints remain within nominal threshold $\\tau_U$:

$$j_C = \\max\\{j : U_r \\le \\tau_U \\text{ for all } r \\le j\\} \\quad (6)$$

$$H_C = \\max\\{H_{\\min}, \\min\\{H_a, \\kappa(j_C)\\}\\} \\quad (7)$$

Stopping at the first threshold crossing keeps long prefixes through predictable free-space motion and schedules earlier replanning right before uncertain contact.

### 3. Online Check and Spread-Normalized Verification

During execution, each incoming observation $O_j^{\\mathrm{real}}$ is encoded via the frozen native encoder $z_j^{\\mathrm{real}} = E_\\theta(O_j^{\\mathrm{real}})$ and matched against the cached futures within a small local temporal window $r \\in [j-w, j+w] \\cap [1, J]$ using a single $(k_j^\\star, r_j^\\star)$ across all camera views to enforce cross-view geometric consistency:

$$(k_j^\\star, r_j^\\star) = \\arg\\min_{1 \\le k \\le K,\\; r \\in [j-w, j+w] \\cap [1, J]} D(z_j^{\\mathrm{real}}, \\hat{z}_r^{(k)}), \\quad R_j = D(z_j^{\\mathrm{real}}, \\hat{z}_{r_j^\\star}^{(k_j^\\star)}) \\quad (8)$$

The residual is normalized by the clipped local batch spread $\\widetilde{U}_j$:

$$S_j = \\frac{R_j}{\\widetilde{U}_j + \\epsilon_n}, \\quad \\widetilde{U}_j = \\mathrm{clip}(U_j, u_{\\min}, u_{\\max}) \\quad (9)$$

To filter transient noise and brief occlusions, GuardWAM interrupts only after $q$ consecutive checkpoints exceed $\\tau_R$:

$$\\bigwedge_{r=j-q+1}^{j} (S_r > \\tau_R) \\implies \\text{CANCEL SUFFIX; REPLAN} \\quad (10)$$

### 4. Label-Free Nominal Calibration

Thresholds are calibrated once per WAM backbone from 20 nominal rollouts per task using empirical 95th percentiles, with no failure labels, policy updates, or rewards:

$$\\tau_U = Q_{0.95}(\\{U_j\\}_{\\mathrm{cal}}), \\quad \\tau_R = Q_{0.95}(\\{S_j\\}_{\\mathrm{cal}}) \\quad (11)$$

### Algorithm 1

\`\`\`text
${PAPER.algorithm1}
\`\`\`

---

## Experimental Setup & Hyperparameters

- **Primary Benchmark:** All **50 tasks** of **RoboTwin 2.0** under the randomized evaluation protocol, **50 paired episodes per task** with identical initial states and instructions across methods.
- **Diagnostic Subset:** Fixed **12-task diagnostic subset** spanning grasping, handover, articulation, tool use, hanging, stacking, and placement (for mechanism and perturbation analyses).
- **Frozen WAM Backbones:** **Motus** (10 Hz, $H_a = 16$, clean-action world-model mode) and **$\\tau_0$-WM** (video-action policy paired with action-conditioned video simulator). All backbone weights stay frozen.
- **Hyperparameters:** $K = 4$, $H_{\\min} = 2$, $w = 1$, $q = 2$, calibrated on 20 nominal rollouts per task via $Q_{0.95}$.

---

## Quantitative Results

### Table 1: Execution Rules on Frozen Motus (All 50 RoboTwin 2.0 Tasks)

| Execution rule | SR (%) ↑ | Policy calls ↓ | Exec. horizon | Episode time (s) ↓ | FIR (%) ↓ |
| :--- | :---: | :---: | :---: | :---: | :---: |
${t1Rows}

- GuardWAM outperforms Motus ($H=16$, 87.0%) by **+7.4 pp** and Motus ($H=4$, 89.2%) by **+5.2 pp**.
- Compared to $H=4$, GuardWAM reduces policy calls by **51.5%** (19.4 → 9.4) and total wall-clock episode time by **11.2%** (64.9 s → 57.6 s), while keeping mean executed horizon at **10.6 steps** and FIR at **4.2%**.
- **True Component Synergy:** Horizon Selection only (89.6% SR, 9.3 calls) and Online Check only (90.3% SR, 9.6 calls) make nearly the same number of policy calls as GuardWAM (94.4% SR, 9.4 calls), proving the +4.1 to +4.8 pp gain comes from smarter replanning timing rather than extra queries.

### Figure 3: Fixed-Horizon Sweep ($H \\in \\{2, 4, 6, 8, 10, 12, 16\\}$)

- Unchecked fixed prefixes trade speed for accuracy: reducing $H=16 \\to 2$ lifts SR from 87.0% to 89.8% while nearly doubling episode time (46.8 s → 90.5 s).
- Adding Online Check lifts all $H \\ge 4$, peaking at **$H=6$ with 91.4% SR in 63.5 s**. At $H=2$, two-step persistence completes before interruption can fire, keeping SR at 89.8% with added overhead.
- **GuardWAM surpasses even the best checked baseline ($H=6$) by +3.0 pp (94.4% vs 91.4%) while finishing 5.9 s faster (57.6 s vs 63.5 s) with zero manual horizon tuning.**

### Table 2: Execution Feedback Sources ($H=16$, Two-Check Persistence)

| Feedback source | SR (%) ↑ | FIR (%) ↓ | Recall (%) ↑ |
| :--- | :---: | :---: | :---: |
${t2Rows}

### Figure 4 & Design-Choice Ablations (12 Diagnostic Tasks)

- Across 1,842 successful chunks and 658 failed chunks over five manipulation phases (reach, align, contact, lift, place), normalized disagreement $U_j$ stays low below $\\tau_U = 0.57$ during free-space reach/align and surges past $\\tau_U$ for failing chunks entering contact, lift, and placement, achieving **0.76 AUROC** for anticipating chunk failure *before motion starts*.
- Key design ablations cited in Sec. 4.3:
  - **Shared cache:** saves **10.6 s per episode** compared with recomputing identical future batches.
  - **Spread normalization:** halves FIR from **8.3% to 4.2%**.
  - **Two-step persistence ($q=2$):** cuts false stops from **9.2% to 4.2%**.

### Table 3: Transfer Across Frozen WAM Architectures (Motus & $\\tau_0$-WM)

| Backbone | Execution rule | SR (%) ↑ | Policy calls ↓ | Wall time (s) ↓ | Model time (s) ↓ |
| :--- | :--- | :---: | :---: | :---: | :---: |
${t3Rows}

- On **$\\tau_0$-WM**, GuardWAM raises SR from **71.8%** (long prefix) and **77.2%** (short prefix) to **81.5%** (+9.7 pp / +4.3 pp), while cutting policy calls by **46.9%** (21.1 → 11.2), wall time from **79.8 s to 72.3 s**, and total model compute from **58.0 s to 47.1 s**.

### Figure 5: Robustness Under Physical Perturbations & Distribution Shifts (12 Diagnostic Tasks)

| Condition | Open-loop $H=16$ | Single future | GuardWAM |
| :--- | :---: | :---: | :---: |
${fig5Rows}

- Under sudden target shift, object slip, and obstacle intrusion, GuardWAM recovers **>82%** of perturbed episodes and cuts average stale continuation after perturbation from **7.5 to 2.1 control steps** (>3× reduction).
- Under transient occlusion, multi-future matching + $q=2$ persistence avoids the single-future drop (71.8%) and maintains **84.8%** SR.

### Figure 6: Qualitative Rollouts in Contact-Sensitive Bimanual Tasks

- **Mug Hanging:** Wrist-camera and overhead multi-view latent verification detects a tilted cup grasp that is obscured from overhead alone, triggering early replanning so the handle lands cleanly on the peg (whereas open-loop execution continues with a tilted cup and leaves the peg empty).
- **Bread Placement:** Because Future Sampling conditions on the joint bimanual action chunk, cached latents capture coordinated evolution of both bread and the skillet held by the opposite arm, interrupting misaligned approaches for accurate placement.

---

## Positioning Against Related Work

- **Fixed-horizon chunking (ACT, Diffusion Policy, generalist VLAs):** Cannot balance responsiveness and efficiency across changing contact phases.
- **Temporal ensembling & Real-Time Chunking (RTC):** Smooth transitions or inpaint latency-continuous continuations across chunks, whereas GuardWAM decides *how long* a dispatched chunk remains valid and *when* physical deviations demand early interruption.
- **Learned WAM verifiers & auxiliary models (FFDC, TempoWAM, CheckVLA, VLA-Corrector, PATCH):** Require training auxiliary verifiers, recurrent progress monitors, external world models, or inference-time latent corrections; GuardWAM is completely training-free and uses only the deployed WAM's native latent predictions.
- **Flow-solver feedback & test-time pruning (FBFM, Fast-WAM):** Fast-WAM removes test-time future prediction altogether, and FBFM modifies flow-matching solvers; GuardWAM unlocks closed-loop test-time value directly from frozen WAMs without modifying action generation.

---

## Frequently Asked Questions (FAQ)

${faqBlock}
`;
}
