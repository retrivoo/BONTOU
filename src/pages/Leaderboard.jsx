import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import EmptyState from "@/components/EmptyState";
import Avatar from "@/components/Avatar";
import FriendsSheet from "@/components/FriendsSheet";
import { Loader2, Trophy, ShieldCheck, UserPlus } from "lucide-react";
import { useProfile } from "@/lib/ProfileContext";

export default function Leaderboard() {
  const { profile } = useProfile();
  const [mode, setMode] = useState("global");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [friendsCount, setFriendsCount] = useState(0);

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await base44.functions.invoke("getLeaderboard", { friends_only: mode === "friends" });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Could not load the leaderboard.");
      setData({ leaderboard: [], my_rank: null });
    }
  }, [mode]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    base44.entities.Friend.filter({})
      .then((f) => setFriendsCount((f || []).length))
      .catch(() => {});
  }, [friendsOpen]);

  const podium = ["bg-amber-100 text-amber-700", "bg-slate-100 text-slate-600", "bg-orange-100 text-orange-700"];

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Leaderboard</h1>
          <p className="text-sm text-muted-foreground">Real players. Real XP. No fakes.</p>
        </div>
        <button onClick={() => setFriendsOpen(true)} className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
          <UserPlus className="w-4 h-4" /> Rivals
          {friendsCount > 0 && <span className="ml-1 rounded-full bg-emerald-100 text-emerald-700 text-xs px-1.5">{friendsCount}</span>}
        </button>
      </div>

      <div className="grid grid-cols-2 rounded-2xl border border-border p-1 text-sm font-medium">
        <button onClick={() => setMode("global")} className={`py-2 rounded-xl ${mode === "global" ? "bg-foreground text-background" : "text-muted-foreground"}`}>Global</button>
        <button onClick={() => setMode("friends")} className={`py-2 rounded-xl ${mode === "friends" ? "bg-foreground text-background" : "text-muted-foreground"}`}>Friends</button>
      </div>

      {profile && data?.my_rank && (
        <div className="rounded-2xl bg-slate-900 text-white p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-white/60">Your rank</p>
            <p className="font-heading text-2xl font-bold">#{data.my_rank}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{profile.username}</p>
            <p className="text-xs text-white/60">Level {profile.level} · {(profile.xp_total || 0).toLocaleString()} XP</p>
          </div>
        </div>
      )}

      {data === null ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <p className="text-sm text-destructive text-center py-8">{error}</p>
      ) : data.leaderboard.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title={mode === "friends" ? "No rivals yet" : "No rankings yet"}
          hint={mode === "friends" ? "Add rivals to compete head-to-head." : "Complete quests to earn XP and claim the top spot."}
        />
      ) : (
        <div className="space-y-2">
          {data.leaderboard.map((row) => (
            <div
              key={row.rank}
              className={`flex items-center gap-3 rounded-2xl border p-3 ${
                row.is_you ? "border-emerald-300 bg-emerald-50/60" : "border-border bg-card"
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${podium[row.rank - 1] || "bg-muted text-muted-foreground"}`}>
                {row.rank}
              </div>
              <Avatar name={row.username} color={row.avatar_color} url={row.avatar_url} className="w-9 h-9" textClass="text-sm" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">
                  {row.username} {row.is_you && <span className="text-emerald-600 text-xs">(you)</span>}
                </p>
                <p className="text-xs text-muted-foreground">Level {row.level}</p>
              </div>
              <p className="font-heading font-bold text-sm">{row.xp_total.toLocaleString()} XP</p>
            </div>
          ))}
        </div>
      )}

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground pt-1">
        <ShieldCheck className="w-3.5 h-3.5" /> Only players who opted in appear here.
      </p>

      <FriendsSheet open={friendsOpen} onOpenChange={setFriendsOpen} onChanged={load} />
    </div>
  );
}