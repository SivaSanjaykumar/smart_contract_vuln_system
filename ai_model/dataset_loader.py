import os
import pandas as pd

data = []

# ── Label standardization ──────────────────────────────────
LABEL_MAP = {
    # Reentrancy
    "Re-entrancy"            : "reentrancy",
    "reentrancy"             : "reentrancy",
    "re_entrancy"            : "reentrancy",

    # Arithmetic
    "Overflow-Underflow"     : "arithmetic",
    "arithmetic"             : "arithmetic",
    "integer_overflow"       : "arithmetic",
    "integer-overflow"       : "arithmetic",

    # Unchecked calls
    "Unhandled-Exceptions"   : "unchecked_low_level_calls",
    "Unchecked-Send"         : "unchecked_low_level_calls",
    "unchecked_low_level_calls" : "unchecked_low_level_calls",
    "unchecked_external_call": "unchecked_low_level_calls",
    "unchecked-calls"        : "unchecked_low_level_calls",

    # Time manipulation
    "Timestamp-Dependency"   : "time_manipulation",
    "time_manipulation"      : "time_manipulation",
    "bad_randomness"         : "time_manipulation",

    # Front running
    "TOD"                    : "front_running",
    "front_running"          : "front_running",
    "race_condition"         : "front_running",

    # Access control
    "tx.origin"              : "access_control",
    "access_control"         : "access_control",
    "unprotected_function"   : "access_control",
}

VALID_CLASSES = [
    "reentrancy",
    "arithmetic",
    "unchecked_low_level_calls",
    "time_manipulation",
    "front_running",
    "access_control"
]


def load_folder(dataset_dir, source_name, custom_map=None):
    """Generic folder loader — subfolders are labels."""
    if not os.path.exists(dataset_dir):
        print(f"Skipping {source_name} — folder not found")
        return 0

    count = 0
    for folder in os.listdir(dataset_dir):
        folder_path = os.path.join(dataset_dir, folder)
        if not os.path.isdir(folder_path):
            continue

        # Get label — use custom map first, then global LABEL_MAP
        if custom_map:
            label = custom_map.get(folder)
        else:
            label = LABEL_MAP.get(folder, folder)

        if not label or label not in VALID_CLASSES:
            continue

        for file in os.listdir(folder_path):
            if file.endswith(".sol"):
                path = os.path.join(folder_path, file)
                with open(path, "r", encoding="utf-8", errors="ignore") as f:
                    code = f.read()
                if code.strip():
                    data.append({"code": code, "label": label})
                    count += 1

    print(f"{source_name}: {count} samples loaded")
    return count


# ── Load all sources ───────────────────────────────────────
print("Loading datasets...\n")

# Source 1 — SmartBugs Curated
load_folder(
    "smartbugs-curated/dataset",
    "SmartBugs Curated"
)

# Source 2 — SolidiFI Benchmark
load_folder(
    "SolidiFI-benchmark/buggy_contracts",
    "SolidiFI Benchmark"
)

# Source 3 — Not-So-Smart-Contracts
load_folder(
    "not-so-smart-contracts",
    "Not-So-Smart-Contracts",
    custom_map={
        "reentrancy"             : "reentrancy",
        "integer_overflow"       : "arithmetic",
        "race_condition"         : "front_running",
        "unchecked_external_call": "unchecked_low_level_calls",
        "unprotected_function"   : "access_control",
        "bad_randomness"         : "time_manipulation",
    }
)

# ── Build dataframe ────────────────────────────────────────
df = pd.DataFrame(data)
print(f"\nRaw total: {len(df)} samples")

# Remove exact duplicates
before = len(df)
df     = df.drop_duplicates(subset=["code"])
print(f"Removed {before - len(df)} duplicate contracts")

# Drop classes with fewer than 10 samples
class_counts  = df['label'].value_counts()
valid_classes = class_counts[class_counts >= 10].index
df            = df[df['label'].isin(valid_classes)]

print("\nFinal distribution:")
print(df['label'].value_counts())
print(f"\nTotal: {len(df)} samples")

df.to_csv("smart_contract_dataset.csv", index=False)
print("\nSaved to smart_contract_dataset.csv")