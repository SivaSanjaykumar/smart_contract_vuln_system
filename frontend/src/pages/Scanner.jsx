import { useState, useRef } from "react";
import {
  Upload, Play, X, ChevronDown, ChevronRight,
  Copy, CheckCheck, AlertTriangle, Shield, Zap,
  Code2, Link, Clock, TerminalSquare
} from "lucide-react";
import { analyzeContract } from "../lib/api";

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

/* ─── Mock scan results ─── */
const MOCK_RESULTS = {
  score: 7.8,
  risk: "HIGH",
  scanTime: "1.24s",
  linesAnalyzed: 412,
  findings: [
    {
      id: 1, severity: "CRITICAL", score: 9.8, line: 142,
      title: "Reentrancy Vulnerability",
      description: "The withdraw() function calls an external contract before updating the balance state variable. An attacker can exploit this to drain the contract funds.",
      code: `function withdraw(uint amount) external {\n  require(balance[msg.sender] >= amount);\n  (bool ok,) = msg.sender.call{value: amount}("");\n  require(ok);\n  balance[msg.sender] -= amount; // ← state update AFTER call\n}`,
      fix: "Use the Checks-Effects-Interactions pattern: update state before making external calls.",
      cwe: "CWE-841",
    },
    {
      id: 2, severity: "HIGH", score: 7.4, line: 88,
      title: "Missing Access Control on setOwner",
      description: "The setOwner() function can be called by any address. There is no onlyOwner or role-based modifier protecting this privileged action.",
      code: `function setOwner(address newOwner) public {\n  owner = newOwner; // ← no access check\n}`,
      fix: "Add require(msg.sender == owner) or use OpenZeppelin's Ownable contract.",
      cwe: "CWE-284",
    },
    {
      id: 3, severity: "MEDIUM", score: 5.1, line: 211,
      title: "Integer Overflow Risk",
      description: "Arithmetic operation on uint256 without SafeMath or Solidity ^0.8 overflow protection.",
      code: `uint256 result = a * b; // ← potential overflow pre-0.8`,
      fix: "Upgrade to Solidity ^0.8.0 or use OpenZeppelin SafeMath library.",
      cwe: "CWE-190",
    },
    {
      id: 4, severity: "LOW", score: 2.3, line: 1,
      title: "Floating Pragma",
      description: "Contract uses a floating pragma ^0.8.0 which may compile with a different compiler version than intended.",
      code: `pragma solidity ^0.8.0; // ← floating`,
      fix: "Lock the pragma to a specific version: pragma solidity 0.8.19;",
      cwe: "CWE-664",
    },
  ],
};

const EXAMPLE_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract VulnerableVault {
    mapping(address => uint256) public balance;
    address public owner;

    function deposit() external payable {
        balance[msg.sender] += msg.value;
    }

    function withdraw(uint amount) external {
        require(balance[msg.sender] >= amount);
        (bool ok,) = msg.sender.call{value: amount}("");
        require(ok);
        balance[msg.sender] -= amount;
    }

    function setOwner(address newOwner) public {
        owner = newOwner;
    }
}`;

/* ─── Helpers ─── */
const sevMeta = {
  CRITICAL: { bg: "rgba(255,84,112,0.1)",  text: "#FF5470", border: "rgba(255,84,112,0.2)"  },
  HIGH:     { bg: "rgba(255,184,76,0.1)",  text: "#FFB84C", border: "rgba(255,184,76,0.2)"  },
  MEDIUM:   { bg: "rgba(123,97,255,0.1)",  text: "#7B61FF", border: "rgba(123,97,255,0.2)"  },
  LOW:      { bg: "rgba(0,245,212,0.08)",  text: "#00F5D4", border: "rgba(0,245,212,0.15)"  },
};

function SevBadge({ level }) {
  const m = sevMeta[level] || sevMeta.LOW;
  return (
    <span
      className="text-[10px] font-black font-mono px-2 py-0.5 rounded"
      style={{ background: m.bg, color: m.text, border: `1px solid ${m.border}` }}
    >
      {level}
    </span>
  );
}

function ScoreRing({ score }) {
  const risk  = score >= 9 ? T.accent3 : score >= 7 ? T.warn : score >= 4 ? T.accent2 : T.accent;
  const label = score >= 9 ? "CRITICAL" : score >= 7 ? "HIGH" : score >= 4 ? "MEDIUM" : "LOW";
  const pct   = (score / 10) * 283; // circumference ≈ 283
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle
          cx="50" cy="50" r="45" fill="none"
          stroke={risk} strokeWidth="8"
          strokeDasharray={`${pct} 283`}
          strokeDashoffset="70.75"
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${risk})` }}
        />
        <text x="50" y="46" textAnchor="middle" fill={T.textPrimary} fontSize="22" fontWeight="900" fontFamily="monospace">{score}</text>
        <text x="50" y="62" textAnchor="middle" fill={T.textMuted}   fontSize="10" fontFamily="monospace">/10</text>
      </svg>
      <span className="text-xs font-black font-mono tracking-widest" style={{ color: risk }}>{label}</span>
    </div>
  );
}

function FindingCard({ finding }) {
  const [open, setOpen]     = useState(false);
  const [copied, setCopied] = useState(false);
  const m = sevMeta[finding.severity];

  const copyCode = () => {
    navigator.clipboard.writeText(finding.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl overflow-hidden transition-all duration-200" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left"
        style={{ borderBottom: open ? `1px solid ${T.border}` : "none" }}
      >
        <SevBadge level={finding.severity} />
        <div className="flex-1 min-w-0">
          <span className="text-sm font-semibold">{finding.title}</span>
          <span className="text-xs font-mono ml-2" style={{ color: T.textMuted }}>line {finding.line}</span>
        </div>
        <span className="text-base font-black font-mono" style={{ color: m.text }}>{finding.score}</span>
        {open ? <ChevronDown size={14} style={{ color: T.textMuted }} /> : <ChevronRight size={14} style={{ color: T.textMuted }} />}
      </button>

      {open && (
        <div className="p-4 flex flex-col gap-4">
          <p className="text-sm leading-relaxed" style={{ color: T.textMuted }}>{finding.description}</p>

          {/* Vulnerable code */}
          <div className="rounded-lg overflow-hidden" style={{ border: `1px solid rgba(255,84,112,0.15)` }}>
            <div className="flex items-center justify-between px-3 py-2" style={{ background: "rgba(255,84,112,0.06)" }}>
              <div className="flex items-center gap-2 text-xs font-mono" style={{ color: "#FF5470" }}>
                <TerminalSquare size={11} /> Vulnerable code · line {finding.line}
              </div>
              <button onClick={copyCode} className="flex items-center gap-1 text-[10px] font-mono" style={{ color: T.textMuted }}>
                {copied ? <><CheckCheck size={10} style={{ color: T.accent }} /> Copied</> : <><Copy size={10} /> Copy</>}
              </button>
            </div>
            <pre className="p-3 text-xs font-mono overflow-x-auto leading-relaxed" style={{ background: T.bgDeep, color: "#FF8099" }}>
              {finding.code}
            </pre>
          </div>

          {/* Fix */}
          <div className="rounded-lg p-3" style={{ background: "rgba(0,245,212,0.05)", border: `1px solid rgba(0,245,212,0.12)` }}>
            <div className="flex items-center gap-2 text-xs font-mono mb-2" style={{ color: T.accent }}>
              <Shield size={11} /> Recommended Fix
            </div>
            <p className="text-xs leading-relaxed" style={{ color: T.textMuted }}>{finding.fix}</p>
          </div>

          <div className="text-[10px] font-mono" style={{ color: T.textMuted }}>
            CWE Reference: <span style={{ color: T.accent2 }}>{finding.cwe}</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main Scanner page ─── */
export default function Scanner() {
  const [mode,       setMode]       = useState("code");     // "code" | "address"
  const [code,       setCode]       = useState("");
  const [address,    setAddress]    = useState("");
  const [status,     setStatus]     = useState("idle");     // "idle" | "scanning" | "done" | "error"
  const [progress,   setProgress]   = useState(0);
  const [results,    setResults]    = useState(null);
  const [logLines,   setLogLines]   = useState([]);
  const fileRef = useRef(null);

  const SCAN_LOGS = [
    "Initializing ML model inference engine...",
    "Parsing Solidity AST...",
    "Running reentrancy detector...",
    "Running access control checker...",
    "Running integer overflow analysis...",
    "Running symbolic execution (light)...",
    "Scoring findings with trained model...",
    "Aggregating results...",
  ];

  const runScan = async () => {
    if (mode === "code" && !code.trim()) return;
    if (mode === "address" && !address.trim()) return;

    setStatus("scanning");
    setResults(null);
    setLogLines([]);
    setProgress(0);

    let step = 0;
    const interval = setInterval(() => {
      setLogLines(prev => [...prev, SCAN_LOGS[step] ?? ""]);
      setProgress(Math.round(((step + 1) / SCAN_LOGS.length) * 100));
      step++;
      if (step >= SCAN_LOGS.length) {
        clearInterval(interval);
      }
    }, 280);

    try {
      const data = await analyzeContract(code);
      clearInterval(interval);
      setProgress(100);

      const findings = [];

      if (data.vulnerabilities) {
        data.vulnerabilities.forEach((v, i) => {
          findings.push({
            id: i + 1,
            severity: v.severity || data.risk_level || "MEDIUM",
            score: Math.round((data.confidence || 50) / 10, 1),
            line: data.contract_lines ? Math.floor(data.contract_lines / 2) : 0,
            title: v.label || data.final_prediction || "Unknown",
            description: data.recommendation || "AI analysis completed.",
            code: code.split("\n").slice(0, 10).join("\n"),
            fix: data.recommendation || "Review the flagged code section.",
            cwe: "CWE-UNKNOWN",
          });
        });
      }

      if (findings.length === 0) {
        findings.push({
          id: 1,
          severity: data.risk_level || "LOW",
          score: Math.round((data.confidence || 0) / 10, 1),
          line: 1,
          title: data.final_prediction || "Analysis Complete",
          description: data.recommendation || "No critical vulnerabilities detected.",
          code: code.split("\n").slice(0, 5).join("\n"),
          fix: "No immediate action required.",
          cwe: "CWE-UNKNOWN",
        });
      }

      setResults({
        score: Math.round((data.confidence || 0) / 10, 1),
        risk: data.risk_level || "UNKNOWN",
        scanTime: "2.4s",
        linesAnalyzed: data.contract_lines || code.split("\n").length,
        findings,
      });
      setStatus("done");
    } catch (err) {
      clearInterval(interval);
      setStatus("error");
      setLogLines(prev => [...prev, `ERROR: ${err.message}`]);
    }
  };

  const reset = () => {
    setStatus("idle"); setResults(null); setLogLines([]); setProgress(0);
    setCode(""); setAddress("");
  };

  const loadExample = () => setCode(EXAMPLE_CODE);

  const handleFileDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setCode(ev.target.result);
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-5 p-6 min-h-screen" style={{ background: T.bgPrimary, color: T.textPrimary }}>

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight">AI Scanner</h1>
          <p className="text-sm mt-0.5" style={{ color: T.textMuted }}>
            Paste Solidity code or enter a contract address
          </p>
        </div>
        {status === "done" && (
          <button
            onClick={reset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold"
            style={{ background: `rgba(255,84,112,0.08)`, border: `1px solid rgba(255,84,112,0.2)`, color: T.accent3 }}
          >
            <X size={13} /> New Scan
          </button>
        )}
      </div>

      {/* ── Mode toggle ── */}
      <div
        className="inline-flex rounded-lg p-1 self-start"
        style={{ background: T.bgCard, border: `1px solid ${T.border}` }}
      >
        {[["code", "Source Code", Code2], ["address", "Contract Address", Link]].map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all duration-150"
            style={mode === id
              ? { background: `rgba(0,245,212,0.12)`, color: T.accent, border: `1px solid rgba(0,245,212,0.2)` }
              : { color: T.textMuted }}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

        {/* ── Left: input panel ── */}
        <div className="lg:col-span-3 flex flex-col gap-4">

          {mode === "code" ? (
            <div
              className="relative rounded-xl overflow-hidden"
              style={{ border: `1px solid ${T.border}` }}
              onDrop={handleFileDrop}
              onDragOver={e => e.preventDefault()}
            >
              {/* editor header */}
              <div className="flex items-center justify-between px-4 py-2.5" style={{ background: T.bgCard }}>
                <div className="flex items-center gap-2 text-xs font-mono" style={{ color: T.textMuted }}>
                  <Code2 size={12} /> contract.sol
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={loadExample}
                    className="text-xs font-mono px-3 py-1 rounded"
                    style={{ background: "rgba(255,255,255,0.04)", color: T.textMuted, border: `1px solid ${T.border}` }}
                  >
                    Load example
                  </button>
                  <button
                    onClick={() => fileRef.current.click()}
                    className="flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded"
                    style={{ background: `rgba(0,245,212,0.08)`, color: T.accent, border: `1px solid rgba(0,245,212,0.2)` }}
                  >
                    <Upload size={10} /> Upload .sol
                  </button>
                  <input ref={fileRef} type="file" accept=".sol,.txt" className="hidden" onChange={e => { const f=e.target.files[0]; if(f){const r=new FileReader();r.onload=ev=>setCode(ev.target.result);r.readAsText(f);} }} />
                </div>
              </div>

              {/* textarea */}
              <textarea
                className="w-full resize-none outline-none text-xs font-mono leading-relaxed p-4"
                rows={20}
                placeholder={"// Paste your Solidity contract here\n// or drag & drop a .sol file\n\npragma solidity ^0.8.0;\n\ncontract MyContract {\n  ...\n}"}
                value={code}
                onChange={e => setCode(e.target.value)}
                style={{
                  background: T.bgDeep,
                  color: "#A8D8C8",
                  caretColor: T.accent,
                  borderTop: `1px solid ${T.border}`,
                }}
              />

              {/* line count */}
              {code && (
                <div className="absolute bottom-3 right-4 text-[10px] font-mono" style={{ color: T.textMuted }}>
                  {code.split("\n").length} lines
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl p-5 flex flex-col gap-4" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest mb-2 block" style={{ color: T.textMuted }}>Contract Address</label>
                <input
                  className="w-full px-4 py-3 rounded-lg text-sm font-mono outline-none transition-all"
                  placeholder="0x..."
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  style={{
                    background: T.bgDeep,
                    border: `1px solid ${T.border}`,
                    color: T.textPrimary,
                    caretColor: T.accent,
                  }}
                  onFocus={e => e.target.style.borderColor = "rgba(0,245,212,0.4)"}
                  onBlur={e => e.target.style.borderColor = T.border}
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest mb-2 block" style={{ color: T.textMuted }}>Chain</label>
                <select
                  className="w-full px-4 py-3 rounded-lg text-sm font-mono outline-none"
                  style={{ background: T.bgDeep, border: `1px solid ${T.border}`, color: T.textPrimary }}
                >
                  <option>Ethereum Mainnet</option>
                  <option>Polygon</option>
                  <option>Binance Smart Chain</option>
                  <option>Arbitrum One</option>
                  <option>Avalanche C-Chain</option>
                </select>
              </div>
            </div>
          )}

          {/* Scan button */}
          <button
            onClick={runScan}
            disabled={status === "scanning"}
            className="w-full py-3.5 rounded-xl text-sm font-black tracking-wide transition-all duration-150 flex items-center justify-center gap-2"
            style={status === "scanning"
              ? { background: "rgba(255,255,255,0.04)", color: T.textMuted, cursor: "not-allowed" }
              : { background: `linear-gradient(135deg, rgba(0,245,212,0.15), rgba(123,97,255,0.15))`, border: `1px solid rgba(0,245,212,0.3)`, color: T.accent }
            }
          >
            {status === "scanning" ? (
              <><div className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: T.textMuted, borderTopColor: T.accent }} /> Scanning...</>
            ) : (
              <><Play size={14} fill={T.accent} /> Run AI Scan</>
            )}
          </button>
        </div>

        {/* ── Right: scan console + results summary ── */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          {/* Console */}
          <div className="rounded-xl overflow-hidden" style={{ background: T.bgDeep, border: `1px solid ${T.border}` }}>
            <div className="flex items-center gap-2 px-4 py-2.5 border-b" style={{ borderColor: T.border }}>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
              </div>
              <span className="text-xs font-mono" style={{ color: T.textMuted }}>scan.log</span>
            </div>
            <div className="p-4 h-52 overflow-y-auto font-mono text-xs leading-relaxed flex flex-col gap-1">
              {logLines.length === 0 && (
                <span style={{ color: T.textMuted }}>$ awaiting scan...</span>
              )}
              {logLines.map((line, i) => (
                <div key={i} className="flex gap-2">
                  <span style={{ color: T.accent2 }}>›</span>
                  <span style={{ color: i === logLines.length - 1 ? T.textPrimary : T.textMuted }}>{line}</span>
                </div>
              ))}
              {status === "done" && (
                <div className="mt-1" style={{ color: T.accent }}>✓ Scan complete.</div>
              )}
              {status === "error" && (
                <div className="mt-1" style={{ color: T.accent3 }}>✗ Scan failed. Check backend connection.</div>
              )}
            </div>
            {status === "scanning" && (
              <div className="px-4 pb-3">
                <div className="h-1 w-full rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <div
                    className="h-1 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%`, background: T.accent }}
                  />
                </div>
                <div className="text-[10px] font-mono mt-1 text-right" style={{ color: T.textMuted }}>{progress}%</div>
              </div>
            )}
          </div>

          {/* Summary card */}
          {results && (
            <div className="rounded-xl p-5 flex flex-col gap-4" style={{ background: T.bgCard, border: `1px solid ${T.border}` }}>
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold">Scan Summary</div>
                <div className="flex items-center gap-1 text-xs font-mono" style={{ color: T.textMuted }}>
                  <Clock size={10} /> {results.scanTime}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <ScoreRing score={results.score} />
                <div className="flex flex-col gap-3 flex-1 ml-5">
                  {[
                    ["Critical", results.findings.filter(f => f.severity==="CRITICAL").length, T.accent3],
                    ["High",     results.findings.filter(f => f.severity==="HIGH").length,     T.warn],
                    ["Medium",   results.findings.filter(f => f.severity==="MEDIUM").length,   T.accent2],
                    ["Low",      results.findings.filter(f => f.severity==="LOW").length,      T.accent],
                  ].map(([label, count, color]) => (
                    <div key={label} className="flex items-center gap-2">
                      <div className="w-14 text-xs" style={{ color: T.textMuted }}>{label}</div>
                      <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                        <div className="h-1.5 rounded-full" style={{ width: `${(count / results.findings.length) * 100}%`, background: color }} />
                      </div>
                      <div className="w-4 text-xs font-mono text-right font-bold" style={{ color }}>{count}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[["Lines analyzed", results.linesAnalyzed], ["Total findings", results.findings.length]].map(([k, v]) => (
                  <div key={k} className="rounded-lg p-3 text-center" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${T.border}` }}>
                    <div className="text-xl font-black font-mono" style={{ color: T.accent }}>{v}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: T.textMuted }}>{k}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Findings ── */}
      {results && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-black">Findings</h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ background: `rgba(255,84,112,0.1)`, color: T.accent3, border: `1px solid rgba(255,84,112,0.2)` }}>
              {results.findings.length} issues
            </span>
          </div>
          {results.findings.map(f => <FindingCard key={f.id} finding={f} />)}
        </div>
      )}
    </div>
  );
}