
"use client";

import {
  ArrowDown,
  ArrowUpRight,
  Mail,
  MoveUpRight,
  ExternalLink,
} from "lucide-react";

const CONTACT_EMAIL = "saakya.88@gmail.com";

const INSTAGRAM_URL =
  "https://www.instagram.com/thecricketalchemist19/";

const enquiryAreas = [
  {
    number: "01",
    title: "Player Intelligence",
    description:
      "Individual performance research, technical assessment and evidence-led player insights.",
  },
  {
    number: "02",
    title: "Performance Research",
    description:
      "Statistical exploration, tactical evaluation and structured cricket analysis.",
  },
  {
    number: "03",
    title: "Strategic Collaboration",
    description:
      "Research initiatives and analytical engagements with teams, coaches and cricket organisations.",
  },
];

function InstagramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle
        cx="17.5"
        cy="6.5"
        r="0.8"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#0A1931] text-[#F4E7D6]">

      {/* HERO */}
      <section className="relative border-b border-[#D2B48C]/20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_15%,rgba(210,180,140,0.13),transparent_45%)]" />

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-24 md:px-12 md:pb-36 md:pt-36">

          <div className="mb-12 flex items-center gap-3">
            <span className="h-px w-10 bg-[#D2B48C]" />
            <span className="text-[10px] tracking-[0.38em] text-[#D2B48C]">
              THE CRICKET ALCHEMIST
            </span>
          </div>

          <p className="mb-8 text-[10px] tracking-[0.38em] text-[#B3CFE5]">
            PROFESSIONAL CORRESPONDENCE
          </p>

          <h1 className="max-w-5xl font-serif text-5xl font-normal leading-[1.12] tracking-tight md:text-7xl lg:text-8xl">
            A CONVERSATION
            <br />
            BEGINS WITH
            <br />
            <span className="italic text-[#D2B48C]">
              SUBSTANCE.
            </span>
          </h1>

          <div className="mt-12 grid max-w-4xl gap-8 md:grid-cols-[1fr_1fr] md:items-end">
            <p className="max-w-md text-sm leading-8 text-[#B3CFE5] md:text-base">
              The Cricket Alchemist welcomes considered
              conversations around cricket intelligence,
              performance research and the evolving
              possibilities of analytical thinking in the game.
            </p>

            <div className="border-l border-[#D2B48C]/40 pl-6">
              <p className="text-[10px] tracking-[0.28em] text-[#D2B48C]">
                OUR APPROACH
              </p>

              <p className="mt-4 font-serif text-2xl leading-relaxed text-[#F4E7D6]">
                Evidence before assumption.
                <br />
                Context before conclusion.
              </p>
            </div>
          </div>

          <a
            href="#correspondence"
            className="mt-14 inline-flex items-center gap-4 border border-[#D2B48C]/50 px-7 py-4 text-[10px] font-semibold tracking-[0.25em] text-[#D2B48C] transition hover:bg-[#D2B48C] hover:text-[#0A1931]"
          >
            EXPLORE CORRESPONDENCE
            <ArrowDown size={15} />
          </a>
        </div>

        <div className="absolute bottom-0 right-8 hidden select-none font-serif text-[190px] leading-none text-[#D2B48C]/[0.035] lg:block">
          TCA
        </div>
      </section>

      {/* ENQUIRY AREAS */}
      <section className="mx-auto max-w-7xl px-6 py-24 md:px-12 md:py-32">

        <div className="mb-16 grid gap-8 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <p className="mb-5 text-[10px] tracking-[0.35em] text-[#D2B48C]">
              AREAS OF ENGAGEMENT
            </p>

            <h2 className="font-serif text-4xl leading-tight md:text-5xl">
              Where insight
              <br />
              <span className="italic text-[#D2B48C]">
                meets the game.
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-8 text-[#B3CFE5]">
            Our work is centred on making cricket evidence
            more meaningful, translating performance data
            and technical observations into considered
            analytical perspectives.
          </p>
        </div>

        <div className="border-t border-[#D2B48C]/25">
          {enquiryAreas.map((item) => (
            <div
              key={item.number}
              className="group grid gap-5 border-b border-[#D2B48C]/25 py-9 transition md:grid-cols-[90px_1fr_1fr] md:items-center md:gap-10"
            >
              <span className="text-xs tracking-widest text-[#D2B48C]">
                {item.number}
              </span>

              <h3 className="font-serif text-2xl transition group-hover:text-[#D2B48C] md:text-3xl">
                {item.title}
              </h3>

              <div className="flex items-center justify-between gap-5">
                <p className="max-w-md text-sm leading-7 text-[#B3CFE5]">
                  {item.description}
                </p>

                <MoveUpRight
                  size={19}
                  className="shrink-0 text-[#D2B48C] opacity-50 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:opacity-100"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EDITORIAL PRESENCE */}
      <section className="relative overflow-hidden border-y border-[#D2B48C]/20 bg-[#102844]/55">

        <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-[#D2B48C]/[0.045] blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-[1fr_1fr] md:items-center md:px-12 md:py-28">

          <div>
            <p className="mb-6 text-[10px] tracking-[0.35em] text-[#D2B48C]">
              EDITORIAL PRESENCE
            </p>

            <h2 className="font-serif text-4xl leading-tight md:text-6xl">
              The game,
              <br />
              <span className="italic text-[#D2B48C]">
                through another lens.
              </span>
            </h2>

            <p className="mt-8 max-w-lg text-sm leading-8 text-[#B3CFE5]">
              The Cricket Alchemist's editorial platform
              brings cricket intelligence into public view
              through independent analysis, performance
              breakdowns, tactical perspectives and
              carefully developed visual storytelling.
            </p>

            <p className="mt-5 max-w-lg text-sm leading-8 text-[#B3CFE5]">
              Each publication is an extension of the
              TCA philosophy: making the game's evidence
              easier to explore, interpret and understand.
            </p>
          </div>

          <div className="relative">
            <div className="rounded-xl border border-[#D2B48C]/30 bg-[#0A1931] p-7 md:p-10">

              <div className="mb-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D2B48C]/40 text-[#D2B48C]">
                    <InstagramIcon size={21} />
                  </div>

                  <div>
                    <p className="text-[9px] tracking-[0.25em] text-[#D2B48C]">
                      OFFICIAL INSTAGRAM
                    </p>

                    <p className="mt-1 text-sm text-[#F4E7D6]">
                      @thecricketalchemist19
                    </p>
                  </div>
                </div>

                <span className="text-[9px] tracking-widest text-[#B3CFE5]/60">
                  TCA JOURNAL
                </span>
              </div>

              <div className="border-y border-[#D2B48C]/20 py-9">
                <p className="font-serif text-3xl leading-relaxed md:text-4xl">
                  Cricket is more
                  <br />
                  than numbers.
                  <br />
                  <span className="italic text-[#D2B48C]">
                    It is understanding.
                  </span>
                </p>
              </div>

              <p className="mt-7 text-xs leading-7 text-[#B3CFE5]">
                Independent cricket analysis.
                <br />
                Player perspectives. Tactical intelligence.
                <br />
                A deeper reading of the game.
              </p>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-9 inline-flex w-full items-center justify-between border border-[#D2B48C]/50 px-6 py-5 text-[10px] font-semibold tracking-[0.22em] text-[#D2B48C] transition hover:bg-[#D2B48C] hover:text-[#0A1931]"
              >
                EXPLORE TCA EDITORIAL
                <ExternalLink size={16} />
              </a>
            </div>

            <p className="mt-4 text-center text-[9px] tracking-[0.25em] text-[#B3CFE5]/50">
              @THECRICKETALCHEMIST19 · OFFICIAL EDITORIAL CHANNEL
            </p>
          </div>
        </div>
      </section>

      {/* CORRESPONDENCE */}
      <section
        id="correspondence"
        className="border-b border-[#D2B48C]/20"
      >
        <div className="mx-auto grid max-w-7xl gap-14 px-6 py-24 md:grid-cols-[1fr_1fr] md:px-12 md:py-32">

          <div>
            <p className="mb-6 text-[10px] tracking-[0.35em] text-[#D2B48C]">
              CORRESPONDENCE
            </p>

            <h2 className="font-serif text-4xl leading-tight md:text-6xl">
              Let the work
              <br />
              <span className="italic text-[#D2B48C]">
                speak first.
              </span>
            </h2>

            <p className="mt-8 max-w-md text-sm leading-8 text-[#B3CFE5]">
              For professional enquiries, research
              discussions and relevant collaborations,
              correspondence may be directed to
              The Cricket Alchemist.
            </p>
          </div>

          <div className="flex flex-col justify-center border-t border-[#D2B48C]/30 pt-10 md:border-l md:border-t-0 md:pl-12 md:pt-0">

            <div className="mb-8 flex items-center gap-3 text-[#D2B48C]">
              <Mail size={19} />

              <span className="text-[10px] tracking-[0.3em]">
                OFFICIAL ENQUIRIES
              </span>
            </div>

            <p className="font-serif text-2xl leading-relaxed md:text-3xl">
              The Cricket Alchemist
            </p>

            <p className="mt-3 text-sm leading-7 text-[#B3CFE5]">
              Independent Cricket Intelligence
              <br />
              Research · Analysis · Performance Insights
            </p>

            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                "Professional Enquiry | The Cricket Alchemist"
              )}`}
              className="mt-9 inline-flex w-fit items-center gap-3 border-b border-[#D2B48C]/60 pb-3 text-xs tracking-widest text-[#D2B48C] transition hover:text-white"
            >
              INITIATE CORRESPONDENCE
              <ArrowUpRight size={16} />
            </a>

            <p className="mt-5 text-xs text-[#B3CFE5]/70">
              {CONTACT_EMAIL}
            </p>
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="mx-auto max-w-7xl px-6 py-24 text-center md:px-12 md:py-32">

        <p className="text-[10px] tracking-[0.4em] text-[#D2B48C]">
          THE CRICKET ALCHEMIST
        </p>

        <h2 className="mt-8 font-serif text-4xl leading-tight md:text-6xl">
          CRICKET,
          <span className="italic text-[#D2B48C]">
            {" "}UNDERSTOOD.
          </span>
        </h2>

        <p className="mt-7 text-xs tracking-[0.25em] text-[#B3CFE5]">
          EVIDENCE FIRST. CONTEXT MATTERS. GROWTH OVER LABELS.
        </p>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#D2B48C]/20 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 text-center md:flex-row md:items-center md:text-left">

          <div>
            <p className="text-[10px] tracking-[0.25em] text-[#D2B48C]">
              THE CRICKET ALCHEMIST
            </p>

            <p className="mt-2 text-[10px] tracking-widest text-[#B3CFE5]/60">
              INDEPENDENT CRICKET INTELLIGENCE
            </p>
          </div>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 text-xs tracking-widest text-[#B3CFE5] transition hover:text-[#D2B48C]"
          >
            <InstagramIcon size={15} />
            @THECRICKETALCHEMIST19
            <ArrowUpRight size={13} />
          </a>
        </div>
      </footer>

    </main>
  );
}
