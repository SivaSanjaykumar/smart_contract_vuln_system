import { useState } from "react";
import {
  ShieldAlert, ShieldCheck, Zap, AlertTriangle,
  TrendingUp, TrendingDown, Activity, Clock,
  ChevronRight, RefreshCw, Download, Filter
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from "recharts";

/* ─── Design tokens (mirror your index.css variables) ─── */
const T = {
  bgPrimary:   "#0A0E1A",
  bgCard:      "#0F1629",
  bgCardHover: "#111827",
  accent:      "#00F5D4",
  accent2:     "#7B61FF",
  accent3:     "#FF5470",
  warn:        "#FFB84C",
  textPrimary: "#F0F4FF",
  textMuted:   "#8892A4",
  border:      "rgba(0,245,212,0.12)",
};

/* ─── Mock data ─── */
const scanHistory = [
  { day: "Mon", scans: 34, vulns: 8 },
  { day: "Tue", scans: 52, vulns: 14 },
  { day: "Wed", scans: 41, vulns: 10 },
  { day: "Thu", scans: 68, vulns: 19 },
  { day: "Fri", scans: 57, vulns: 16 },
  { day: "Sat", scans: 73, vulns: 21 },
  { day: "Sun", scans: 49, vulns: 12 },
];

const severityDist = [
  { name: "Critical", value: 14, color: "#FF5470" },
  { name: "High",     value: 29, color: "#FFB84C" },
  { name: "Medium",   value: 57, color: "#7B61FF" },
  { name: "Low",      value: 38, color: "#00F5D4" },
];

const recentVulns = [
  { id: 1, severity: "CRITICAL", score: 9.8, name: "Reentrancy via External Call",      contract: "0x3f4A...b2C1", fn: "withdraw()",    line: 142, time: "12m ago" },
  { id: 2, severity: "CRITICAL", score: 9.2, name: "Unchecked Delegatecall",            contract: "0xA1b2...9Fd3", fn: "proxy()",       line: 88,  time: "34m ago" },
  { id: 3, severity: "HIGH",     score: 7.5, name: "Integer Overflow in Token Math",    contract: "0x7e2C...Df04", fn: "_transfer()",  line: 211, time: "1h ago"  },
  { id: 4, severity: "HIGH",     score: 7.1, name: "Missing Access Control Modifier",   contract: "0x9cB1...2a55", fn: "setOwner()",   line: 56,  time: "2h ago"  },
  { id: 5, severity: "MEDIUM",   score: 5.3, name: "Timestamp Dependency",              contract: "0x1dA9...B3e6", fn: "lockTokens()", line: 309, time: "3h ago"  },
  { id: 6, severity: "MEDIUM",   score: 4.9, name: "Front-Running in Swap",             contract: "0x88Dc...F1a2", fn: "swapExact()",  line: 177, time: "4h ago"  },
  { id: 7, severity: "LOW",      score: 2.1, name: "Floating Pragma Version",           contract: "0x5eAb...4c30", fn: "N/A",          line: 1,   time: "5h ago"  },
];

const liveActivity = [
  { color: T.accent3, text: "Critical reentrancy detected in DEX contract",    time: "2m ago"  },
  { color: T.accent,  text: "Scan complete — 0 vulnerabilities found",         time: "9m ago"  },
  { color: T.warn,    text: "High: tx.origin misuse in wallet proxy",           time: "21m ago" },
  { color: T.accent2, text: "Model retrained on 1,200 new samples",            time: "1h ago"  },
  { color: T.accent,  text: "New chain added: Arbitrum One",                   time: "2h ago"  },
];

/* ─── Sub-components ─── */
const severityMeta = {
  CRITICAL: { cls: "bg-red-500/10 text-[#FF5470] border border-red-500/20",   dot: "#FF5470" },
  HIGH:     { cls: "bg-amber-500/10 text-[#FFB84C] border border-amber-500/20", dot: "#FFB84C" },
  MEDIUM:   { cls: "bg-violet-500/10 text-[#7B61FF] border border-violet-500/20", dot: "#7B61FF" },
  LOW:      { cls: "bg-teal-500/10 text-[#00F5D4] border border-teal-500/20", dot: "#00F5D4" },
};

function StatCard({ label, value, change, positive, colorClass, topColor, icon: Icon }) {
  return (
    <div
      className="relative rounded-xl p-4 overflow-hidden transition-all duration-200 hover:scale-[1.01]"
      style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderTop: `2px solid ${topColor}` }}
    >
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: T.textMuted }}>{label}</span>
        <Icon size={14} style={{ color: topColor, opacity: 0.7 }} />
      </div>
      <div className={`text-3xl font-black font-mono ${colorClass}`}>{value}</div>
      <div className="mt-1 flex items-center gap-1 text-xs font-mono" style={{ color: T.textMuted }}>
        {positive ? <TrendingUp size={10} style={{ color: T.accent3 }} /> : <TrendingDown size={10} style={{ color: T.accent }} />}
        <span style={{ color: positive ? T.accent3 : T.accent }}>{change}</span>
        <span>since last scan</span>
      </div>
    </div>
  );
}

function VulnRow({ vuln, onClick }) {
  const meta = severityMeta[vuln.severity];
  const scoreColor = vuln.severity === "CRITICAL" ? T.accent3 : vuln.severity === "HIGH" ? T.warn : vuln.severity === "MEDIUM" ? T.accent2 : T.accent;
  return (
    <div
      onClick={() => onClick(vuln)}
      className="grid items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-150 group"
      style={{
        gridTemplateColumns: "90px 1fr 110px 48px",
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.04)",
      }}
      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
      onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
    >
      <span className={`text-[10px] font-black font-mono px-2 py-1 rounded text-center ${meta.cls}`}>
        {vuln.severity}
      </span>
      <div>
        <div className="text-sm font-semibold" style={{ color: T.textPrimary }}>{vuln.name}</div>
        <div className="text-xs font-mono mt-0.5" style={{ color: T.textMuted }}>
          {vuln.contract} · {vuln.fn} · line {vuln.line}
        </div>
      </div>
      <div className="text-xs font-mono text-right" style={{ color: T.textMuted }}>{vuln.time}</div>
      <div className="text-lg font-black font-mono text-right" style={{ color: scoreColor }}>{vuln.score}</div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2 text-xs font-mono" style={{ background: "#1a2035", border: `1px solid ${T.border}`, color: T.textPrimary }}>
      <div className="font-bold mb-1">{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</div>
      ))}
    </div>
  );
};

/* ─── Main Dashboard page ─── */
export default function Dashboard() {
  const [selectedVuln, setSelectedVuln] = useState(null);
  const [refreshing, setRefreshing]     = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  return (
    <div className="flex flex-col gap-5 p-6 min-h-screen" style={{ background: T.bgPrimary, color: T.textPrimary }}>

      {/* ── Page header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Security Overview</h1>
          <p className="text-sm mt-0.5" style={{ color: T.textMuted }}>
            Last scan: <span className="font-mono" style={{ color: T.accent }}>12 minutes ago</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-150"
            style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${T.border}`, color: T.textMuted }}
          >
            <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-150"
            style={{ background: `rgba(0,245,212,0.1)`, border: `1px solid rgba(0,245,212,0.25)`, color: T.accent }}
          >
            <Download size={13} />
            Export
          </button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Critical"        value="14"  change="↑ 3"   positive topColor={T.accent3} colorClass="text-[#FF5470]" icon={ShieldAlert}  />
        <StatCard label="High Risk"       value="29"  change="↑ 7"   positive topColor={T.warn}    colorClass="text-[#FFB84C]" icon={AlertTriangle} />
        <StatCard label="Medium"          value="57"  change="↓ 2"   positive={false} topColor={T.accent2} colorClass="text-[#7B61FF]" icon={Zap} />
        <StatCard label="Contracts Scanned" value="482" change="+12 today" positive={false} topColor={T.accent} colorClass="text-[#00F5D4]" icon={ShieldCheck} />
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Bar chart */}
        <div className="lg:col-span-2 rounded-xl p-5" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>
          <div className="flex justify-between items-center mb-4">
            <div>
              <div className="text-sm font-bold">Scan Activity</div>
              <div className="text-xs mt-0.5" style={{ color: T.textMuted }}>Last 7 days</div>
            </div>
            <Activity size={14} style={{ color: T.accent, opacity: 0.7 }} />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={scanHistory} barGap={4}>
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: T.textMuted, fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="scans" fill={`rgba(0,245,212,0.3)`} radius={[4, 4, 0, 0]} name="Scans" />
              <Bar dataKey="vulns" fill={T.accent3}             radius={[4, 4, 0, 0]} name="Vulns" opacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="rounded-xl p-5" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>
          <div className="text-sm font-bold mb-1">Severity Breakdown</div>
          <div className="text-xs mb-4" style={{ color: T.textMuted }}>Current period</div>
          <ResponsiveContainer width="100%" height={130}>
            <PieChart>
              <Pie data={severityDist} cx="50%" cy="50%" innerRadius={36} outerRadius={58} paddingAngle={3} dataKey="value">
                {severityDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-2 mt-2">
            {severityDist.map(s => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-sm" style={{ background: s.color }} />
                  <span style={{ color: T.textMuted }}>{s.name}</span>
                </div>
                <span className="font-mono font-bold" style={{ color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom row: vuln list + activity ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Vuln list */}
        <div className="lg:col-span-2 rounded-xl p-5" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>
          <div className="flex justify-between items-center mb-4">
            <div className="text-sm font-bold">Recent Detections</div>
            <div className="flex gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${T.border}`, color: T.textMuted }}>
                <Filter size={11} /> Filter
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: `rgba(0,245,212,0.08)`, border: `1px solid rgba(0,245,212,0.2)`, color: T.accent }}>
                View All <ChevronRight size={11} />
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {recentVulns.map(v => <VulnRow key={v.id} vuln={v} onClick={setSelectedVuln} />)}
          </div>
        </div>

        {/* Live activity */}
        <div className="rounded-xl p-5" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>
          <div className="flex justify-between items-center mb-4">
            <div className="text-sm font-bold">Live Activity</div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: T.accent }} />
              <span className="text-xs font-mono" style={{ color: T.accent }}>LIVE</span>
            </div>
          </div>
          <div className="flex flex-col divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            {liveActivity.map((a, i) => (
              <div key={i} className="flex gap-3 py-3">
                <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: a.color, boxShadow: `0 0 6px ${a.color}` }} />
                <div>
                  <div className="text-xs leading-relaxed" style={{ color: T.textPrimary }}>{a.text}</div>
                  <div className="text-[10px] mt-1 font-mono flex items-center gap-1" style={{ color: T.textMuted }}>
                    <Clock size={9} /> {a.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Vuln detail drawer (inline) ── */}
      {selectedVuln && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={() => setSelectedVuln(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl p-6 mb-4"
            style={{ background: "#111827", border: `1px solid ${T.border}` }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className={`inline-flex text-[10px] font-black font-mono px-2 py-1 rounded mb-2 ${severityMeta[selectedVuln.severity].cls}`}>
                  {selectedVuln.severity}
                </div>
                <h2 className="text-lg font-black">{selectedVuln.name}</h2>
              </div>
              <div className="text-3xl font-black font-mono" style={{ color: severityMeta[selectedVuln.severity].dot }}>
                {selectedVuln.score}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[["Contract", selectedVuln.contract], ["Function", selectedVuln.fn], ["Line", selectedVuln.line]].map(([k, v]) => (
                <div key={k} className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${T.border}` }}>
                  <div className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: T.textMuted }}>{k}</div>
                  <div className="text-sm font-mono font-bold">{v}</div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: "rgba(255,255,255,0.04)", color: T.textMuted }} onClick={() => setSelectedVuln(null)}>
                Close
              </button>
              <button className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: `rgba(0,245,212,0.1)`, color: T.accent, border: `1px solid rgba(0,245,212,0.2)` }}>
                View Full Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}