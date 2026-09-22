import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Terms() {
  return (
    <div className="space-y-5">
      <Link to="/settings" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4 mr-1" /> Settings
      </Link>
      <h1 className="font-heading text-2xl font-bold tracking-tight">Terms & Conditions</h1>
      <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
        <Section title="Using Goalaso">
          <p>Goalaso Of The Day is a goal and progress game. You are responsible for your own activity and for acting honestly. The app does not tell you when to do anything; you choose your own time.</p>
        </Section>
        <Section title="Fair play">
          <p>XP is awarded by the server based on verification. Attempting to farm XP, submit fake evidence, or manipulate the AI may result in reduced or denied XP, stronger verification, or review flags. The system, not the AI, decides your XP.</p>
        </Section>
        <Section title="AI features">
          <p>AI-generated quests, coaching, and verification are suggestions and checks, not guarantees. Outputs may be imperfect. You remain responsible for your own decisions and safety during any activity.</p>
        </Section>
        <Section title="Leaderboard integrity">
          <p>The leaderboard reflects real player data. We do not tolerate fake accounts or ranking manipulation and may remove entries that violate these terms.</p>
        </Section>
        <Section title="Accounts">
          <p>You can delete your account and all associated data at any time from Settings. We may suspend accounts that abuse the service.</p>
        </Section>
        <Section title="No warranty">
          <p>The service is provided as is. We do not guarantee uninterrupted availability or specific results from using the app.</p>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h2 className="font-heading text-base font-semibold text-foreground mb-1">{title}</h2>
      {children}
    </div>
  );
}