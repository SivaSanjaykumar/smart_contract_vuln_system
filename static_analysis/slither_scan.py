import subprocess
import os
import argparse
import sys

def run_slither(contract_path):
    if not os.path.exists(contract_path):
        return f"Error: Contract file not found at {contract_path}"
    
    abs_path = os.path.abspath(contract_path)
    try:
        # Use python -m slither to avoid PATH issue on Windows user installs
        cmd = [sys.executable, "-m", "slither", abs_path]
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=60  # Prevent hangs
        )
        if result.returncode == 0:
            return result.stdout
        else:
            return f"Slither failed (code {result.returncode}):\nSTDOUT: {result.stdout}\nSTDERR: {result.stderr}"
    except subprocess.TimeoutExpired:
        return "Error: Slither timed out"
    except FileNotFoundError:
        return "Error: 'python -m slither' not found. Run 'pip install slither-analyzer'"
    except Exception as e:
        return f"Unexpected error: {str(e)}"

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run Slither static analysis on Solidity contract")
    parser.add_argument("contract", nargs="?", default="sample.sol", help="Path to Solidity contract file")
    args = parser.parse_args()
    
    output = run_slither(args.contract)
    print("Slither Scan Result:\n")
    print(output)
