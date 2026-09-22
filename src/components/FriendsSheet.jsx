import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Avatar from "@/components/Avatar";
import { Loader2, X } from "lucide-react";
import { useProfile } from "@/lib/ProfileContext";

export default function FriendsSheet({ open, onOpenChange, onChanged }) {
  const { profile } = useProfile();
  const [friends, setFriends] = useState([]);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const list = await base44.entities.Friend.filter({});
      setFriends(list || []);
    } catch (e) {
      setFriends([]);
    }
  };

  useEffect(() => {
    if (open) load();
  }, [open]);

  const add = async () => {
    const u = username.trim().replace(/[^a-zA-Z0-9_]/g, "");
    if (u.length < 2) {
      setError("Enter a valid username.");
      return;
    }
    if (u === profile?.username) {
      setError("That's you.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const found = await base44.entities.UserProfile.filter({ username: u });
      const f = found?.[0];
      if (!f) {
        setError("No player with that username.");
        setLoading(false);
        return;
      }
      if (friends.some((x) => x.friend_user_id === f.user_id)) {
        setError("Already your rival.");
        setLoading(false);
        return;
      }
      await base44.entities.Friend.create({ friend_user_id: f.user_id, friend_username: f.username });
      setUsername("");
      await load();
      onChanged?.();
    } catch (e) {
      setError(e.message || "Could not add.");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    try {
      await base44.entities.Friend.delete(id);
      await load();
      onChanged?.();
    } catch (e) {}
  };

  return (
    <Sheet open={open} onOpenChange={(o) => (o ? null : onOpenChange(false))}>
      <SheetContent side="bottom" className="rounded-t-3xl p-0 max-h-[90vh] overflow-y-auto overscroll-contain">
        <SheetHeader className="px-5 pt-5 pb-2 text-left">
          <SheetTitle className="font-heading text-lg">Your rivals</SheetTitle>
          <SheetDescription>Add players by username to compete head-to-head.</SheetDescription>
        </SheetHeader>
        <div className="px-5 pb-8 pt-3 space-y-4">
          <div className="flex gap-2">
            <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" maxLength={20} />
            <Button onClick={add} disabled={loading} className="shrink-0">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add"}
            </Button>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {friends.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No rivals yet. Add one above.</p>
          ) : (
            <div className="space-y-2">
              {friends.map((f) => (
                <div key={f.id} className="flex items-center gap-3 rounded-xl border border-border p-2.5">
                  <Avatar name={f.friend_username} color="emerald" className="w-8 h-8" textClass="text-xs" />
                  <span className="flex-1 text-sm font-medium">{f.friend_username}</span>
                  <button onClick={() => remove(f.id)} aria-label={`Remove ${f.friend_username}`} className="text-muted-foreground hover:text-destructive p-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}