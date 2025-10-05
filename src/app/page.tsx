import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import HomeContent from "@/components/home/home-content";
import { Newspaper, Camera, GraduationCap, Building2, Trophy, BookOpen, Network, AlertTriangle } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950">
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/document-uploads/Gemini_Generated_Image_lh585ulh585ulh58-1758796947457.png"
            alt="Research background"
            fill
            className="object-cover scale-[1.03]"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/10" />
          {/* Animated overlay dots */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-20 left-20 w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <div className="absolute top-40 right-32 w-3 h-3 bg-blue-400 rounded-full animate-pulse delay-150" />
            <div className="absolute bottom-32 left-1/4 w-2 h-2 bg-yellow-400 rounded-full animate-pulse delay-300" />
          </div>
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:py-32 text-white">
          <div className="max-w-3xl">
            <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-emerald-500/20 backdrop-blur-sm border border-emerald-400/30 text-emerald-100 text-sm font-medium">
              ✨ Updated Weekly with Fresh Data
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl drop-shadow-lg">
              ERI — Ethiopian Research Index
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-slate-100 drop-shadow">
              Weekly updates, rankings, and stories from Ethiopian research
            </p>

            {/* Search → /works */}
            <form className="mt-8 flex flex-col sm:flex-row gap-3" action="/works" method="get">
              <Input
                name="query"
                placeholder="Search works, authors, institutions..."
                className="h-14 flex-1 bg-white/95 backdrop-blur text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-[#007B3E] border-2 border-white/50 shadow-xl"
              />
              <Button type="submit" className="h-14 px-8 text-base font-semibold shadow-xl hover:shadow-2xl transition-all">
                Search
              </Button>
            </form>

            {/* Pills quick links */}
            <div className="mt-8 flex flex-wrap gap-2.5 text-sm">
              {[
                { href: "#featured-news", label: "Stories", icon: Newspaper },
                { href: "#snapshot", label: "Snapshot", icon: Camera },
                { href: "#top-authors", label: "Top Authors", icon: GraduationCap },
                { href: "#top-institutions", label: "Top Institutions", icon: Building2 },
                { href: "#top-articles", label: "Top Cited Articles", icon: Trophy },
                { href: "#top-journals", label: "Top Journals", icon: BookOpen },
                { href: "#top-collaborations", label: "Top Collaborations", icon: Network },
                { href: "#retractions", label: "Retractions", icon: AlertTriangle },
              ].map((l) => {
                const Icon = l.icon;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="group relative rounded-full bg-white/15 hover:bg-[#007B3E]/90 backdrop-blur-md px-4 py-2.5 transition-all duration-300 hover:scale-105 border border-white/30 hover:border-emerald-400/60 shadow-lg hover:shadow-emerald-500/20 flex items-center gap-2"
                  >
                    <Icon className="w-4 h-4 opacity-80 group-hover:opacity-100 transition-opacity" />
                    <span className="font-medium">{l.label}</span>
                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-emerald-400/0 via-emerald-400/10 to-emerald-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* wave separator */}
        <div className="relative -mb-2">
          <svg className="block w-full drop-shadow-2xl" viewBox="0 0 1440 64" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,64 C360,8 1080,120 1440,64 L1440,0 L0,0 Z" fill="var(--background, #fff)" />
          </svg>
        </div>
      </section>

      {/* Sticky mini-nav */}
      <nav className="sticky top-0 z-30 hidden lg:flex items-center justify-center gap-6 border-b border-slate-200/60 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl py-3 text-sm shadow-sm">
        <a href="#featured-news" className="hover:text-[var(--eri-emerald)] dark:hover:text-[var(--eri-emerald)] transition-colors font-medium">Stories</a>
        <a href="#snapshot" className="hover:text-[var(--eri-emerald)] dark:hover:text-[var(--eri-emerald)] transition-colors font-medium">Snapshot</a>
        <a href="#top-authors" className="hover:text-[var(--eri-emerald)] dark:hover:text-[var(--eri-emerald)] transition-colors font-medium">Authors</a>
        <a href="#top-institutions" className="hover:text-[var(--eri-emerald)] dark:hover:text-[var(--eri-emerald)] transition-colors font-medium">Institutions</a>
        <a href="#top-articles" className="hover:text-[var(--eri-emerald)] dark:hover:text-[var(--eri-emerald)] transition-colors font-medium">Articles</a>
        <a href="#top-journals" className="hover:text-[var(--eri-emerald)] dark:hover:text-[var(--eri-emerald)] transition-colors font-medium">Journals</a>
        <a href="#top-collaborations" className="hover:text-[var(--eri-emerald)] dark:hover:text-[var(--eri-emerald)] transition-colors font-medium">Collaborations</a>
        <a href="#retractions" className="hover:text-[var(--eri-emerald)] dark:hover:text-[var(--eri-emerald)] transition-colors font-medium">Retractions</a>
        <a href="#templates" className="hover:text-[var(--eri-emerald)] dark:hover:text-[var(--eri-emerald)] transition-colors font-medium">Templates</a>
      </nav>

      {/* All sections now handled by HomeContent wrapper */}
      <HomeContent />
    </div>
  );
}