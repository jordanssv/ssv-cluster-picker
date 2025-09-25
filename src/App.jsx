import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link as LinkIcon, ChevronRight, Server } from "lucide-react";

// Minimal, beautiful, single-file React app
// How to run locally (one quick option):
// 1) Create a new Vite React project: `npm create vite@latest ssv-cluster-picker -- --template react`
// 2) Replace src/App.jsx contents with this file's default export.
// 3) `npm i framer-motion lucide-react`
// 4) Add Tailwind if you want the exact styling (https://tailwindcss.com/docs/guides/vite)
// 5) `npm run dev` to launch locally.
//
// This component renders a simple UI to select a cluster size, enter operator IDs,
// shows a live URL preview, and navigates in the same tab when "Pick Cluster" is pressed.

const CLUSTER_SIZES = [4, 7, 10, 13];

export default function App() {
  const [clusterSize, setClusterSize] = useState(4);
  const [ids, setIds] = useState(() => Array.from({ length: 4 }, () => ""));

  const baseUrl = "https://app.ssv.network/join/validator/select-operators?id=";

  const link = useMemo(() => {
    const filled = ids.map(s => s.trim()).filter(Boolean);
    return baseUrl + filled.join(",");
  }, [ids]);

  const allFilled = useMemo(() => ids.every(v => v.trim().length > 0), [ids]);

  function handleClusterChange(newSize) {
    setClusterSize(newSize);
    setIds(prev => {
      const next = [...prev];
      // Extend or truncate to the new size
      if (next.length < newSize) {
        while (next.length < newSize) next.push("");
      } else if (next.length > newSize) {
        next.length = newSize;
      }
      return next;
    });
  }

  function setIdAt(index, value) {
    // Only allow digits
    const digitsOnly = value.replace(/\D+/g, "");
    setIds(prev => {
      const next = [...prev];
      next[index] = digitsOnly;
      return next;
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!allFilled) return;
    window.location.href = link; // same-tab navigation
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-6">
      <main className="w-full max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl border border-neutral-800 bg-neutral-900/60 backdrop-blur p-6 shadow-2xl"
        >
          <header className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-2xl bg-neutral-800"><Server size={18} /></div>
            <h1 className="text-xl font-semibold tracking-tight">SSV Cluster Picker</h1>
          </header>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Cluster size selector */}
            <div>
              <label className="block text-sm mb-2 text-neutral-300">Cluster size</label>
              <div className="grid grid-cols-4 gap-2">
                {CLUSTER_SIZES.map(size => (
                  <button
                    type="button"
                    key={size}
                    onClick={() => handleClusterChange(size)}
                    className={[
                      "h-10 rounded-2xl border text-sm transition-colors",
                      size === clusterSize
                        ? "border-neutral-200 bg-neutral-100 text-neutral-900"
                        : "border-neutral-700 hover:border-neutral-500",
                    ].join(" ")}
                    aria-pressed={size === clusterSize}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Operator IDs */}
            <div>
              <label className="block text-sm mb-2 text-neutral-300">
                Operator IDs ({clusterSize})
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AnimatePresence initial={false}>
                  {ids.map((val, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className=""
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-neutral-400 w-6 text-right select-none">
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="e.g. 234"
                          value={val}
                          onChange={e => setIdAt(idx, e.target.value)}
                          className="flex-1 h-10 rounded-2xl bg-neutral-900 border border-neutral-700 focus:border-neutral-400 outline-none px-3 text-sm"
                        />
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Live URL preview */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-neutral-300">
                <LinkIcon size={16} />
                <span>Live link preview</span>
              </div>
              <pre className="overflow-x-auto rounded-2xl bg-neutral-950 border border-neutral-800 p-3 text-xs leading-relaxed">
                <code>
                  {baseUrl}
                  <span className="text-neutral-400">{ids.filter(Boolean).join(',')}</span>
                </code>
              </pre>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={!allFilled}
                className={[
                  "inline-flex items-center gap-2 h-11 px-4 rounded-2xl text-sm font-medium",
                  "transition-transform active:scale-[0.99]",
                  allFilled
                    ? "bg-white text-neutral-900 hover:bg-neutral-200"
                    : "bg-neutral-800 text-neutral-500 cursor-not-allowed",
                ].join(" ")}
                aria-disabled={!allFilled}
              >
                Pick Cluster <ChevronRight size={16} />
              </button>
            </div>
          </form>
        </motion.div>

        <p className="text-center text-xs text-neutral-500 mt-4">
          IDs are restricted to digits. Link opens in the same tab.
        </p>
      </main>
    </div>
  );
}
