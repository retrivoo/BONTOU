import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function About() {
  return (
    <div className="space-y-5">
      <Link to="/settings" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4 mr-1" /> Settings
      </Link>
      <h1 className="font-heading text-2xl font-bold tracking-tight">About Goalaso</h1>
      <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
        <p>
          Goalaso Of The Day turns meaningful progress into a game. Pick a goal, get interesting quests, complete them on your own time, verify your work, and earn XP to level up and climb the leaderboard.
        </p>
        <p>
          There are no forced routines or schedules here. You decide when to act. The app is built around freedom, fair XP, and useful AI that supports you instead of bossing you around.
        </p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 text-center">
        <p className="text-sm text-muted-foreground">Made with love by The M Rayen A</p>
      </div>
    </div>
  );
}