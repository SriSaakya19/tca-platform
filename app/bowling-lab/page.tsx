
"use client";

import { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  ExternalLink,
  ShieldCheck,
  Target,
  Video,
  RefreshCw,
} from "lucide-react";

const BOWLING_LAB_URL =
  "https://cricket-alchemist-bowling-lab-8819.streamlit.app/?embed=true";
export default function BowlingLabPage() {
  const [loading, setLoading] = useState(true);
  const [embedError, setEmbedError] = useState(false);

  return (
    <main className="min-h-screen bg-[#0A1931] text-[#F4E7D6]">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#D2B48C]/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(210,180,140,0.16),transparent_55%)]" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
          <div className="mb-7 flex items-center gap-3 text-[#D2B48C]">
            <Activity size={22} strokeWidth={1.5} />
            <span className="text-xs tracking-[0.35em]">
              THE CRICKET ALCHEMIST
            </span>
          </div>

          <p className="mb-4 text-xs tracking-[0.3em] text-[#B3CFE5]">
            CRICKET INTELLIGENCE / SPECIALISED ANALYSIS
          </p>

          <h1 className="max-w-4xl font-serif text-5xl leading-tight md:text-7xl">
            THE BOWLING
            <span className="block text-[#D2B48C]">LAB.</span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-[#B3CFE5] md:text-lg">
            Look beyond the delivery. Explore bowling action,
            movement and biomechanics through video-based
            analysis and visual intelligence.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#workspace"
              className="inline-flex items-center gap-3 rounded-md bg-[#D2B48C] px-7 py-4 text-xs font-bold tracking-widest text-[#0A1931] transition hover:bg-[#F4E7D6]"
            >
              ENTER THE BOWLING LAB
              <ArrowUpRight size={17} />
            </a>

            <a
              href={BOWLING_LAB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-md border border-[#D2B48C]/40 px-7 py-4 text-xs font-bold tracking-widest text-[#D2B48C] transition hover:bg-[#D2B48C]/10"
            >
              OPEN SEPARATELY
              <ExternalLink size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-14 md:grid-cols-3 md:px-10">
        <div className="rounded-xl border border-[#D2B48C]/20 bg-[#102844] p-7 transition hover:border-[#D2B48C]/60">
          <Video className="mb-5 text-[#D2B48C]" size={27} />
          <h2 className="font-serif text-xl">Video Analysis</h2>
          <p className="mt-3 text-sm leading-7 text-[#B3CFE5]">
            Explore bowling action through video-based analysis.
          </p>
        </div>

        <div className="rounded-xl border border-[#D2B48C]/20 bg-[#102844] p-7 transition hover:border-[#D2B48C]/60">
          <Activity className="mb-5 text-[#D2B48C]" size={27} />
          <h2 className="font-serif text-xl">Movement Intelligence</h2>
          <p className="mt-3 text-sm leading-7 text-[#B3CFE5]">
            Examine movement and visual patterns available
            through the analysis.
          </p>
        </div>

        <div className="rounded-xl border border-[#D2B48C]/20 bg-[#102844] p-7 transition hover:border-[#D2B48C]/60">
          <Target className="mb-5 text-[#D2B48C]" size={27} />
          <h2 className="font-serif text-xl">Technical Insights</h2>
          <p className="mt-3 text-sm leading-7 text-[#B3CFE5]">
            Present analysis in a format that supports
            player and coach discussions.
          </p>
        </div>
      </section>

      {/* INTERACTIVE WORKSPACE */}
      <section
        id="workspace"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-20 md:px-10"
      >
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs tracking-[0.3em] text-[#D2B48C]">
              INTERACTIVE WORKSPACE
            </p>

            <h2 className="font-serif text-3xl md:text-5xl">
              YOUR BOWLING
              <span className="text-[#D2B48C]"> WORKSPACE.</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#B3CFE5]">
              Access the original Cricket Alchemist Bowling Lab
              directly within the TCA platform.
            </p>
          </div>

          <a
            href={BOWLING_LAB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#D2B48C] transition hover:text-white"
          >
            OPEN IN NEW TAB
            <ExternalLink size={15} />
          </a>
        </div>

        {/* EMBEDDED APP */}
        <div className="overflow-hidden rounded-xl border border-[#D2B48C]/40 bg-[#102844] shadow-2xl shadow-black/30">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D2B48C]/20 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#D2B48C]" />
              <span className="text-xs font-semibold tracking-[0.2em] text-[#D2B48C]">
                TCA BOWLING LAB
              </span>
            </div>

            <span className="text-[10px] tracking-widest text-[#B3CFE5]">
              ORIGINAL ANALYSIS ENGINE
            </span>
          </div>

          {embedError ? (
            <div className="flex min-h-[500px] flex-col items-center justify-center px-6 py-16 text-center">
              <Activity size={42} className="mb-5 text-[#D2B48C]" />

              <h3 className="font-serif text-2xl">
                WORKSPACE UNAVAILABLE HERE
              </h3>

              <p className="mt-4 max-w-md text-sm leading-7 text-[#B3CFE5]">
                The original analysis engine could not be
                displayed inside this page. You can still
                access the complete Bowling Lab separately.
              </p>

              <a
                href={BOWLING_LAB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-3 rounded-md bg-[#D2B48C] px-7 py-4 text-xs font-bold tracking-widest text-[#0A1931] transition hover:bg-[#F4E7D6]"
              >
                OPEN ORIGINAL BOWLING LAB
                <ExternalLink size={16} />
              </a>
            </div>
          ) : (
            <div className="relative min-h-[650px] bg-white md:min-h-[900px]">
              {loading && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#102844]">
                  <RefreshCw
                    size={30}
                    className="animate-spin text-[#D2B48C]"
                  />

                  <p className="mt-5 text-xs tracking-[0.2em] text-[#D2B48C]">
                    CONNECTING TO BOWLING LAB
                  </p>

                  <p className="mt-2 text-xs text-[#B3CFE5]">
                    Loading the original analysis workspace...
                  </p>
                </div>
              )}

              <iframe
                src={BOWLING_LAB_URL}
                title="The Cricket Alchemist Bowling Lab"
                className="block h-[750px] w-full border-0 bg-white md:h-[1000px]"
                allow="camera; fullscreen"
                allowFullScreen
                loading="eager"
                onLoad={() => setLoading(false)}
              />
            </div>
          )}
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-lg border border-[#D2B48C]/15 bg-[#102844]/60 p-5">
          <ShieldCheck
            size={20}
            className="mt-0.5 shrink-0 text-[#D2B48C]"
          />

          <p className="text-xs leading-6 text-[#B3CFE5]">
            Bowling analysis is an aid to technical observation.
            It should not be treated as a medical diagnosis or
            a definitive assessment of bowling safety or injury risk.
            Interpretation depends on video quality, camera angle,
            measurement accuracy and individual context.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#D2B48C]/20 px-5 py-8 text-center">
        <p className="text-xs tracking-[0.3em] text-[#D2B48C]">
          THE CRICKET ALCHEMIST
        </p>

        <p className="mt-2 text-xs text-[#B3CFE5]">
          CRICKET, UNDERSTOOD.
        </p>
      </footer>
    </main>
  );
}
