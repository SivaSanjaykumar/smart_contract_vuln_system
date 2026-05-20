from transformers import AutoTokenizer, AutoModel
import torch

# Model name
MODEL_NAME = "microsoft/codebert-base"

print("Loading tokenizer...")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

print("Loading model...")
model = AutoModel.from_pretrained(MODEL_NAME)

print("Reading smart contract...")

# Read Solidity file
with open("sample.sol", "r", encoding="utf-8") as file:
    code = file.read()

print("Tokenizing code...")

# Convert code into tokens
inputs = tokenizer(
    code,
    return_tensors="pt",
    truncation=True,
    padding="max_length",
    max_length=512
)

print("Running CodeBERT model...")

# Run model
with torch.no_grad():
    outputs = model(**inputs)

# Print results
print("Input shape:", inputs["input_ids"].shape)
print("Embedding shape:", outputs.last_hidden_state.shape)

print("AI processing completed successfully!")