import Link from "next/link";
import { Megaphone, Smartphone, LineChart, CreditCard } from "lucide-react";

export default function DasesaPromoRail() {
  return (
    <section
      aria-labelledby="dasesa-rail-title"
      className="w-full rounded-2xl border border-slate-200 bg-slate-50 shadow-sm p-6 sm:p-8 dark:bg-slate-900 dark:border-slate-800"
    >
      <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-[linear-gradient(90deg,#1E2A5E,#FDB813,#007B3E)]" />
      <div className="mb-3 flex items-center justify-between">
        <h3 id="dasesa-rail-title" className="text-xl font-bold tracking-tight">
          Sponsored • Dasesa for Researchers & Institutions
        </h3>
        <Link
          href="https://dasesa.example.com"
          target="_blank"
          className="text-sm underline underline-offset-4"
        >
          Learn more
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Feature
          icon={<Megaphone className="h-5 w-5" />}
          title="Paid survey campaigns"
          text="Join or host ethically-run paid surveys with transparent payouts."
        />
        <Feature
          icon={<Smartphone className="h-5 w-5" />}
          title="Modern field tools"
          text="Offline forms, GPS, media capture, device checks & fraud controls."
        />
        <Feature
          icon={<LineChart className="h-5 w-5" />}
          title="Insights & dashboards"
          text="Track participation, quality metrics, and realtime progress."
        />
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href="https://dasesa.example.com/surveys"
          target="_blank"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--eri-deep-blue)] px-4 py-2 text-white"
        >
          <CreditCard className="h-4 w-4" />
          Start earning with surveys
        </Link>
        <Link
          href="https://dasesa.example.com/contact"
          target="_blank"
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          Talk to our team
        </Link>
      </div>
    </section>
  );
}

function Feature({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:bg-slate-800/40 dark:border-slate-700">
      <div className="mb-2 flex items-center gap-2 text-[var(--eri-emerald)]">
        {icon}
        <div className="font-semibold">{title}</div>
      </div>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
