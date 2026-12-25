import type { BillingCycle } from "../lib/catalog";

export interface ComparePair { slug: string; title: string; focus: string; }
export interface BudgetScenario { slug: string; title: string; persona: string; members: number; locations: number; cycle: BillingCycle; }
export interface GuideMeta { slug: string; publishedDate: string; titleEn: string; titleZh: string; summaryEn: string; summaryZh: string; }

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "gymdesk-vs-pushpress", title: "Gymdesk vs PushPress", focus: "Member-band flat pricing vs free starter with transaction-rate tiers." },
  { slug: "gymdesk-vs-gymmaster", title: "Gymdesk vs GymMaster", focus: "All-in-one flat member bands vs per-site 24/7 access pricing." },
  { slug: "gymdesk-vs-rhinofit", title: "Gymdesk vs RhinoFit", focus: "30-day trial flat gym tiers vs $0 starter and $57 standard plan." },
  { slug: "gymdesk-vs-wellnessliving", title: "Gymdesk vs WellnessLiving", focus: "Included website & unlimited staff vs staff-limited starter tier." },
  { slug: "gymdesk-vs-pike13", title: "Gymdesk vs Pike13", focus: "Member-count billing vs multi-location studio tier plans." },
  { slug: "pushpress-vs-gymmaster", title: "PushPress vs GymMaster", focus: "Free-to-Pro credit-card rate trade-off vs per-site member bands." },
  { slug: "pushpress-vs-rhinofit", title: "PushPress vs RhinoFit", focus: "Free starter transaction math vs qualifying $0 martial arts/gym plan." },
  { slug: "pushpress-vs-wellnessliving", title: "PushPress vs WellnessLiving", focus: "Core gym operations vs boutique class apps and white-label tiers." },
  { slug: "pushpress-vs-fitdegree", title: "PushPress vs fitDEGREE", focus: "Single-gym Pro/Max fees vs $250 base + $150 extra-location pricing." },
  { slug: "gymmaster-vs-fitdegree", title: "GymMaster vs fitDEGREE", focus: "Per-location member bands vs flat base plus $150 extra locations." },
  { slug: "gymmaster-vs-pike13", title: "GymMaster vs Pike13", focus: "24/7 door-access gym model vs multi-site academy scheduling." },
  { slug: "teamup-vs-arketa", title: "TeamUp vs Arketa", focus: "Active-customer band pricing vs $59 Lite plus transaction fees." },
  { slug: "teamup-vs-punchpass", title: "TeamUp vs Punchpass", focus: "0–100 customer band vs simple $59/$99/$149 studio passes." },
  { slug: "teamup-vs-offeringtree", title: "TeamUp vs OfferingTree", focus: "Growing studio scheduling vs $26 solo yoga instructor plans." },
  { slug: "teamup-vs-fitli", title: "TeamUp vs Fitli", focus: "Customer-count bands vs staff-seat tiers from $49 to $149/mo." },
  { slug: "arketa-vs-heymarvelous", title: "Arketa vs Marvelous", focus: "Transaction-fee studio platform vs zero-revenue-fee creator suites." },
  { slug: "arketa-vs-punchpass", title: "Arketa vs Punchpass", focus: "Add-on marketing suite vs transparent all-included class passes." },
  { slug: "offeringtree-vs-heymarvelous", title: "OfferingTree vs Marvelous", focus: "Solo yoga booking from $26/mo vs livestream creator suites." },
  { slug: "offeringtree-vs-punchpass", title: "OfferingTree vs Punchpass", focus: "Individual teacher plan vs annual-discount studio pass tiers." },
  { slug: "punchpass-vs-fitli", title: "Punchpass vs Fitli", focus: "Fixed $59–$149 studio plans vs user-seat tiers at $49–$149/mo." },
  { slug: "sparkmembership-vs-gymdesk", title: "Spark Membership vs Gymdesk", focus: "$199 flat unlimited martial arts students vs member-band tiers." },
  { slug: "sparkmembership-vs-rhinofit", title: "Spark Membership vs RhinoFit", focus: "All-inclusive dojo suite vs $57 standard belt-tracking plan." },
  { slug: "truecoach-vs-everfit", title: "TrueCoach vs Everfit", focus: "Annual-discount coaching tiers vs Forever Free 5-client starter." },
  { slug: "truecoach-vs-ptdistinction", title: "TrueCoach vs PT Distinction", focus: "5/20-client coaching plans vs per-extra-client overage billing." },
  { slug: "truecoach-vs-trainerize", title: "TrueCoach vs ABC Trainerize", focus: "Simpler 5/20-client bundles vs wide 2-to-1,000+ client seat ladders." },
  { slug: "everfit-vs-ptdistinction", title: "Everfit vs PT Distinction", focus: "Free 5-client launch vs $19.90 Basic with $6/extra client fees." },
  { slug: "everfit-vs-fitbudd", title: "Everfit vs FitBudd", focus: "Free coaching tier vs branded app tiers plus per-client overages." },
  { slug: "mypthub-vs-fitbudd", title: "My PT Hub vs FitBudd", focus: "$95 one-time branded app option vs $149/mo branded tier + $75 setup." },
  { slug: "superset-vs-trainerfu", title: "Superset vs Trainerfu", focus: "25-client Pro & $249/loc Business vs $29 starter + $75 app add-on." },
  { slug: "opengym-oss-vs-easyappointments", title: "openGym vs Easy!Appointments", focus: "AGPL-3.0 self-hosted gym suite vs GPL-3.0 appointment scheduler." },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "solo-online-coach", title: "Solo Online Coach (5 clients)", persona: "Independent coach running a small digital roster", members: 5, locations: 1, cycle: "annual" },
  { slug: "solo-online-coach-monthly", title: "Solo Online Coach (Monthly)", persona: "Month-to-month flexibility for a new online trainer", members: 5, locations: 1, cycle: "monthly" },
  { slug: "pt-roster-twenty", title: "Growing PT Roster (20 clients)", persona: "Full-time personal trainer managing 20 active clients", members: 20, locations: 1, cycle: "annual" },
  { slug: "pt-roster-fifty", title: "Established Online Coach (50 clients)", persona: "High-retention coach scaling digital programming", members: 50, locations: 1, cycle: "annual" },
  { slug: "solo-yoga-teacher", title: "Solo Yoga Instructor", persona: "Independent teacher selling drop-ins and video replays", members: 40, locations: 1, cycle: "annual" },
  { slug: "micro-gym-fifty", title: "Micro Gym (<=50 members)", persona: "Garage or boutique strength gym under 50 members", members: 50, locations: 1, cycle: "annual" },
  { slug: "micro-gym-monthly", title: "Micro Gym (Monthly)", persona: "New strength space comparing month-to-month terms", members: 50, locations: 1, cycle: "monthly" },
  { slug: "small-studio-hundred", title: "Small Fitness Studio (100 members)", persona: "Neighborhood Pilates, barre, or yoga studio", members: 100, locations: 1, cycle: "annual" },
  { slug: "baseline-gym-120", title: "Single-Site Gym (120 members)", persona: "Default baseline club balancing classes and open gym", members: 120, locations: 1, cycle: "annual" },
  { slug: "baseline-gym-monthly", title: "Single-Site Gym (Monthly)", persona: "Baseline 120-member club with no annual commitment", members: 120, locations: 1, cycle: "monthly" },
  { slug: "dojo-martial-arts-150", title: "Martial Arts Dojo (150 students)", persona: "Karate, BJJ, or taekwondo academy tracking belts", members: 150, locations: 1, cycle: "annual" },
  { slug: "crossfit-box-200", title: "Functional Gym / Box (200 members)", persona: "Group conditioning gym with coaches and POS", members: 200, locations: 1, cycle: "annual" },
  { slug: "large-dojo-300", title: "Large Dojo (300 students)", persona: "Flat-rate school avoiding per-student fee creep", members: 300, locations: 1, cycle: "annual" },
  { slug: "community-club-400", title: "Community Gym (400 members)", persona: "Mid-size facility hitting upper member-band tiers", members: 400, locations: 1, cycle: "annual" },
  { slug: "two-site-yoga", title: "Two-Location Yoga Brand", persona: "Regional yoga collective operating two studios", members: 250, locations: 2, cycle: "annual" },
  { slug: "two-site-yoga-monthly", title: "Two-Location Yoga (Monthly)", persona: "Two-site studio checking monthly expansion cost", members: 250, locations: 2, cycle: "monthly" },
  { slug: "three-site-gym", title: "Three-Location Gym Group", persona: "Growing operator comparing per-site vs base+site fees", members: 450, locations: 3, cycle: "annual" },
  { slug: "three-site-dojo", title: "Three-Location Martial Arts Group", persona: "Multi-school operator centralizing waivers and billing", members: 600, locations: 3, cycle: "annual" },
  { slug: "five-site-fitness", title: "Five-Location Fitness Operator", persona: "Multi-city gym brand evaluating per-site scaling", members: 900, locations: 5, cycle: "annual" },
  { slug: "five-site-monthly", title: "Five-Location Fitness (Monthly)", persona: "Five-site operator testing monthly multi-site fees", members: 900, locations: 5, cycle: "monthly" },
  { slug: "eight-site-franchise", title: "Eight-Location Regional Chain", persona: "Emerging franchise budgeting across eight clubs", members: 1600, locations: 8, cycle: "annual" },
  { slug: "ten-site-health-club", title: "Ten-Location Health Club", persona: "Large multi-site network consolidating scheduling", members: 2500, locations: 10, cycle: "annual" },
  { slug: "hybrid-coaching-gym", title: "Hybrid Gym + Online Coaching", persona: "Strength gym pairing in-person and remote clients", members: 180, locations: 1, cycle: "annual" },
  { slug: "oss-self-hosted-club", title: "Self-Hosted Open-Source Club", persona: "Technical gym team running clean-SPDX OSS tools", members: 150, locations: 1, cycle: "annual" },
];

export const GUIDES: GuideMeta[] = [
  { slug: "gym-and-studio-software-pricing-2026", publishedDate: "2026-12-25", titleEn: "2026 Gym & Studio Management Software Pricing Guide", titleZh: "2026 健身房与工作室管理软件定价指南", summaryEn: "Compare Gymdesk, PushPress, GymMaster, RhinoFit, WellnessLiving, Pike13, and fitDEGREE across 1–5 locations and member tiers.", summaryZh: "按 1 至 5 家门店及不同会员规模对比 Gymdesk、PushPress、GymMaster、RhinoFit、WellnessLiving、Pike13 与 fitDEGREE。" },
  { slug: "personal-training-coaching-fees-2026", publishedDate: "2026-12-25", titleEn: "Personal Training & Online Coaching Software Fees (2026)", titleZh: "2026 私教与线上健身辅导软件费用对比", summaryEn: "Break down TrueCoach, Everfit, PT Distinction, My PT Hub, FitBudd, Superset, Trainerfu, and ABC Trainerize client tiers and app add-ons.", summaryZh: "拆解 TrueCoach、Everfit、PT Distinction、My PT Hub、FitBudd、Superset、Trainerfu 与 ABC Trainerize 的学员档位及定制应用费。" },
  { slug: "martial-arts-and-boutique-booking-pricing-2026", publishedDate: "2026-12-25", titleEn: "Martial Arts & Boutique Studio Booking Pricing (2026)", titleZh: "2026 武馆与精品瑜伽工作室预约软件定价对比", summaryEn: "Analyze Spark Membership flat unlimited-student billing against TeamUp, Arketa, OfferingTree, Marvelous, Punchpass, and Fitli.", summaryZh: "分析 Spark Membership 无限学员一口价与 TeamUp、Arketa、OfferingTree、Marvelous、Punchpass 及 Fitli 的收费差异。" },
  { slug: "open-source-gym-workout-and-club-audit-2026", publishedDate: "2026-12-25", titleEn: "2026 Open-Source Gym, Workout & Club License Audit", titleZh: "2026 开源健身、训练记录与俱乐部系统许可证核查", summaryEn: "Audit 14 active clean-SPDX GitHub repositories totaling 55,426 stars alongside 4 excluded repos lacking unambiguous SPDX licenses.", summaryZh: "核查 14 个活跃且 SPDX 许可证清晰的 GitHub 仓库，并列明 4 个因许可不明确而排除的项目及 4 个预览缺失未入库项。" },
];
