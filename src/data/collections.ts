export interface ComparePair {
  slug: string;
  a: string;
  b: string;
  title: string;
}

export interface BudgetScenario {
  slug: string;
  title: string;
  summary: string;
  endpoints: number;
  tb: number;
  seats: number;
  cycle: "annual" | "monthly";
}

export interface GuideMeta {
  slug: string;
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
}

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "backblaze-backup-vs-crashplan", a: "backblaze-backup", b: "crashplan", title: "Backblaze vs CrashPlan: Unlimited workstation backup vs annual seat" },
  { slug: "backblaze-backup-vs-idrive", a: "backblaze-backup", b: "idrive", title: "Backblaze vs IDrive: Per-device flat rate vs pooled TB tiers" },
  { slug: "crashplan-vs-idrive", a: "crashplan", b: "idrive", title: "CrashPlan vs IDrive: Laptop-first vs multi-device pooled storage" },
  { slug: "backblaze-backup-vs-sync-com", a: "backblaze-backup", b: "sync-com", title: "Backblaze vs Sync.com: Endpoint archive vs encrypted team seats" },
  { slug: "cometbackup-vs-wasabi-cloud", a: "cometbackup", b: "wasabi-cloud", title: "Comet Backup vs Wasabi: MSP console + devices vs raw TB storage" },
  { slug: "cometbackup-vs-backblaze-backup", a: "cometbackup", b: "backblaze-backup", title: "Comet Backup vs Backblaze: Console base + device vs flat per PC" },
  { slug: "idrive-vs-wasabi-cloud", a: "idrive", b: "wasabi-cloud", title: "IDrive vs Wasabi: Bundled backup software vs hot object storage" },
  { slug: "rewind-vs-cloudally", a: "rewind", b: "cloudally", title: "Rewind vs CloudAlly: SaaS app protection vs MSP per-seat bundles" },
  { slug: "rewind-vs-probackup", a: "rewind", b: "probackup", title: "Rewind vs Pro Backup: Per-user pricing vs flat small-team tiers" },
  { slug: "cloudally-vs-probackup", a: "cloudally", b: "probackup", title: "CloudAlly vs Pro Backup: Seat scaling vs fixed SaaS plan" },
  { slug: "blogvault-vs-jetpack-vaultpress", a: "blogvault", b: "jetpack-vaultpress", title: "BlogVault vs Jetpack VaultPress: Annual WordPress backup costs" },
  { slug: "blogvault-vs-managewp", a: "blogvault", b: "managewp", title: "BlogVault vs ManageWP: Dedicated $8.25/mo vs $2/site add-on" },
  { slug: "jetpack-vaultpress-vs-managewp", a: "jetpack-vaultpress", b: "managewp", title: "Jetpack vs ManageWP: Promo renewal jump vs agency per-site" },
  { slug: "simplebackups-vs-ottowork", a: "simplebackups", b: "ottowork", title: "SimpleBackups vs Ottomatik: Modular job packs vs flat DB jobs" },
  { slug: "sqlbackupandftp-vs-ottowork", a: "sqlbackupandftp", b: "ottowork", title: "SQLBackupAndFTP vs Ottomatik: Windows SQL vs cloud server dumps" },
  { slug: "sqlbackupandftp-vs-simplebackups", a: "sqlbackupandftp", b: "simplebackups", title: "SQLBackupAndFTP vs SimpleBackups: DB license vs storage jobs" },
  { slug: "restic-oss-vs-kopia-oss", a: "restic-oss", b: "kopia-oss", title: "Restic vs Kopia: BSD-2-Clause vs Apache-2.0 deduplicating CLI" },
  { slug: "restic-oss-vs-rustic-oss", a: "restic-oss", b: "rustic-oss", title: "Restic vs Rustic: Go original vs Rust-compatible backup engine" },
  { slug: "rclone-oss-vs-syncthing-oss", a: "rclone-oss", b: "syncthing-oss", title: "Rclone vs Syncthing: Cloud sync MIT vs peer-to-peer MPL-2.0" },
  { slug: "kopia-oss-vs-rclone-oss", a: "kopia-oss", b: "rclone-oss", title: "Kopia vs Rclone: Snapshot repository vs object-storage transport" },
  { slug: "borgmatic-oss-vs-vorta-oss", a: "borgmatic-oss", b: "vorta-oss", title: "Borgmatic vs Vorta: Declarative CLI wrapper vs desktop GUI" },
  { slug: "velero-oss-vs-cnpg-oss", a: "velero-oss", b: "cnpg-oss", title: "Velero vs CloudNativePG: Cluster backups vs Kubernetes Postgres" },
  { slug: "litestream-oss-vs-litefs-oss", a: "litestream-oss", b: "litefs-oss", title: "Litestream vs LiteFS: Active SQLite replication vs archived FUSE" },
  { slug: "barman-oss-vs-pgbouncer-dump", a: "barman-oss", b: "pgbouncer-dump", title: "Barman vs Postgresus: Enterprise WAL manager vs modern dump UI" },
  { slug: "mydumper-oss-vs-dbbackup-go", a: "mydumper-oss", b: "dbbackup-go", title: "mydumper vs gobackup: Parallel MySQL dumps vs multi-DB scheduler" },
  { slug: "vitess-oss-vs-rqlite-oss", a: "vitess-oss", b: "rqlite-oss", title: "Vitess vs rqlite: Sharded MySQL snapshots vs replicated SQLite" },
  { slug: "fogproject-oss-vs-velero-oss", a: "fogproject-oss", b: "velero-oss", title: "FOG Project vs Velero: Bare-metal imaging vs Kubernetes DR" },
  { slug: "veeam-vs-nakivo", a: "veeam", b: "nakivo", title: "Veeam vs NAKIVO: Quote-tier VM & M365 protection evaluation" },
  { slug: "aws-backup-vs-azure-backup", a: "aws-backup", b: "azure-backup", title: "AWS Backup vs Azure Backup: Hyperscaler vault pricing factors" },
  { slug: "zerto-vs-drvaas-aws", a: "zerto", b: "drvaas-aws", title: "Zerto vs AWS Elastic DR: Continuous replication vs cloud failover" },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "solo-laptop-1ep-1tb", title: "Solo workstation (1 device · 1 TB)", summary: "Individual freelancer comparing unlimited laptop backup vs raw TB storage.", endpoints: 1, tb: 1, seats: 1, cycle: "annual" },
  { slug: "freelance-studio-5ep-2tb", title: "Tiny studio (5 devices · 2 TB · 5 seats)", summary: "Five workstations with shared SaaS workspace protection.", endpoints: 5, tb: 2, seats: 5, cycle: "annual" },
  { slug: "startup-10ep-3tb-annual", title: "Early startup (10 devices · 3 TB · 15 seats)", summary: "Seed-stage team protecting laptops and cloud productivity suites.", endpoints: 10, tb: 3, seats: 15, cycle: "annual" },
  { slug: "startup-10ep-3tb-monthly", title: "Early startup monthly (10 dev · 3 TB · 15 seats)", summary: "Month-to-month comparison without annual prepayment.", endpoints: 10, tb: 3, seats: 15, cycle: "monthly" },
  { slug: "smb-25ep-5tb-annual", title: "Core SMB (25 devices · 5 TB · 50 seats)", summary: "Default IT benchmark across endpoint, TB target, and M365 seats.", endpoints: 25, tb: 5, seats: 50, cycle: "annual" },
  { slug: "smb-25ep-5tb-monthly", title: "Core SMB monthly (25 dev · 5 TB · 50 seats)", summary: "Flexible monthly renewal impact at standard SMB scale.", endpoints: 25, tb: 5, seats: 50, cycle: "monthly" },
  { slug: "agency-50ep-10tb-annual", title: "Agency fleet (50 devices · 10 TB · 60 seats)", summary: "Creative or web agency combining endpoint and WordPress site backups.", endpoints: 50, tb: 10, seats: 60, cycle: "annual" },
  { slug: "wp-agency-100sites", title: "WordPress agency (100 sites · 2 TB)", summary: "Comparing dedicated per-site rates against bulk backup add-ons.", endpoints: 100, tb: 2, seats: 10, cycle: "annual" },
  { slug: "msp-starter-40ep-12tb", title: "Starter MSP (40 devices · 12 TB · 75 seats)", summary: "Entry managed service provider balancing console base fees and TB cost.", endpoints: 40, tb: 12, seats: 75, cycle: "annual" },
  { slug: "msp-growth-150ep-40tb", title: "Growth MSP (150 devices · 40 TB · 250 seats)", summary: "Multi-client fleet testing per-endpoint vs pooled storage math.", endpoints: 150, tb: 40, seats: 250, cycle: "annual" },
  { slug: "msp-scale-500ep-100tb", title: "Large MSP (500 devices · 100 TB · 600 seats)", summary: "High-volume fleet where $2 vs $8 per endpoint separates budgets sharply.", endpoints: 500, tb: 100, seats: 600, cycle: "annual" },
  { slug: "heavy-storage-5ep-50tb", title: "Media vault (5 servers · 50 TB)", summary: "High-terabyte video or archive workload dominated by per-TB rates.", endpoints: 5, tb: 50, seats: 10, cycle: "annual" },
  { slug: "cold-archive-2ep-200tb", title: "Archive pool (2 servers · 200 TB)", summary: "Long-retention object storage comparison vs bundled backup software.", endpoints: 2, tb: 200, seats: 5, cycle: "annual" },
  { slug: "m365-heavy-20ep-200seats", title: "Remote org (20 dev · 3 TB · 200 seats)", summary: "SaaS-first company dominated by Microsoft 365 / Workspace seat fees.", endpoints: 20, tb: 3, seats: 200, cycle: "annual" },
  { slug: "m365-enterprise-100ep-500seats", title: "Enterprise SaaS (100 dev · 15 TB · 500 seats)", summary: "Large seat-based backup spend across collaboration suites.", endpoints: 100, tb: 15, seats: 500, cycle: "annual" },
  { slug: "db-ops-8servers-4tb", title: "Database team (8 servers · 4 TB)", summary: "Automated SQL/Postgres dump scheduling vs open-source tools.", endpoints: 8, tb: 4, seats: 10, cycle: "annual" },
  { slug: "db-scale-30servers-25tb", title: "Multi-tenant SaaS DB (30 DBs · 25 TB)", summary: "Evaluating self-hosted Restic/WAL tooling vs managed backup tiers.", endpoints: 30, tb: 25, seats: 25, cycle: "annual" },
  { slug: "healthcare-clinic-35ep", title: "Clinic IT (35 devices · 6 TB · 45 seats)", summary: "Reference cost estimate only (verify compliance contracts separately).", endpoints: 35, tb: 6, seats: 45, cycle: "annual" },
  { slug: "law-firm-60ep-8tb", title: "Law firm IT (60 devices · 8 TB · 80 seats)", summary: "Workstation and email seat budgeting for regulated document workflows.", endpoints: 60, tb: 8, seats: 80, cycle: "annual" },
  { slug: "accounting-75ep-120seats", title: "CPA firm (75 devices · 10 TB · 120 seats)", summary: "Tax-season workstation protection and cloud office retention budgeting.", endpoints: 75, tb: 10, seats: 120, cycle: "annual" },
  { slug: "school-district-250ep", title: "School IT (250 devices · 30 TB · 400 seats)", summary: "High device and seat count sensitive to annual discounts.", endpoints: 250, tb: 30, seats: 400, cycle: "annual" },
  { slug: "branch-offices-80ep-20tb", title: "Multi-branch SMB (80 devices · 20 TB · 100 seats)", summary: "Distributed office workstations paired with central cloud storage.", endpoints: 80, tb: 20, seats: 100, cycle: "monthly" },
  { slug: "dr-readiness-20ep-30tb", title: "DR planning (20 servers · 30 TB · 40 seats)", summary: "Baseline backup software budget prior to DRaaS failover compute.", endpoints: 20, tb: 30, seats: 40, cycle: "annual" },
  { slug: "zero-license-oss-eval", title: "OSS baseline (100 devices · 25 TB)", summary: "Zero software license benchmark using self-hosted SPDX repositories.", endpoints: 100, tb: 25, seats: 0, cycle: "annual" },
];

export const GUIDES: GuideMeta[] = [
  {
    slug: "endpoint-and-server-backup-pricing-2026",
    titleEn: "2026 Endpoint, Server & Cloud Storage Backup Pricing Guide",
    titleZh: "2026 年端点、服务器与云存储备份定价采购指南",
    summaryEn: "Compare per-device, pooled TB, and MSP console backup rates including Backblaze, IDrive, CrashPlan, Sync.com, Comet Backup, and Wasabi.",
    summaryZh: "对比按设备、按容量池与 MSP 控制台计费的公开单价及不同规模月费变化。",
  },
  {
    slug: "saas-m365-and-workspace-backup-costs-2026",
    titleEn: "2026 SaaS, Microsoft 365 & WordPress Backup Cost Analysis",
    titleZh: "2026 年 SaaS、M365 与 WordPress 备份成本分析",
    summaryEn: "Break down per-seat SaaS protection, flat team tiers, and WordPress site backup renewals across 7 verified rate cards.",
    summaryZh: "拆解 7 套已核验 SaaS 席位保护、团队固定档位与站点备份续费价格差异。",
  },
  {
    slug: "database-backup-and-draas-recovery-pricing-2026",
    titleEn: "2026 Database Backup & Disaster Recovery Pricing Factors",
    titleZh: "2026 年数据库备份与灾备恢复费用评估指南",
    summaryEn: "Evaluating database dump licensing, modular job pricing, quote-only DRaaS RPO/RTO trade-offs, and hidden restore egress fees.",
    summaryZh: "分析数据库备份许可、任务包计费、灾备演练询价要素与恢复流量费用风险。",
  },
  {
    slug: "open-source-backup-tools-spdx-audit-2026",
    titleEn: "2026 Open-Source Backup & Recovery Tools SPDX License Audit",
    titleZh: "2026 年开源备份与恢复工具 SPDX 许可核查清单",
    summaryEn: "Complete audit of all 20 verified clean-SPDX GitHub backup repositories including live star counts, archive status, and license rules.",
    summaryZh: "完整盘点 20 个已核验开源备份仓库的协议类型、最新星标、归档状态与维护时间。",
  },
];
