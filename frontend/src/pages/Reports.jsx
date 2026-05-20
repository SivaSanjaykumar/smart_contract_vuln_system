import { useState } from "react";
import {
  FileText, Download, Search, Filter, Calendar,
  ChevronRight, ExternalLink, Shield, AlertTriangle,
  ShieldCheck, Clock, TrendingUp, CheckCircle2, XCircle,
  BarChart2, Eye
} from "lucide-react";

/* ─── Design tokens ─── */
const T = {
  bgPrimary: "#0A0E1A",
  bgCard:    "#0F1629",
  bgDeep:    "#080C18",
  accent:    "#00F5D4",
  accent2:   "#7B61FF",
  accent3:   "#FF5470",
  warn:      "#FFB84C",
  textPrimary: "#F0F4FF",
  textMuted:   "#8892A4",
  border:    "rgba(0,245,212,0.12)",
};

/* ─── Mock report data ─── */
const REPORTS = [
  {
    id: "RPT-001",
    contract:  "VulnerableVault.sol",
    address:   "0x3f4A...b2C1",
    chain:     "Ethereum",
    date:      "2024-12-10",
    time:      "14:32",
    risk:      "CRITICAL",
    score:     9.1,
    critical:  2, high: 4, medium: 7, low: 3,
    linesScanned: 412,
    scanDuration: "1.24s",
    status:    "unresolved",
    tags:      ["reentrancy", "access-control"],
  },
  {
    id: "RPT-002",
    contract:  "TokenSwapV2.sol",
    address:   "0x7e2C...Df04",
    chain:     "Polygon",
    date:      "2024-12-09",
    time:      "09:18",
    risk:      "HIGH",
    score:     7.5,
    critical:  0, high: 3, medium: 5, low: 2,
    linesScanned: 689,
    scanDuration: "2.08s",
    status:    "in-review",
    tags:      ["overflow", "frontrun"],
  },
  {
    id: "RPT-003",
    contract:  "GovernanceProxy.sol",
    address:   "0xA1b2...9Fd3",
    chain:     "Ethereum",
    date:      "2024-12-08",
    time:      "17:45",
    risk:      "HIGH",
    score:     7.2,
    critical:  0, high: 2, medium: 6, low: 5,
    linesScanned: 934,
    scanDuration: "3.11s",
    status:    "resolved",
    tags:      ["delegatecall", "timestamp"],
  },
  {
    id: "RPT-004",
    contract:  "StakingRewards.sol",
    address:   "0x9cB1...2a55",
    chain:     "BSC",
    date:      "2024-12-07",
    time:      "11:22",
    risk:      "MEDIUM",
    score:     5.4,
    critical:  0, high: 0, medium: 4, low: 6,
    linesScanned: 521,
    scanDuration: "1.67s",
    status:    "resolved",
    tags:      ["access-control", "tx.origin"],
  },
  {
    id: "RPT-005",
    contract:  "NFTMarketplace.sol",
    address:   "0x1dA9...B3e6",
    chain:     "Ethereum",
    date:      "2024-12-06",
    time:      "08:50",
    risk:      "MEDIUM",
    score:     4.9,
    critical:  0, high: 1, medium: 3, low: 4,
    linesScanned: 1104,
    scanDuration: "3.92s",
    status:    "in-review",
    tags:      ["reentrancy", "overflow"],
  },
  {
    id: "RPT-006",
    contract:  "SimpleERC20.sol",
    address:   "0x88Dc...F1a2",
    chain:     "Arbitrum",
    date:      "2024-12-05",
    time:      "16:10",
    risk:      "LOW",
    score:     1.8,
    critical:  0, high: 0, medium: 0, low: 2,
    linesScanned: 178,
    scanDuration: "0.44s",
    status:    "resolved",
    tags:      ["pragma"],
  },
];

const CHAINS   = ["All", "Ethereum", "Polygon", "BSC", "Arbitrum"];
const RISKS    = ["All", "CRITICAL", "HIGH", "MEDIUM", "LOW"];
const STATUSES = ["All", "unresolved", "in-review", "resolved"];

const riskMeta = {
  CRITICAL: { bg: "rgba(255,84,112,0.1)",  text: "#FF5470", border: "rgba(255,84,112,0.2)"  },
  HIGH:     { bg: "rgba(255,184,76,0.1)",  text: "#FFB84C", border: "rgba(255,184,76,0.2)"  },
  MEDIUM:   { bg: "rgba(123,97,255,0.1)",  text: "#7B61FF", border: "rgba(123,97,255,0.2)"  },
  LOW:      { bg: "rgba(0,245,212,0.08)",  text: "#00F5D4", border: "rgba(0,245,212,0.15)"  },
};

const statusMeta = {
  unresolved: { bg: "rgba(255,84,112,0.08)",  text: "#FF5470", label: "Unresolved" },
  "in-review":{ bg: "rgba(255,184,76,0.08)",  text: "#FFB84C", label: "In Review"  },
  resolved:   { bg: "rgba(0,245,212,0.08)",   text: "#00F5D4", label: "Resolved"   },
};

/* ─── Sub-components ─── */
function RiskBadge({ level }) {
  const m = riskMeta[level] || riskMeta.LOW;
  return (
    <span className="text-[10px] font-black font-mono px-2 py-0.5 rounded" style={{ background: m.bg, color: m.text, border: `1px solid ${m.border}` }}>
      {level}
    </span>
  );
}

function StatusPill({ status }) {
  const m = statusMeta[status];
  const Icon = status === "resolved" ? CheckCircle2 : status === "unresolved" ? XCircle : Clock;
  return (
    <span className="flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full" style={{ background: m.bg, color: m.text }}>
      <Icon size={9} /> {m.label}
    </span>
  );
}

function SummaryCard({ label, value, sub, icon: Icon, color }) {
  return (
    <div className="rounded-xl p-4" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: T.textMuted }}>{label}</span>
        <Icon size={14} style={{ color, opacity: 0.6 }} />
      </div>
      <div className="text-2xl font-black font-mono" style={{ color }}>{value}</div>
      {sub && <div className="text-xs mt-1 font-mono" style={{ color: T.textMuted }}>{sub}</div>}
    </div>
  );
}

function ReportDetailPanel({ report, onClose }) {
  const findingTypes = [
    { label: "Critical", count: report.critical, color: T.accent3 },
    { label: "High",     count: report.high,     color: T.warn    },
    { label: "Medium",   count: report.medium,   color: T.accent2 },
    { label: "Low",      count: report.low,       color: T.accent  },
  ];
  const total = report.critical + report.high + report.medium + report.low;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        className="ml-auto h-full w-full max-w-xl overflow-y-auto flex flex-col gap-0"
        style={{ background: "#0D1526", borderLeft: `1px solid ${T.border}` }}
        onClick={e => e.stopPropagation()}
      >
        {/* Panel header */}
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 z-10" style={{ background: "#0D1526", borderBottom: `1px solid ${T.border}` }}>
          <div>
            <div className="text-xs font-mono mb-1" style={{ color: T.textMuted }}>{report.id}</div>
            <div className="font-black text-lg">{report.contract}</div>
          </div>
          <div className="flex gap-2 items-center">
            <button
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold"
              style={{ background: `rgba(0,245,212,0.08)`, color: T.accent, border: `1px solid rgba(0,245,212,0.2)` }}
            >
              <Download size={11} /> Export PDF
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-sm"
              style={{ background: "rgba(255,255,255,0.04)", color: T.textMuted }}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-5">

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Contract",  report.contract],
              ["Address",   report.address],
              ["Chain",     report.chain],
              ["Scan Date", `${report.date} ${report.time}`],
              ["Lines",     report.linesScanned.toLocaleString()],
              ["Duration",  report.scanDuration],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${T.border}` }}>
                <div className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: T.textMuted }}>{k}</div>
                <div className="text-xs font-mono font-semibold truncate">{v}</div>
              </div>
            ))}
          </div>

          {/* Risk score */}
          <div className="rounded-xl p-5 flex items-center gap-5" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>
            <div className="text-center">
              <div className="text-4xl font-black font-mono" style={{ color: riskMeta[report.risk].text }}>{report.score}</div>
              <div className="text-xs mt-1" style={{ color: T.textMuted }}>Risk Score</div>
            </div>
            <div className="flex-1">
              <RiskBadge level={report.risk} />
              <div className="mt-3 flex flex-col gap-2">
                {findingTypes.map(f => (
                  <div key={f.label} className="flex items-center gap-2">
                    <span className="text-xs w-12" style={{ color: T.textMuted }}>{f.label}</span>
                    <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                      {total > 0 && <div className="h-1.5 rounded-full transition-all" style={{ width: `${(f.count / total) * 100}%`, background: f.color }} />}
                    </div>
                    <span className="text-xs font-mono font-bold w-5 text-right" style={{ color: f.color }}>{f.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Status + tags */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <StatusPill status={report.status} />
              <div className="flex gap-1.5 flex-wrap">
                {report.tags.map(t => (
                  <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded-full" style={{ background: `rgba(123,97,255,0.1)`, color: T.accent2, border: `1px solid rgba(123,97,255,0.15)` }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              className="py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
              style={{ background: `rgba(0,245,212,0.08)`, color: T.accent, border: `1px solid rgba(0,245,212,0.2)` }}
            >
              <Eye size={13} /> View Full Audit
            </button>
            <button
              className="py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
              style={{ background: "rgba(255,255,255,0.04)", color: T.textMuted, border: `1px solid ${T.border}` }}
            >
              <ExternalLink size={13} /> Open on Etherscan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Reports page ─── */
export default function Reports() {
  const [search,   setSearch]   = useState("");
  const [chain,    setChain]    = useState("All");
  const [risk,     setRisk]     = useState("All");
  const [status,   setStatus]   = useState("All");
  const [selected, setSelected] = useState(null);
  const [sortBy,   setSortBy]   = useState("date");

  const filtered = REPORTS
    .filter(r => {
      if (search && !r.contract.toLowerCase().includes(search.toLowerCase()) && !r.address.toLowerCase().includes(search.toLowerCase())) return false;
      if (chain  !== "All" && r.chain  !== chain)  return false;
      if (risk   !== "All" && r.risk   !== risk)   return false;
      if (status !== "All" && r.status !== status) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "date")  return new Date(b.date) - new Date(a.date);
      if (sortBy === "score") return b.score - a.score;
      if (sortBy === "name")  return a.contract.localeCompare(b.contract);
      return 0;
    });

  const totalFindings = REPORTS.reduce((s, r) => s + r.critical + r.high + r.medium + r.low, 0);
  const criticalCount = REPORTS.reduce((s, r) => s + r.critical, 0);
  const resolvedCount = REPORTS.filter(r => r.status === "resolved").length;
  const avgScore      = (REPORTS.reduce((s, r) => s + r.score, 0) / REPORTS.length).toFixed(1);

  return (
    <div className="flex flex-col gap-5 p-6 min-h-screen" style={{ background: T.bgPrimary, color: T.textPrimary }}>

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Audit Reports</h1>
          <p className="text-sm mt-0.5" style={{ color: T.textMuted }}>
            {REPORTS.length} reports · {resolvedCount} resolved
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold"
          style={{ background: `rgba(0,245,212,0.1)`, border: `1px solid rgba(0,245,212,0.25)`, color: T.accent }}
        >
          <Download size={13} /> Export All
        </button>
      </div>

      {/* ── Summary cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryCard label="Total Reports"    value={REPORTS.length}  sub="all time"           icon={FileText}    color={T.accent}  />
        <SummaryCard label="Total Findings"   value={totalFindings}   sub={`${criticalCount} critical`} icon={AlertTriangle} color={T.accent3} />
        <SummaryCard label="Avg Risk Score"   value={avgScore}        sub="out of 10"          icon={BarChart2}   color={T.warn}    />
        <SummaryCard label="Resolved"         value={resolvedCount}   sub={`${REPORTS.length - resolvedCount} remaining`} icon={ShieldCheck} color={T.accent2} />
      </div>

      {/* ── Filters ── */}
      <div className="rounded-xl p-4 flex flex-wrap items-center gap-3" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>

        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: T.textMuted }} />
          <input
            className="w-full pl-8 pr-3 py-2 rounded-lg text-sm font-mono outline-none"
            placeholder="Search contracts..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ background: T.bgDeep, border: `1px solid ${T.border}`, color: T.textPrimary, caretColor: T.accent }}
            onFocus={e => e.target.style.borderColor = "rgba(0,245,212,0.4)"}
            onBlur={e => e.target.style.borderColor = T.border}
          />
        </div>

        {/* Filter dropdowns */}
        {[["Chain", chain, setChain, CHAINS], ["Risk", risk, setRisk, RISKS], ["Status", status, setStatus, STATUSES]].map(([label, val, setter, opts]) => (
          <div key={label} className="relative">
            <select
              value={val}
              onChange={e => setter(e.target.value)}
              className="appearance-none pl-3 pr-7 py-2 rounded-lg text-sm font-mono outline-none cursor-pointer"
              style={{ background: T.bgDeep, border: `1px solid ${T.border}`, color: val === "All" ? T.textMuted : T.textPrimary }}
            >
              {opts.map(o => <option key={o}>{o}</option>)}
            </select>
            <ChevronRight size={10} className="absolute right-2 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" style={{ color: T.textMuted }} />
          </div>
        ))}

        {/* Sort */}
        <div className="flex items-center gap-1 ml-auto text-xs" style={{ color: T.textMuted }}>
          <Filter size={11} />
          <span>Sort:</span>
          {["date", "score", "name"].map(s => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              className="px-2 py-1 rounded capitalize font-mono"
              style={sortBy === s
                ? { background: `rgba(0,245,212,0.1)`, color: T.accent }
                : { color: T.textMuted }
              }
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* ── Report count ── */}
      <div className="text-xs font-mono" style={{ color: T.textMuted }}>
        Showing <span style={{ color: T.accent }}>{filtered.length}</span> of {REPORTS.length} reports
      </div>

      {/* ── Table ── */}
      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${T.border}` }}>
        {/* Table header */}
        <div
          className="grid text-[10px] font-black uppercase tracking-widest px-4 py-3"
          style={{
            gridTemplateColumns: "80px 1fr 100px 90px 160px 90px 80px 40px",
            background: T.bgCard,
            borderBottom: `1px solid ${T.border}`,
            color: T.textMuted,
          }}
        >
          <span>ID</span>
          <span>Contract</span>
          <span>Chain</span>
          <span>Risk</span>
          <span>Findings</span>
          <span>Status</span>
          <span className="text-right">Score</span>
          <span></span>
        </div>

        {/* Rows */}
        <div className="flex flex-col">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16" style={{ background: T.bgCard }}>
              <Shield size={32} style={{ color: T.textMuted, opacity: 0.3 }} />
              <p className="mt-3 text-sm" style={{ color: T.textMuted }}>No reports match your filters</p>
            </div>
          ) : filtered.map((r, i) => (
            <div
              key={r.id}
              onClick={() => setSelected(r)}
              className="grid items-center px-4 py-3.5 cursor-pointer transition-all duration-150 group"
              style={{
                gridTemplateColumns: "80px 1fr 100px 90px 160px 90px 80px 40px",
                background: i % 2 === 0 ? T.bgCard : "rgba(15,22,41,0.5)",
                borderBottom: i < filtered.length - 1 ? `1px solid rgba(255,255,255,0.03)` : "none",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(0,245,212,0.04)"}
              onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? T.bgCard : "rgba(15,22,41,0.5)"}
            >
              {/* ID */}
              <span className="text-xs font-mono font-bold" style={{ color: T.accent2 }}>{r.id}</span>

              {/* Contract */}
              <div>
                <div className="text-sm font-semibold">{r.contract}</div>
                <div className="text-[10px] font-mono mt-0.5" style={{ color: T.textMuted }}>{r.address}</div>
              </div>

              {/* Chain */}
              <span className="text-xs font-mono" style={{ color: T.textMuted }}>{r.chain}</span>

              {/* Risk */}
              <RiskBadge level={r.risk} />

              {/* Findings breakdown */}
              <div className="flex items-center gap-1.5">
                {[
                  [r.critical, T.accent3],
                  [r.high,     T.warn],
                  [r.medium,   T.accent2],
                  [r.low,      T.accent],
                ].map(([count, color], ci) =>
                  count > 0 ? (
                    <span key={ci} className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded" style={{ background: `${color}15`, color }}>
                      {count}
                    </span>
                  ) : null
                )}
              </div>

              {/* Status */}
              <StatusPill status={r.status} />

              {/* Score */}
              <div className="text-base font-black font-mono text-right" style={{ color: riskMeta[r.risk].text }}>{r.score}</div>

              {/* Arrow */}
              <ChevronRight size={13} className="justify-self-end opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: T.accent }} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Pagination placeholder ── */}
      <div className="flex justify-center gap-2 pb-4">
        {[1, 2, 3].map(p => (
          <button
            key={p}
            className="w-8 h-8 rounded-lg text-xs font-mono font-bold transition-all"
            style={p === 1
              ? { background: `rgba(0,245,212,0.1)`, color: T.accent, border: `1px solid rgba(0,245,212,0.2)` }
              : { background: "rgba(255,255,255,0.03)", color: T.textMuted, border: `1px solid ${T.border}` }
            }
          >
            {p}
          </button>
        ))}
      </div>

      {/* ── Detail slide-over ── */}
      {selected && <ReportDetailPanel report={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}