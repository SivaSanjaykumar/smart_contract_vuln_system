const API_BASE = import.meta.env.VITE_API_URL || "";

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error("Backend unreachable");
  return res.json();
}

export async function analyzeContract(code, filename = "contract.sol") {
  const blob = new Blob([code], { type: "text/plain" });
  const formData = new FormData();
  formData.append("file", blob, filename);

  const res = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Analysis failed (${res.status})`);
  }

  return res.json();
}
