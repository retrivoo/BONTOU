import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { celebrateLevelUp } from "@/lib/celebrate";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, CheckCircle2, Sparkles, Camera, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";

export default function CompleteQuestSheet({ open, onOpenChange, quest, onDone }) {
  const { toast } = useToast();
  const [note, setNote] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const vlevel = quest?.verification_level || "low";
  const needsEvidence = vlevel !== "low";

  const reset = () => {
    setNote("");
    setPhotoUrl("");
    setResult(null);
    setError("");
  };

  const close = () => {
    reset();
    onOpenChange(false);
  };

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await base44.integrations.Core.UploadPublicFile({ file });
      setPhotoUrl(res.file_url);
    } catch (err) {
      setError("Could not upload that photo. Try again.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (!quest) return;
    setError("");
    if (needsEvidence && !note.trim() && !photoUrl) {
      setError("Add a short note or a photo so we can confirm your work.");
      return;
    }
    // Optimistic: close the sheet and remove the quest locally before the API resolves.
    onDone?.({ optimistic: true, quest });
    close();
    try {
      const res = await base44.functions.invoke("completeQuest", {
        quest_id: quest.id,
        evidence_text: note.trim(),
        evidence_file_url: photoUrl,
      });
      const r = res.data;
      if (r.leveled_up) {
        celebrateLevelUp();
        toast({ title: `Level ${r.new_level} reached!`, description: r.feedback });
      } else {
        toast({ title: `+${r.xp_awarded} XP`, description: r.feedback });
      }
      if (r.new_achievements?.length) {
        r.new_achievements.forEach((a) => toast({ title: "Achievement unlocked", description: a.name }));
      }
      onDone?.({ refresh: true });
    } catch (err) {
      toast({
        title: "Couldn't complete that",
        description: err.response?.data?.error || err.message || "Try again.",
        variant: "destructive",
      });
      onDone?.({ rollback: true, quest });
    }
  };

  const finish = () => {
    onDone?.(result);
    close();
  };

  return (
    <Sheet open={open} onOpenChange={(o) => (o ? null : close())}>
      <SheetContent side="bottom" className="rounded-t-3xl p-0 max-h-[90vh] overflow-y-auto overscroll-contain">
        <SheetHeader className="px-5 pt-5 pb-2 text-left">
          <SheetTitle className="font-heading text-lg">{quest?.title}</SheetTitle>
          <SheetDescription className="text-sm">
            {quest?.description || "Complete this quest in your own time."}
          </SheetDescription>
        </SheetHeader>

        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-5 pb-8 pt-3"
            >
              <ResultView result={result} onFinish={finish} />
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 pb-8 pt-2">
              {needsEvidence && (
                <div className="space-y-3">
                  <Textarea
                    placeholder={vlevel === "high" ? "What did you actually do?" : "What did you do?"}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    className="resize-none"
                  />
                  {vlevel === "high" && (
                    <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 hover:bg-muted">
                        <Camera className="w-4 h-4" />
                        {photoUrl ? "Photo added" : uploading ? "Uploading..." : "Add photo"}
                      </span>
                      <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} disabled={uploading} />
                    </label>
                  )}
                </div>
              )}
              {!needsEvidence && (
                <p className="text-sm text-muted-foreground">
                  Mark this one done whenever you finish it. No pressure on when.
                </p>
              )}

              {error && (
                <p className="text-sm text-destructive mt-3 flex items-start gap-1.5">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  {error}
                </p>
              )}

              <Button
                className="w-full mt-5 h-12 font-medium"
                onClick={submit}
                disabled={submitting || uploading}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...
                  </>
                ) : (
                  <>Complete for +{quest?.xp_reward} XP</>
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </SheetContent>
    </Sheet>
  );
}

function ResultView({ result, onFinish }) {
  const ok = result.status === "verified";
  useEffect(() => {
    if (result.leveled_up) celebrateLevelUp();
  }, [result.leveled_up]);
  return (
    <div className="text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 16 }}
        className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
          ok ? "bg-emerald-100" : "bg-amber-100"
        }`}
      >
        {ok ? <CheckCircle2 className="w-8 h-8 text-emerald-600" /> : <AlertTriangle className="w-8 h-8 text-amber-600" />}
      </motion.div>

      <h3 className="font-heading text-xl font-bold">
        {ok ? `+${result.xp_awarded} XP` : result.status === "needs_more_evidence" ? "Almost there" : "Held for review"}
      </h3>
      <p className="text-sm text-muted-foreground mt-1.5 px-2">{result.feedback}</p>

      {result.leveled_up && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-4 py-2"
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-semibold">Level {result.new_level} reached</span>
        </motion.div>
      )}

      {result.new_achievements?.length > 0 && (
        <div className="mt-4 space-y-2">
          {result.new_achievements.map((a) => (
            <div key={a.slug} className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-sm">
              <span className="font-semibold text-amber-800">Achievement: {a.name}</span>
            </div>
          ))}
        </div>
      )}

      <Button className="w-full mt-6 h-12 font-medium" onClick={onFinish}>
        Done
      </Button>
    </div>
  );
}