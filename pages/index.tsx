
import { useEffect, useState } from "react";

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

export default function Home() {
  const [data, setData] = useState<GasSnapshot | null>(null);
  const [threshold, setThreshold] = useState("1.0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchGas = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/gas");
      const json: GasSnapshot = await res.json();
      setData(json);
    } catch (e) {
      setError("Failed to load gas data");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchGas();
  }, []);

  const thr = parseFloat(threshold);
  const below = data && !Number.isNaN(thr) && data.baseFeeGwei <= thr;

  return (
    <div className="card">
      <h1>Base Gas Tracker + Alerts</h1>
      <p>Simulated Base gas feed. Replace API logic with real provider.</p>

      <div style={{marginTop:16}}>
        <label>Alert threshold (base fee gwei)</label>
        <div style={{marginTop:4}}>
          <input
            style={{padding:8,borderRadius:8,border:"1px solid #4b5563",width:"120px"}}
            value={threshold}
            onChange={e=>setThreshold(e.target.value)}
            type="number"
            step="0.1"
          />
          <button
            style={{marginLeft:8,padding:"8px 14px",borderRadius:8,border:"none",background:"#38bdf8",color:"#020617",fontWeight:600}}
            onClick={fetchGas}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {error && <p style={{color:"#fecaca",marginTop:8}}>{error}</p>}

      {data && (
        <div style={{marginTop:24}}>
          <h2 style={{marginBottom:4}}>Current Base gas</h2>
          <div style={{fontSize:24,fontWeight:700}}>
            {data.baseFeeGwei.toFixed(3)} gwei
          </div>
          <div style={{fontSize:12,color:"#9ca3af"}}>
            Block #{data.blockNumber} · {new Date(data.timestamp).toLocaleTimeString()}
          </div>

          <div style={{marginTop:16}}>
            {data.recommendations.map((t)=>(
              <div key={t.tier} style={{fontSize:12,marginTop:4}}>
                <strong>{t.tier.toUpperCase()}</strong>: {t.maxFeeGwei.toFixed(3)} max fee, {t.maxPriorityFeeGwei.toFixed(3)} priority, ~{t.estConfirmationSeconds}s
              </div>
            ))}
          </div>

          {!Number.isNaN(thr) && (
            <div style={{
              marginTop:16,
              padding:10,
              borderRadius:10,
              fontSize:12,
              background: below ? "rgba(22,163,74,0.2)" : "rgba(127,29,29,0.35)",
              border: below ? "1px solid #22c55e" : "1px solid #f97373"
            }}>
              {below ? (
                <>✅ Gas is at or below your threshold ({thr.toFixed(2)} gwei).</>
              ) : (
                <>⚠️ Gas is above your threshold ({thr.toFixed(2)} gwei). You may want to wait.</>
              )}
            </div>
          )}
        </div>
      )}

      {!data && !error && (
        <p style={{marginTop:16,fontSize:12,color:"#9ca3af"}}>Loading gas snapshot...</p>
      )}
    </div>
  );
}
