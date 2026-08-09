import os
import subprocess
import torch
import numpy as np
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from dotenv import load_dotenv
import requests



load_dotenv()




# Paths
BASE_DIR         = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR         = os.path.dirname(BASE_DIR)
SAVED_MODEL_PATH = os.environ.get("MODEL_PATH") or os.path.join(ROOT_DIR, "1000_sample")

CONTRACT_PATH = os.path.abspath(
    os.path.join(ROOT_DIR, "sample.sol")
).replace("\\", "/")



print(f"Loading fine-tuned model from: {SAVED_MODEL_PATH}")
tokenizer     = AutoTokenizer.from_pretrained(SAVED_MODEL_PATH)
model         = AutoModelForSequenceClassification.from_pretrained(SAVED_MODEL_PATH)
label_classes = np.load(os.path.join(SAVED_MODEL_PATH, "label_classes.npy"), allow_pickle=True)
model.eval()
print("Model loaded successfully!")
print("Classes:", label_classes)

# Order matters — most specific first, generic last
SLITHER_MAP = [
    # Denial of service — check FIRST (calls-loop is specific)
    ("calls-loop",                "denial_of_service"),
    ("calls inside a loop",       "denial_of_service"),
    ("denial-of-service",         "denial_of_service"),

    # Bad randomness — check before unchecked calls
    ("weak-prng",                 "bad_randomness"),
    ("bad randomness",            "bad_randomness"),
    ("weak randomness",           "bad_randomness"),

    # Unchecked calls — check before reentrancy
    ("unchecked-lowlevel",        "unchecked_low_level_calls"),
    ("unchecked-send",            "unchecked_low_level_calls"),
    ("ignores return value",      "unchecked_low_level_calls"),
    ("arbitrary-send-eth",        "unchecked_low_level_calls"),

    # Reentrancy
    ("reentrancy-eth",            "reentrancy"),
    ("reentrancy-no-eth",         "reentrancy"),
    ("reentrancy",                "reentrancy"),

    # Front running
    ("tod",                       "front_running"),
    ("front-run",                 "front_running"),
    ("transaction order",         "front_running"),

    # Time manipulation
    ("timestamp",                 "time_manipulation"),
    ("block.timestamp",           "time_manipulation"),

    # Access control
    ("tx-origin",                 "access_control"),
    ("tx.origin",                 "access_control"),
    ("authorization",             "access_control"),

    # Arithmetic — generic, must be last
    ("tautology",                 "arithmetic"),
    ("overflow",                  "arithmetic"),
    ("underflow",                 "arithmetic"),
]
    
# Risk levels per vulnerability
SEVERITY_MAP = {
    "reentrancy"              : "CRITICAL",
    "access_control"          : "CRITICAL",
    "arithmetic"              : "HIGH",
    "front_running"           : "HIGH",
    "unchecked_low_level_calls": "MEDIUM",
    "denial_of_service"       : "MEDIUM",
    "time_manipulation"       : "LOW",
    "bad_randomness"          : "LOW",
    "safe"                    : "SAFE",
}




def generate_fix_recommendation(vulnerability):

    prompt = f"""
    Smart contract vulnerability detected: {vulnerability}

    Give:
    - explanation
    - risk
    - recommended fixes
    - Solidity best practices

    concise response.
    """

    try:

        response = requests.post(

            url="https://openrouter.ai/api/v1/chat/completions",

            headers={
                "Authorization": f"Bearer {os.getenv('OPENROUTER_API_KEY')}",
                "Content-Type": "application/json"
            },

            json={

                "model": "deepseek/deepseek-chat",

                "messages": [
                    {
                        "role": "user",
                        "content": prompt
                    }
                ]
            }
        )

        data = response.json()

        text = data["choices"][0]["message"]["content"]

        return {
            "summary": text
        }

    except Exception as e:

        return {
            "summary": f"API Error: {str(e)}"
        }





def parse_slither_label(slither_output):
    """Check keywords in priority order — first match wins."""

    # Real Slither detectors start with "Detector:"
    # If only solc-version, low-level-calls warnings found → safe
    real_detectors = [
        line for line in slither_output.split("\n")
        if "Detector:" in line
        and "solc-version" not in line
        and "low-level-calls" not in line
        and "naming-convention" not in line
        and "immutable-states" not in line
        and "missing-zero-check" not in line
    ]

    if not real_detectors:
        return "safe"

    slither_lower = slither_output.lower()
    for keyword, label in SLITHER_MAP:
        if keyword in slither_lower:
            return label

    return None



def run_slither(contract_path):

    print("Running Slither static analysis...")

    if not os.path.exists(contract_path):
        return "Error: Contract not found"

    try:

        result = subprocess.run(
            [
                "python",
                "-m",
                "slither",
                contract_path
            ],
            capture_output=True,
            text=True,
            timeout=60
        )

        # IMPORTANT
        output = result.stdout

        # Debug only
        if result.stderr:
            print("Slither stderr:")
            print(result.stderr[:500])

        if not output.strip():
            return "No issues found by Slither."

        return output

    except Exception as e:
        return f"Slither failed: {str(e)}"




def run_codebert(contract_path):
    print("Running AI classification...")

    if not os.path.exists(contract_path):
        return "unknown", 0.0, []

    with open(contract_path, "r", encoding="utf-8", errors="ignore") as f:
        code = f.read()

    if not code.strip():
        return "unknown", 0.0, []

    inputs = tokenizer(
        code,
        return_tensors="pt",
        truncation=True,
        padding="max_length",
        max_length=256
    )

    with torch.no_grad():
        outputs = model(**inputs)

    logits          = outputs.logits
    predicted_class = torch.argmax(logits, dim=1).item()
    confidence      = torch.softmax(logits, dim=1).max().item()
    predicted_label = label_classes[predicted_class]

    probs        = torch.softmax(logits, dim=1)[0]
    top3_indices = torch.argsort(probs, descending=True)[:3]
    top3         = [(label_classes[i], probs[i].item()) for i in top3_indices]

    return predicted_label, confidence, top3


def combine_results(ai_label, confidence, slither_output, top3):
    slither_label = parse_slither_label(slither_output)

    # If Slither says safe — trust it regardless of AI
    if slither_label == "safe":
        if confidence >=0.50 and ai_label != "safe":
            return ai_label, confidence, "AI_OVERRIDE"

        return "safe", confidence, "SLITHER_SAFE"

    # High AI confidence — trust AI
    if confidence >= 0.75:
        return ai_label, confidence, "AI"

    # Check front_running in top 3
    top3_probs = {label: prob for label, prob in top3}
    if "front_running" in top3_probs and top3_probs["front_running"] > 0.10:
        return "front_running", confidence, "AI_TOP3"

    # Low confidence — use Slither
    if slither_label:
        return slither_label, confidence, "SLITHER"

    return ai_label, confidence, "AI_LOW_CONFIDENCE"


def get_risk_level(label, confidence):
    if label == "safe":
        return "✅ SAFE"
    severity = SEVERITY_MAP.get(label, "UNKNOWN")
    if severity == "CRITICAL":
        return "🔴 CRITICAL RISK"
    elif severity == "HIGH":
        return "🟠 HIGH RISK"
    elif severity == "MEDIUM":
        return "🟡 MEDIUM RISK"
    elif severity == "LOW":
        return "🟢 LOW RISK"
    return "⚪ UNKNOWN"


def generate_report(contract_path, slither_output, final_label,
                    confidence, top3, decision_source, recommendation):

    risk = get_risk_level(final_label, confidence)

    print("\n" + "="*55)
    print("         VULNERABILITY ANALYSIS REPORT")
    print("="*55)
    print(f"  Contract        : {os.path.basename(contract_path)}")
    print(f"  Final Prediction: {final_label.upper()}")
    print(f"  Decision By     : {decision_source}")
    print(f"  Confidence      : {confidence*100:.2f}%")
    print(f"  Risk Level      : {risk}")
    print("\n  Top 3 AI Predictions:")
    for label, prob in top3:
        bar = "█" * int(prob * 20)
        print(f"    {label:<30} {prob*100:5.1f}%  {bar}")
    print("\n" + "-"*55)
    print("  Slither Static Analysis:")
    print("-"*55)
    print(slither_output[:2000])
    print("="*55)

    return {
        "contract"        : os.path.basename(contract_path),
        "prediction"      : final_label,
        "confidence"      : round(confidence * 100, 2),
        "risk_level"      : risk,
        "decision_source" : decision_source,
        "top3"            : [(l, round(p*100, 2)) for l, p in top3],
        "slither"         : slither_output[:2000],
        "recommendation": recommendation
    }


def analyze(contract_path):
    slither_output             = run_slither(contract_path)
    ai_label, confidence, top3 = run_codebert(contract_path)
    final_label, confidence, decision_source = combine_results(
        ai_label, confidence, slither_output, top3
    )
    print("FINAL LABEL:", final_label)
    recommendation = generate_fix_recommendation(final_label)
    print("RECOMMENDATION:", recommendation)
    report = generate_report(
        contract_path, slither_output,
        final_label, confidence, top3, decision_source,recommendation
    )
    report["recommendation"] = recommendation
    return report


def main():
    report = analyze(CONTRACT_PATH)
    return report


if __name__ == "__main__":
    main()