import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { motion } from "framer-motion";

const QUICK = ["I only have 20 minutes", "I want something easy", "Low energy today", "Surprise me"];

export default function CoachSheet({ open, onOpenChange, onNewQuest }) {
  const [context, setContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const close = () => {
    setResult(null);
    setContext("");
    setError("");
    onOpenChange(false);
  };

  const ask = async (text) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await base44.functions.invoke("aiCoach", { context: text || context });
      setResult(res.data);
      if (res.data?.fresh_quest) onNewQuest?.(res.data.fresh_quest);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "The coach is busy. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(o) => (o ? null : close())}>
      <SheetContent side="bottom" className="rounded-t-3xl p-0 max-h-[90vh] overflow-y-auto overscroll-contain">
        <SheetHeader className="px-5 pt-5 pb-2 text-left">
          <SheetTitle className="font-heading text-lg flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-emerald-600" /> Coach
          </SheetTitle>
          <SheetDescription>Ask for a nudge. You decide whether to act on it.</SheetDescription>
        </SheetHeader>

        <div className="px-5 pb-8 pt-2">
          <div className="flex flex-wrap gap-2 mb-3">
            {QUICK.map((q) => (
              <button
                key={q}
                onClick={() => ask(q)}
                disabled={loading}
                className="text-xs font-medium rounded-full border border-border px-3 py-1.5 hover:bg-muted disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <Textarea
            placeholder="Or describe your situation..."
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={2}
            className="resize-none"
          />

          <Button className="w-full mt-3 h-12 font-medium" onClick={() => ask(context)} disabled={loading || (!context && false)}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Thinking...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" /> Get a suggestion
              </>
            )}
          </Button>

          {error && <p className="text-sm text-destructive mt-3">{error}</p>}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-2xl bg-muted/60 p-4"
            >
              <p className="text-sm text-foreground leading-relaxed">{result.message}</p>
              {result.fresh_quest && (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">New quest added</p>
                  <p className="text-sm font-medium text-emerald-900 mt-1">{result.fresh_quest.title}</p>
                  <p className="text-xs text-emerald-700 mt-0.5">+{result.fresh_quest.xp_reward} XP</p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}