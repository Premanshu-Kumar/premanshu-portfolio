"""Packs project data for the browser.

Usage: python scripts/build_data.py <folder with ASTRA and Airlytics checkouts> <ASTRA catalogue csv>

Writes public/data/stars.bin  (int8, stars x SAMPLES, phase-folded brightness)
       public/data/stars.json (class, TIC id and period for each row, same order)
       public/data/fares.json (Airlytics hold-out actual/predicted pairs)
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

SAMPLES = 120
OUT = Path(__file__).resolve().parent.parent / "public" / "data"
ORDER = ["eclipsing_binary", "rr_lyrae", "cepheid", "solar_like", "stable"]


def circular_smooth(y, width):
    k = np.hanning(width + 2)[1:-1]
    k /= k.sum()
    pad = len(y)
    return np.convolve(np.concatenate([y, y, y]), k, "same")[pad:2 * pad]


def stars(repo: Path, catalogue: Path):
    table = pd.read_csv(catalogue)
    rows, meta = [], []
    for n, cls in enumerate(ORDER):
        # Alternate the sort so neighbouring classes meet at similar periods.
        part = table[table.astra_class == cls].sort_values("period", ascending=n % 2 == 0)
        for star in part.itertuples():
            y = np.load(repo / f"astra-platform/data/processed/TIC_{star.tic_id}/folded_flux_200.npy")
            y = circular_smooth(y.astype(float), 5)
            y = np.interp(np.linspace(0, len(y), SAMPLES, endpoint=False), np.arange(len(y)), y, period=len(y))
            y -= np.median(y)
            y /= np.percentile(np.abs(y), 98) + 1e-9
            y = np.clip(y, -1.4, 1.4) / 1.4
            # Phase zero is arbitrary, so line stars up by their strongest feature.
            s = circular_smooth(y, 9)
            peak = int(np.argmin(s)) if cls == "eclipsing_binary" else int(np.argmax(s))
            rows.append(np.roll(y, SAMPLES // 2 - peak))
            meta.append([n, int(star.tic_id), round(float(star.period), 3)])
    data = np.round(np.stack(rows) * 127).astype(np.int8)
    (OUT / "stars.bin").write_bytes(data.tobytes())
    (OUT / "stars.json").write_text(json.dumps({"samples": SAMPLES, "classes": ORDER, "stars": meta}, separators=(",", ":")))
    print("stars", data.shape)


def fares(repo: Path):
    t = pd.read_csv(repo / "outputs/phase8/selected_model_holdout_predictions.csv")
    pairs = t.iloc[:, :2].round().astype(int).values.tolist()
    (OUT / "fares.json").write_text(json.dumps(pairs, separators=(",", ":")))
    print("fares", len(pairs), "MAE", (t.iloc[:, 0] - t.iloc[:, 1]).abs().mean())


if __name__ == "__main__":
    root = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    stars(root / "ASTRA", Path(sys.argv[2]))
    fares(root / "Airlytics")
