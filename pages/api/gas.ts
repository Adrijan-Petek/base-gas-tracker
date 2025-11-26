
import type { NextApiRequest, NextApiResponse } from "next";

type GasTier = "slow" | "normal" | "fast";

interface GasRecommendation {
  tier: GasTier;
  maxFeeGwei: number;
  maxPriorityFeeGwei: number;
  estConfirmationSeconds: number;
}

interface GasSnapshot {
  chain: "base";
  baseFeeGwei: number;
  blockNumber: number;
  timestamp: string;
  recommendations: GasRecommendation[];
}

function pseudoRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<GasSnapshot>
) {
  const now = Date.now();
  const r = pseudoRandom(now / 60000);
  const baseFeeGwei = 0.3 + r * 0.7; // ~0.3 - 1.0

  const recommendations: GasRecommendation[] = [
    { tier: "slow",   maxFeeGwei: baseFeeGwei*1.1, maxPriorityFeeGwei: 0.02, estConfirmationSeconds: 60 },
    { tier: "normal", maxFeeGwei: baseFeeGwei*1.3, maxPriorityFeeGwei: 0.05, estConfirmationSeconds: 30 },
    { tier: "fast",   maxFeeGwei: baseFeeGwei*1.6, maxPriorityFeeGwei: 0.08, estConfirmationSeconds: 10 },
  ];

  res.status(200).json({
    chain: "base",
    baseFeeGwei,
    blockNumber: Math.floor(10_000_000 + r*100_000),
    timestamp: new Date().toISOString(),
    recommendations
  });
}
