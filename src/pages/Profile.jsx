import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useProfile } from "@/lib/ProfileContext";
import LevelHeader from "@/components/LevelHeader";
import Avatar from "@/components/Avatar";
import { colorOf } from "@/lib/goalColors";
import { Settings, ChevronRight, Trophy, Camera, Loader2 } from "lucide-react";

export default function Profile() {
  const { profile, refresh } = useProfile();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  if (!profile) {
    return <div className="flex justify-center py-16 text-sm text-muted-foreground">Loading profile...</div>;
  }
  const color = colorOf(profile.avatar_color);

  const onPickFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      await base44.functions.invoke("updateProfile", { avatar_url: file_url });
      await refresh();
    } catch (err) {
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold tracking-tight">Profile</h1>
        <Link to="/settings">
          <button aria-label="Settings" className="text-muted-foreground hover:text-foreground">
            <Settings className="w-5 h-5" />
          </button>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Avatar name={profile.username} color={profile.avatar_color} url={profile.avatar_url} className="w-16 h-16 rounded-2xl" textClass="text-2xl font-heading" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-background border border-border flex items-center justify-center shadow-sm disabled:opacity-60"
            title="Change photo"
            aria-label="Change profile photo"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickFile} />
        </div>
        <div>
          <p className="font-heading text-xl font-bold">{profile.username}</p>
          <p className="text-sm text-muted-foreground">Level {profile.level || 1}</p>
        </div>
      </div>

      <LevelHeader profile={profile} />

      <div className="grid grid-cols-3 gap-3">
        <Stat label="XP" value={(profile.xp_total || 0).toLocaleString()} />
        <Stat label="Quests" value={profile.quests_completed || 0} />
        <Stat label="Streak" value={`${profile.streak_days || 0}d`} />
      </div>

      <Link to="/leaderboard" className="block rounded-2xl border border-border bg-card p-4 flex items-center gap-3 hover:border-foreground/15">
        <Trophy className="w-5 h-5 text-amber-500" />
        <span className="font-medium">Leaderboard</span>
        <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
      </Link>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 text-center">
      <p className="font-heading text-xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}