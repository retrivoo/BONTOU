import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useProfile } from "@/lib/ProfileContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { COLOR_KEYS, colorOf } from "@/lib/goalColors";
import { Loader2, LogOut, ChevronRight, FileText, Shield, Info } from "lucide-react";

export default function Settings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { profile, refresh } = useProfile();
  const [username, setUsername] = useState(profile?.username || "");
  const [color, setColor] = useState(profile?.avatar_color || "emerald");
  const [optIn, setOptIn] = useState(profile?.leaderboard_opt_in ?? true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [deleting, setDeleting] = useState(false);

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      await base44.functions.invoke("updateProfile", {
        username, avatar_color: color, leaderboard_opt_in: optIn,
      });
      await refresh();
      setMsg("Saved.");
      setTimeout(() => setMsg(""), 2000);
    } catch (err) {
      setMsg(err.response?.data?.error || "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async () => {
    setDeleting(true);
    try {
      await base44.functions.invoke("deleteAccount", {});
    } catch (e) {
      // continue to logout
    }
    logout(false);
    window.location.href = "/login";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold tracking-tight">Settings</h1>
        <Link to="/profile" className="text-sm text-muted-foreground hover:text-foreground">Back</Link>
      </div>

      <section className="space-y-4">
        <h2 className="font-heading text-base font-semibold">Profile</h2>
        <div className="space-y-2">
          <Label>Username</Label>
          <Input value={username} onChange={(e) => setUsername(e.target.value)} maxLength={20} />
        </div>
        <div className="space-y-2">
          <Label>Avatar color</Label>
          <div className="flex flex-wrap gap-2">
            {COLOR_KEYS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-11 h-11 rounded-full ${colorOf(c).dot} ${color === c ? "ring-2 ring-offset-2 ring-foreground" : ""}`}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border p-3">
          <div>
            <p className="font-medium text-sm">Show on leaderboard</p>
            <p className="text-xs text-muted-foreground">Others can see your rank and XP.</p>
          </div>
          <Switch checked={optIn} onCheckedChange={setOptIn} />
        </div>
        <Button className="w-full h-11" onClick={save} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          Save changes
        </Button>
        {msg && <p className="text-sm text-center text-emerald-600">{msg}</p>}
      </section>

      <section className="space-y-2">
        <h2 className="font-heading text-base font-semibold">Legal & info</h2>
        <Link to="/privacy" className="flex items-center gap-3 rounded-xl border border-border p-3.5 hover:bg-muted">
          <Shield className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm">Privacy Policy</span>
          <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
        </Link>
        <Link to="/terms" className="flex items-center gap-3 rounded-xl border border-border p-3.5 hover:bg-muted">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm">Terms & Conditions</span>
          <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
        </Link>
        <Link to="/about" className="flex items-center gap-3 rounded-xl border border-border p-3.5 hover:bg-muted">
          <Info className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm">About</span>
          <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
        </Link>
      </section>

      <section className="space-y-3">
        <Button variant="outline" className="w-full h-11" onClick={() => logout()}>
          <LogOut className="w-4 h-4 mr-2" /> Log out
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="w-full h-11 text-destructive hover:text-destructive">
              Delete account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your account?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes your goals, quests, XP, and profile. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={doDelete}
                disabled={deleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Delete forever
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </div>
  );
}