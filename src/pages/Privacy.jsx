import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Privacy() {
  return (
    <div className="space-y-5">
      <Link to="/settings" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4 mr-1" /> Settings
      </Link>
      <h1 className="font-heading text-2xl font-bold tracking-tight">Privacy Policy</h1>
      <div className="prose prose-sm max-w-none space-y-4 text-sm text-muted-foreground leading-relaxed">
        <Section title="What we collect">
          <p>Your email address (for login), a username you choose, and the goals, quests, and evidence you create. We also store your XP total, level, and streaks to power the game.</p>
        </Section>
        <Section title="Why we collect it">
          <p>To authenticate you, show your progress, run AI quest and verification features, and place you on the global leaderboard if you opt in.</p>
        </Section>
        <Section title="Authentication">
          <p>Passwords are hashed on the server and never stored in plain text. Login sessions are managed with secure tokens. We do not reveal whether an email is registered in login error messages.</p>
        </Section>
        <Section title="AI processing">
          <p>When you generate goals or quests, ask the coach, or submit evidence, your input is sent to an AI model to produce quests, suggestions, or verification results. Inputs and outputs are logged to your account for abuse prevention.</p>
        </Section>
        <Section title="Verification data">
          <p>Notes and photos you submit as evidence are stored and used to confirm quest completion. They are visible only to you. High-value quests may request stronger evidence to keep XP fair.</p>
        </Section>
        <Section title="Leaderboard">
          <p>Only your username, level, and XP appear on the public leaderboard, and only if you keep the opt-in switch on. You can turn it off at any time in Settings.</p>
        </Section>
        <Section title="Delete your data">
          <p>Use Delete account in Settings to permanently erase your goals, quests, XP, achievements, and profile. This action cannot be undone.</p>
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