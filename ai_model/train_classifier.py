import os
import numpy as np
import pandas as pd
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification, Trainer, TrainingArguments
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, f1_score

MODEL_NAME = "microsoft/codebert-base"
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Load dataset
df = pd.read_csv(os.path.join(BASE_DIR, "smart_contract_dataset.csv"))

# Encode labels
label_encoder = LabelEncoder()
df["label_id"] = label_encoder.fit_transform(df["label"])

# Train/test split
train_texts, val_texts, train_labels, val_labels = train_test_split(
    df["code"], df["label_id"], test_size=0.2
)

# Fix index
train_texts  = train_texts.reset_index(drop=True)
val_texts    = val_texts.reset_index(drop=True)
train_labels = train_labels.reset_index(drop=True)
val_labels   = val_labels.reset_index(drop=True)

# Load tokenizer
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

def tokenize(texts):
    return tokenizer(
        list(texts),
        padding=True,
        truncation=True,
        max_length=512
    )

train_encodings = tokenize(train_texts)
val_encodings   = tokenize(val_texts)

class Dataset(torch.utils.data.Dataset):
    def __init__(self, encodings, labels):
        self.encodings = encodings
        self.labels = labels.tolist()

    def __getitem__(self, idx):
        item = {key: torch.tensor(val[idx]) for key, val in self.encodings.items()}
        item["labels"] = torch.tensor(self.labels[idx])
        return item

    def __len__(self):
        return len(self.labels)

train_dataset = Dataset(train_encodings, train_labels)
val_dataset   = Dataset(val_encodings, val_labels)

# Load model
model = AutoModelForSequenceClassification.from_pretrained(
    MODEL_NAME,
    num_labels=len(label_encoder.classes_)
)

# Metrics
def compute_metrics(eval_pred):
    logits, labels = eval_pred
    predictions = np.argmax(logits, axis=-1)
    return {
        "accuracy": accuracy_score(labels, predictions),
        "f1": f1_score(labels, predictions, average="weighted")
    }

# Training config
training_args = TrainingArguments(
    output_dir=os.path.join(BASE_DIR, "results"),
    num_train_epochs=3,
    per_device_train_batch_size=4,
    per_device_eval_batch_size=4,
    eval_strategy="epoch",
    save_strategy="epoch",
    load_best_model_at_end=True
)

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=train_dataset,
    eval_dataset=val_dataset,
    compute_metrics=compute_metrics
)

trainer.train()

# Save model
SAVE_PATH = os.path.join(BASE_DIR, "saved_model")
os.makedirs(SAVE_PATH, exist_ok=True)

print("\nSaving model...")
trainer.save_model(SAVE_PATH)
tokenizer.save_pretrained(SAVE_PATH)
np.save(os.path.join(SAVE_PATH, "label_classes.npy"), label_encoder.classes_)

print(f"Model saved to : {SAVE_PATH}")
print(f"Labels         : {label_encoder.classes_}")