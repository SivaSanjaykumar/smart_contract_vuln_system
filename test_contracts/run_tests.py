import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from static_analysis.hybrid_analyzer import analyze

test_contracts = [
    ("reentrancy_test.sol",        "reentrancy"),
    ("arithmetic_test.sol",        "arithmetic"),
    ("access_control_test.sol",    "access_control"),
    ("time_manipulation_test.sol", "time_manipulation"),
    ("front_running_test.sol",     "front_running"),
    ("unchecked_calls_test.sol",   "unchecked_low_level_calls"),
    ("safe_test.sol",              "safe"),
    ("bad_randomness_test.sol",    "bad_randomness"),
    ("denial_of_service_test.sol", "denial_of_service"),
]

print("\n" + "="*65)
print("           RUNNING ALL 9 TEST CASES")
print("="*65)

correct = 0
total   = len(test_contracts)

for filename, expected_label in test_contracts:
    path   = os.path.join(os.path.dirname(os.path.abspath(__file__)), filename)
    report = analyze(path)

    predicted  = report["prediction"]
    confidence = report["confidence"]
    risk       = report["risk_level"]
    source     = report["decision_source"]
    match      = "✅ CORRECT" if predicted == expected_label else f"❌ WRONG (expected {expected_label})"

    if predicted == expected_label:
        correct += 1

    print(f"\nContract   : {filename}")
    print(f"Expected   : {expected_label}")
    print(f"Predicted  : {predicted}")
    print(f"Decided By : {source}")
    print(f"Confidence : {confidence}%")
    print(f"Risk       : {risk}")
    print(f"Result     : {match}")
    print("-"*65)

print(f"\nFinal Score: {correct}/{total} correct ({correct/total*100:.1f}%)")
print("="*65)