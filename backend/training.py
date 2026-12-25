# backend/training.py
# ---------------------------------------------------------------------------
# Full training pipeline: dataset loading, class balancing, train/val split,
# CNN construction, training loop, and model persistence.
# Identical behaviour to the original main.py — only structure has changed.
# ---------------------------------------------------------------------------

import glob
import os

import numpy as np
import tensorflow as tf
from sklearn.model_selection import train_test_split
from tensorflow.keras import callbacks, layers, models

from backend.config import (
    BATCH_SIZE,
    EARLY_STOPPING_PATIENCE,
    EPOCHS,
    MAMMAL_DIR,
    MODEL_PATH,
    RANDOM_STATE,
    SHIP_DIR,
    TEST_SIZE,
)
from backend.preprocessing import process_audio_file


# ---------------------------------------------------------------------------
# Dataset loading
# ---------------------------------------------------------------------------

def load_dataset() -> tuple[np.ndarray, np.ndarray]:
    """
    Scan the ship and mammal directories, extract mel-spectrogram tensors for
    every audio file, balance the two classes by cropping to the smaller count,
    and return the combined feature matrix and label vector.

    Returns:
        X: float32 array of shape (N, 128, 128, 1)
        y: int array of shape (N,)

    Raises:
        ValueError: If either data directory contains no .wav files.
    """
    ship_files = sorted(glob.glob(os.path.join(SHIP_DIR, "*.wav")))
    mammal_files = sorted(glob.glob(os.path.join(MAMMAL_DIR, "*.wav")))

    print(f"Verified Local Ship Files Found Across Directory   : {len(ship_files)}")
    print(f"Verified Local Mammal Files Found Across Directory : {len(mammal_files)}")

    if len(ship_files) == 0 or len(mammal_files) == 0:
        raise ValueError(
            "Deficit Error: One or both directories inside './real_raw_data' are empty. "
            "Verify files are unzipped directly inside the /ships and /mammals folders."
        )

    print("Extracting acoustic features (Generating 2D Log-Mel Spectrograms)...")

    X_ships: list[np.ndarray] = []
    y_ships: list[int] = []
    for f in ship_files:
        X_file, y_file = process_audio_file(f, label=0)
        X_ships.extend(X_file)
        y_ships.extend(y_file)

    X_mammals: list[np.ndarray] = []
    y_mammals: list[int] = []
    for f in mammal_files:
        X_file, y_file = process_audio_file(f, label=1)
        X_mammals.extend(X_file)
        y_mammals.extend(y_file)

    # ── Class balancing ────────────────────────────────────────────────────
    # Crop the larger class to match the smaller one, eliminating bias.
    min_chunks = min(len(X_ships), len(X_mammals))
    print(f"Balancing database pools... Slicing arrays to exactly {min_chunks} entries per class.")

    X_ships, y_ships = X_ships[:min_chunks], y_ships[:min_chunks]
    X_mammals, y_mammals = X_mammals[:min_chunks], y_mammals[:min_chunks]

    # ── Combine and add channel dimension ─────────────────────────────────
    X = np.expand_dims(np.array(X_ships + X_mammals), axis=-1)
    y = np.array(y_ships + y_mammals)

    print(f"Balanced Array Final Footprint ready. Shape: {X.shape}")
    print(
        f"Class Weights -> Container Ships (0): {(y == 0).sum()} | "
        f"Marine Mammals (1): {(y == 1).sum()}"
    )

    return X, y


# ---------------------------------------------------------------------------
# Model construction
# ---------------------------------------------------------------------------

def build_cnn() -> tf.keras.Model:
    """
    Construct and compile the 2-D CNN used for acoustic classification.

    Architecture is identical to the original main.py — no changes to layer
    types, sizes, activations, optimiser, or loss function.

    Returns:
        Compiled but untrained ``tf.keras.Sequential`` model.
    """
    model = models.Sequential(
        [
            layers.Input(shape=(128, 128, 1)),
            layers.Conv2D(32, (3, 3), activation="relu"),
            layers.MaxPooling2D((2, 2)),
            layers.Conv2D(64, (3, 3), activation="relu"),
            layers.MaxPooling2D((2, 2)),
            layers.Flatten(),
            layers.Dense(64, activation="relu"),
            layers.Dropout(0.3),
            layers.Dense(2, activation="softmax"),
        ]
    )

    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )

    return model


# ---------------------------------------------------------------------------
# Full training pipeline
# ---------------------------------------------------------------------------

def run_training_pipeline() -> tf.keras.Model:
    """
    Orchestrate the complete training workflow:
      1. Load and balance the dataset.
      2. Split into training and validation sets.
      3. Build the CNN.
      4. Train with early stopping.
      5. Save the best-weights model to MODEL_PATH.

    Returns:
        Trained ``tf.keras.Model`` with best validation-loss weights restored.
    """
    print("-" * 80)
    print("MODEL FILE MISSING OR INVALID. STARTING LOCAL TENSOR TRANSLATION PIPELINE...")
    print("-" * 80)

    X, y = load_dataset()

    # Stratified split preserves class proportions in both folds
    X_train, X_val, y_train, y_val = train_test_split(
        X, y,
        test_size=TEST_SIZE,
        random_state=RANDOM_STATE,
        stratify=y,
    )

    print("Compiling 2D Convolutional Neural Network (CNN) Layers...")
    model = build_cnn()
    model.summary()

    # Early stopping restores the best-seen weights when validation loss stops
    # improving, preventing overfitting regardless of EPOCHS ceiling.
    early_stopping = callbacks.EarlyStopping(
        monitor="val_loss",
        patience=EARLY_STOPPING_PATIENCE,
        restore_best_weights=True,
        verbose=1,
    )

    print("Initializing optimized training loop with early stopping callback...")
    model.fit(
        X_train,
        y_train,
        validation_data=(X_val, y_val),
        epochs=EPOCHS,
        batch_size=BATCH_SIZE,
        shuffle=True,
        callbacks=[early_stopping],
    )

    model.save(MODEL_PATH)
    print(f"Peak iteration weights successfully saved to disk as: {MODEL_PATH}")

    return model
