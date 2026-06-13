import { QrCode, MousePointerClick, Sparkles } from "lucide-react";

const STEPS = [
  {
    icon: QrCode,
    title: "1. Diner scans the QR code",
    body: "Each table has its own QR code. A quick scan opens your menu instantly in the browser — no app, no login, no friction.",
  },
  {
    icon: MousePointerClick,
    title: "2. Taps a dish",
    body: "They browse beautiful menu cards with photos, prices, and dietary tags, then tap “View on My Table” on any AR-enabled dish.",
  },
  {
    icon: Sparkles,
    title: "3. Sees it life-size in AR",
    body: "The dish appears as a life-size 3D model on their real table through the phone camera — Scene Viewer on Android, AR Quick Look on iPhone.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          How It Works
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-ink-secondary">
          Three steps from a printed QR code to a life-size dish on the table.
        </p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="rounded-xl border border-border bg-surface p-6"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gold/10 text-gold">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
