"""
Smart Contract Vulnerability Scanner - Flask Backend
Integrated with hybrid_analyzer.py (CodeBERT + Slither)

Folder structure expected:
    parent_folder/
    ├── 1000_sample/          ← trained model lives here
    ├── your_project/
    │   ├── app.py            ← this file
    │   └── hybrid_analyzer.py

Run:
    pip install flask flask-cors transformers torch
    python app.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import sys
import tempfile

# ─────────────────────────────────────────────
#  Import hybrid analyzer from the same folder
# ─────────────────────────────────────────────
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from hybrid_analyzer import (
    run_codebert,
    run_slither,
    combine_results,
    SEVERITY_MAP,
    generate_fix_recommendation
)

app = Flask(__name__)
CORS(app)  # Allow frontend (index.html) to call this API


# ─────────────────────────────────────────────
#  /analyze  — main endpoint
# ─────────────────────────────────────────────
@app.route("/analyze", methods=["POST"])
def analyze():
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]
    if not file.filename.endswith(".sol"):
        return jsonify({"error": "Only .sol files are supported"}), 400

    contract_code = file.read().decode("utf-8", errors="ignore")

    if not contract_code.strip():
        return jsonify({"error": "Uploaded file is empty"}), 400

    # Save to a temp file — hybrid_analyzer needs a file path
    with tempfile.NamedTemporaryFile(suffix=".sol", delete=False, mode="w") as tmp:
        tmp.write(contract_code)
        tmp_path = tmp.name

    try:
        # ── Step 1: Run CodeBERT AI classification ──
        ai_label, confidence, top3 = run_codebert(tmp_path)

        # ── Step 2: Run Slither static analysis ──
        slither_output = run_slither(tmp_path)

        # ── Step 3: Combine with your hybrid decision logic ──
        final_label, final_conf, decision_source = combine_results(
            ai_label, confidence, slither_output, top3
        )

        # ── Step 4: Map to severity string ──
        severity = SEVERITY_MAP.get(final_label, "MEDIUM")
        
        recommendation = generate_fix_recommendation(final_label)



        return jsonify({
            "filename":         file.filename,
            "final_prediction": final_label.upper(),
            "decision_by":      decision_source,
            "confidence":       round(final_conf * 100, 2),
            "risk_level":       severity,
            "top_predictions": [
                {"label": label, "confidence": round(prob, 4)}
                for label, prob in top3
            ],
            "recommendation": recommendation,
            "vulnerabilities": [ { "label": final_label, "severity": severity } ],
            "slither_output":   slither_output[:2000],
            "contract_lines":   len(contract_code.splitlines()),
        })

    except Exception as e:
        return jsonify({"error": f"Analysis failed: {str(e)}"}), 500

    finally:
        # Always clean up the temp file
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)


# ─────────────────────────────────────────────
#  /health  — quick sanity check
# ─────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    """Returns OK if the server is running and the model folder exists."""
    base_dir  = os.path.dirname(os.path.abspath(__file__))
    root_dir  = os.path.dirname(base_dir)
    model_dir = os.path.join(root_dir, "1000_sample")

    return jsonify({
        "status":       "ok",
        "model_found":  os.path.isdir(model_dir),
        "model_path":   model_dir,
    })


# ─────────────────────────────────────────────
#  Entry point
# ─────────────────────────────────────────────
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"\n🚀 Smart Contract Scanner API running at http://localhost:{port}\n")
    print("   POST .sol file to /analyze")
    print("   GET  /health  to verify model path\n")
    app.run(debug=False, host="0.0.0.0", port=port)