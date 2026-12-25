# backend/lightweight_model.py
# ---------------------------------------------------------------------------
# Lightweight NumPy inference engine for Sequential Keras (.keras) CNN models.
# Used in low-memory production environments (e.g. Render 512 MB free tier)
# where importing full TensorFlow would exceed available RAM.
# ---------------------------------------------------------------------------

import json
import os
import tempfile
import zipfile
from typing import Any

import h5py
import numpy as np


def _relu(x: np.ndarray) -> np.ndarray:
    return np.maximum(x, 0.0)


def _softmax(x: np.ndarray) -> np.ndarray:
    shifted = x - np.max(x, axis=-1, keepdims=True)
    exp = np.exp(shifted)
    return exp / np.sum(exp, axis=-1, keepdims=True)


def _apply_activation(x: np.ndarray, activation: str | None) -> np.ndarray:
    if activation == "relu":
        return _relu(x)
    if activation == "softmax":
        return _softmax(x)
    if activation in (None, "linear"):
        return x
    raise ValueError(f"Unsupported activation in lightweight model: {activation}")


def _conv2d_valid(
    x: np.ndarray,
    kernel: np.ndarray,
    bias: np.ndarray | None,
    strides: tuple[int, int] = (1, 1),
    activation: str | None = None,
) -> np.ndarray:
    """2D convolution (channels_last, valid padding) using im2col + BLAS matmul."""
    kh, kw, cin, cout = kernel.shape
    sh, sw = strides
    n, h, w, _ = x.shape

    # (N, H_out, W_out, C_in, kh, kw)
    windows = np.lib.stride_tricks.sliding_window_view(x, (kh, kw), axis=(1, 2))
    if sh != 1 or sw != 1:
        windows = windows[:, ::sh, ::sw, :, :, :]

    _, hout, wout, _, _, _ = windows.shape
    # Transpose to (N, H_out, W_out, kh, kw, C_in) so last 3 dims match kernel
    cols = np.ascontiguousarray(windows.transpose(0, 1, 2, 4, 5, 3)).reshape(
        n * hout * wout, kh * kw * cin
    )
    out = cols @ kernel.reshape(kh * kw * cin, cout)
    if bias is not None:
        out = out + bias
    out = out.reshape(n, hout, wout, cout)
    return _apply_activation(out, activation)


def _max_pool2d_valid(
    x: np.ndarray,
    pool_size: tuple[int, int] = (2, 2),
    strides: tuple[int, int] = (2, 2),
) -> np.ndarray:
    ph, pw = pool_size
    sh, sw = strides
    if ph == sh and pw == sw:
        n, h, w, c = x.shape
        h_trim = (h // ph) * ph
        w_trim = (w // pw) * pw
        return (
            x[:, :h_trim, :w_trim, :]
            .reshape(n, h_trim // ph, ph, w_trim // pw, pw, c)
            .max(axis=(2, 4))
        )
    windows = np.lib.stride_tricks.sliding_window_view(x, (ph, pw), axis=(1, 2))
    windows = windows[:, ::sh, ::sw, :, :, :]
    return windows.max(axis=(4, 5))


def _extract_layer_vars(h5_file: h5py.File, layer_name: str) -> list[np.ndarray]:
    """Read ordered weight arrays (e.g. [kernel, bias]) for a Keras 3 layer."""
    # Keras 3 stores weights under /layers/<layer_name>/vars/0, 1, ...
    candidates = [
        f"layers/{layer_name}/vars",
        f"model_weights/{layer_name}/{layer_name}",
        layer_name,
    ]
    for path in candidates:
        if path in h5_file:
            grp = h5_file[path]
            keys = sorted(grp.keys(), key=lambda k: (int(k) if k.isdigit() else 0, k))
            return [np.asarray(grp[k], dtype=np.float32) for k in keys]
    raise KeyError(f"Weights for layer '{layer_name}' not found in model.weights.h5")


class LightweightKerasCNN:
    """Drop-in inference-only replacement for tf.keras.Sequential CNN models."""

    def __init__(self, keras_path: str) -> None:
        if not os.path.exists(keras_path):
            raise FileNotFoundError(f"Model file not found: {keras_path}")

        with zipfile.ZipFile(keras_path, "r") as zf:
            config = json.loads(zf.read("config.json"))
            weights_bytes = zf.read("model.weights.h5")

        self._layers: list[dict[str, Any]] = []

        # h5py requires a real file path (or file-like with core driver)
        with tempfile.NamedTemporaryFile(suffix=".h5", delete=False) as tmp:
            tmp.write(weights_bytes)
            tmp_path = tmp.name

        try:
            with h5py.File(tmp_path, "r") as h5f:
                for layer_cfg in config["config"]["layers"]:
                    cls_name = layer_cfg["class_name"]
                    cfg = layer_cfg["config"]
                    name = cfg["name"]

                    if cls_name in ("InputLayer", "Dropout"):
                        continue
                    elif cls_name == "Conv2D":
                        vars_list = _extract_layer_vars(h5f, name)
                        self._layers.append(
                            {
                                "type": "Conv2D",
                                "kernel": vars_list[0],
                                "bias": vars_list[1] if len(vars_list) > 1 else None,
                                "strides": tuple(cfg.get("strides", (1, 1))),
                                "activation": cfg.get("activation"),
                            }
                        )
                    elif cls_name == "MaxPooling2D":
                        self._layers.append(
                            {
                                "type": "MaxPooling2D",
                                "pool_size": tuple(cfg.get("pool_size", (2, 2))),
                                "strides": tuple(cfg.get("strides", (2, 2))),
                            }
                        )
                    elif cls_name == "Flatten":
                        self._layers.append({"type": "Flatten"})
                    elif cls_name == "Dense":
                        vars_list = _extract_layer_vars(h5f, name)
                        self._layers.append(
                            {
                                "type": "Dense",
                                "kernel": vars_list[0],
                                "bias": vars_list[1] if len(vars_list) > 1 else None,
                                "activation": cfg.get("activation"),
                            }
                        )
                    else:
                        raise ValueError(f"Unsupported layer type: {cls_name}")
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

    def predict(self, x: np.ndarray, verbose: int = 0) -> np.ndarray:
        """Run forward pass matching tf.keras.Model.predict(x, verbose=0)."""
        out = np.asarray(x, dtype=np.float32)
        for layer in self._layers:
            ltype = layer["type"]
            if ltype == "Conv2D":
                out = _conv2d_valid(
                    out,
                    layer["kernel"],
                    layer["bias"],
                    strides=layer["strides"],
                    activation=layer["activation"],
                )
            elif ltype == "MaxPooling2D":
                out = _max_pool2d_valid(
                    out,
                    pool_size=layer["pool_size"],
                    strides=layer["strides"],
                )
            elif ltype == "Flatten":
                out = out.reshape(out.shape[0], -1)
            elif ltype == "Dense":
                out = out @ layer["kernel"]
                if layer["bias"] is not None:
                    out = out + layer["bias"]
                out = _apply_activation(out, layer["activation"])
        return out
