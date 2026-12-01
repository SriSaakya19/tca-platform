
import Link from "next/link";

type Project = {
  number: string;
  name: string;
  category: string;
  description: string;
  technologies: string[];
  demo: string;
  collection: string;
};

const projects: Project[] = [
  {
    number: "01",
    name: "The Cricket Alchemist Bowling Lab",
    category: "COMPUTER VISION · CRICKET BIOMECHANICS",
    description:
      "A single-camera bowling-video analysis application for fast bowlers. Extracts pose keypoints, overlays a skeletal model and estimates joint angles including elbow extension, front-knee brace and wrist position. Includes interactive graphs and downloadable player and coach reports.",
    technologies: ["Python", "OpenCV", "MediaPipe", "Streamlit"],
    demo: "https://cricket-alchemist-bowling-lab-8819.streamlit.app/",
    collection: "vision",
  },
  {
    number: "02",
    name: "NKLM v1.0 — CV Telemetry Engine",
    category: "COMPUTER VISION · TELEMETRY",
    description:
      "A computer-vision telemetry workflow that processes bowling and match footage, extracts pose keypoints and derives estimated movement indicators such as front-knee brace angle and a kinetic workload index. Designed to explore video-based biomechanical analysis.",
    technologies: ["Python", "OpenCV", "MediaPipe", "Render"],
    demo: "https://nklm-v1-telemetry-engine.onrender.com/",
    collection: "vision",
  },
  {
    number: "03",
    name: "Kinetic-X Telemetry Suite",
    category: "MOVEMENT INTELLIGENCE · BIOMECHANICS",
    description:
      "A video-based telemetry suite that applies pose estimation to cricket footage to track body keypoints and movement patterns through a delivery. Presents derived movement and workload indicators in an interactive interface for biomechanical review.",
    technologies: ["Python", "OpenCV", "MediaPipe", "Render"],
    demo: "https://kinetic-x-telemetry.onrender.com/",
    collection: "vision",
  },
  {
    number: "04",
    name: "AllRounder Vision Pro",
    category: "COMPUTER VISION · PLAYER ANALYTICS",
    description:
      "A computer-vision application exploring all-rounder movement from video, bringing biomechanics, strike-rate acceleration and the relationship between batting and bowling workload into one interactive dashboard.",
    technologies: ["Python", "OpenCV", "MediaPipe", "Streamlit"],
    demo: "https://allrounder-vision-pro-19.streamlit.app/",
    collection: "vision",
  },
  {
    number: "05",
    name: "Galle Engine",
    category: "BOWLER WORKLOAD FORECASTING",
    description:
      "A bowler workload-tracking dashboard that logs bowling volume and builds ACWR-style workload context using 7-day and 28-day EWMA concepts. Visualizes load trends and fatigue accumulation to support workload-aware planning.",
    technologies: ["Python", "Streamlit", "Workload Analytics"],
    demo: "https://galleengine-series-based-000.streamlit.app/",
    collection: "workload",
  },
  {
    number: "06",
    name: "BCCI CoE Workload Engine",
    category: "BOWLING WORKLOAD ANALYTICS",
    description:
      "An independent workload-monitoring and analytics project for high-volume bowling. Tracks delivery counts, acute-to-chronic workload ratios and fatigue-accumulation curves to support bowler workload planning.",
    technologies: ["Python", "Streamlit", "Data Analytics"],
    demo: "https://bcci-coe-workload-engine-8.streamlit.app/",
    collection: "workload",
  },
  {
    number: "07",
    name: "ION Athlete Monitoring System",
    category: "ATHLETE MONITORING",
    description:
      "An athlete-monitoring dashboard that tracks wellness and training workload through interactive visualizations, including workload trend views and fatigue radar-style summaries for a quick overview of athlete status.",
    technologies: ["Python", "Streamlit", "Plotly"],
    demo: "https://ion-workload-athlete-dashboard-8819.streamlit.app/",
    collection: "workload",
  },
  {
    number: "08",
    name: "ARC Athlete Recovery Matrix",
    category: "RECOVERY SCIENCE · PERFORMANCE",
    description:
      "A recovery-tracking application that compares 7-day workload against recovery indicators through workload-versus-recovery visualizations and a recovery matrix, highlighting when training load and recovery fall out of balance.",
    technologies: ["Python", "Streamlit", "Data Visualization"],
    demo: "https://arc-athlete-recovery-matrix-3826.streamlit.app/",
    collection: "workload",
  },
  {
    number: "09",
    name: "SRH Kinetic Lab",
    category: "MOVEMENT TRACKING · SPORTS TECHNOLOGY",
    description:
      "An independent cricket analytics and sports-technology project covering movement-tracking and bowler workload-monitoring modules. Explores how sports-science data can support cricket decision-making.",
    technologies: ["Python", "Render", "MediaPipe"],
    demo: "https://srh-kinetic-lab-1.onrender.com/",
    collection: "sports-tech",
  },
  {
    number: "10",
    name: "SRH Intelligence Lab",
    category: "TACTICAL CRICKET ANALYTICS",
    description:
      "An independent tactical-analytics project built around batter-versus-bowler matchup analysis, matchup efficiency matrices, pitch and venue-specific strategy views and toss-decision analysis.",
    technologies: ["Python", "Streamlit", "Data Visualization"],
    demo: "https://srh-intelligence-engine-2388.streamlit.app/",
    collection: "cricket",
  },
  {
    number: "11",
    name: "The Cricket Alchemist Lab — IND vs WI",
    category: "SERIES-SPECIFIC TACTICAL INTELLIGENCE",
    description:
      "A match-analysis dashboard created for the India vs West Indies 2026–27 series. Includes player profile matrices, batter vulnerability analysis, venue and pitch telemetry, captain's strategy views and series-specific tactical blueprints.",
    technologies: ["Python", "Streamlit", "Cricket Analytics"],
    demo: "https://the-cricket-alchemist-wi-series-based-2026.streamlit.app/",
    collection: "cricket",
  },
];

const collections = [
  {
    id: "vision",
    number: "01",
    title: "Computer Vision & Biomechanics",
    subtitle:
      "Turning video into movement intelligence through pose estimation and telemetry.",
  },
  {
    id: "workload",
    number: "02",
    title: "Athlete Science & Workload",
    subtitle:
      "Exploring workload, monitoring, recovery and performance indicators.",
  },
  {
    id: "sports-tech",
    number: "03",
    title: "Sports Technology",
    subtitle:
      "Connecting movement analysis with cricket performance and sports engineering.",
  },
  {
    id: "cricket",
    number: "04",
    title: "Cricket Intelligence",
    subtitle:
      "Data-led tactical analysis, match preparation and cricket decision support.",
  },
];

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#D2B48C]/15 bg-[#102442]/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D2B48C]/60 hover:bg-[#142D50]">
      <div className="mb-7 flex items-center justify-between gap-3">
        <span className="text-xs font-medium tracking-[0.22em] text-[#D2B48C]/80">
          TCA / PROJECT {project.number}
        </span>
        <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[9px] font-semibold tracking-[0.14em] text-emerald-300">
          LIVE DEMO
        </span>
      </div>

      <p className="mb-3 text-[10px] font-semibold leading-5 tracking-[0.16em] text-[#83B6DC]">
        {project.category}
      </p>

      <h3 className="mb-4 text-xl font-semibold leading-snug tracking-tight text-[#F4E7D6] md:text-2xl">
        {project.name}
      </h3>

      <p className="flex-1 text-sm leading-7 text-[#B8C9DA]">
        {project.description}
      </p>

      <div className="my-6 flex flex-wrap gap-2">
        {project.technologies.map((technology) => (
          <span
            key={technology}
            className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[10px] text-[#C8D7E5]"
          >
            {technology}
          </span>
        ))}
      </div>

      <a
        href={project.demo}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto flex items-center justify-between border-t border-white/10 pt-5 text-sm font-semibold text-[#D2B48C] transition-colors hover:text-[#F4E7D6]"
        aria-label={`Open live demo of ${project.name}`}
      >
        <span>Explore Live Application</span>
        <span className="text-lg transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
          ↗
        </span>
      </a>
    </article>
  );
}

export default function ProjectsPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#0A1931] text-[#F4E7D6]">
      <section className="relative border-b border-[#D2B48C]/15">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#285987]/20 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-48 -left-40 h-[420px] w-[420px] rounded-full bg-[#D2B48C]/[0.07] blur-[110px]" />

        <div className="relative mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
          <p className="mb-7 text-[10px] font-semibold tracking-[0.36em] text-[#D2B48C] md:text-xs">
            THE CRICKET ALCHEMIST / PROJECT PORTFOLIO
          </p>

          <h1 className="max-w-5xl text-4xl font-semibold leading-[1.12] tracking-tight md:text-7xl">
            ENGINEERING
            <span className="block text-[#D2B48C]">
              SPORTS INTELLIGENCE.
            </span>
          </h1>

          <p className="mt-8 max-w-2xl text-base leading-8 text-[#B9C8D8] md:text-lg">
            Applied AI, data science and computer vision at the intersection
            of cricket analytics, sports biomechanics and athlete performance.
            Built through experimentation, analytical thinking and independent
            engineering.
          </p>

          <div className="mt-12 grid max-w-2xl grid-cols-3 gap-5 border-t border-[#D2B48C]/20 pt-7">
            <div>
              <p className="text-3xl font-semibold text-[#D2B48C]">11</p>
              <p className="mt-2 text-[9px] leading-4 tracking-[0.15em] text-[#91A8BF] md:text-[10px]">
                FEATURED PROJECTS
              </p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-[#D2B48C]">04</p>
              <p className="mt-2 text-[9px] leading-4 tracking-[0.15em] text-[#91A8BF] md:text-[10px]">
                INNOVATION DOMAINS
              </p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-[#D2B48C]">AI</p>
              <p className="mt-2 text-[9px] leading-4 tracking-[0.15em] text-[#91A8BF] md:text-[10px]">
                ENGINEERING FOCUS
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            {collections.map((collection) => (
              <a
                key={collection.id}
                href={`#${collection.id}`}
                className="rounded-full border border-[#D2B48C]/25 px-4 py-2 text-xs text-[#D7C6AE] transition hover:border-[#D2B48C] hover:bg-[#D2B48C]/10"
              >
                {collection.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-24">
        {collections.map((collection) => {
          const collectionProjects = projects.filter(
            (project) => project.collection === collection.id
          );

          return (
            <section
              key={collection.id}
              id={collection.id}
              className="mb-24 scroll-mt-24 last:mb-8"
            >
              <div className="mb-9 flex flex-col gap-4 border-b border-[#D2B48C]/20 pb-7 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="mb-3 text-xs tracking-[0.25em] text-[#D2B48C]">
                    COLLECTION {collection.number}
                  </p>
                  <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                    {collection.title}
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-[#9FB3C8]">
                    {collection.subtitle}
                  </p>
                </div>
                <span className="text-xs tracking-widest text-[#8298AE]">
                  {String(collectionProjects.length).padStart(2, "0")} PROJECTS
                </span>
              </div>

              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {collectionProjects.map((project) => (
                  <ProjectCard key={project.number} project={project} />
                ))}
              </div>
            </section>
          );
        })}
      </section>

      <section className="border-t border-[#D2B48C]/20 bg-[#0D203A]">
        <div className="mx-auto max-w-7xl px-6 py-20 text-center md:px-10">
          <p className="text-xs tracking-[0.3em] text-[#D2B48C]">
            FOUNDER & BUILDER
          </p>
          <h2 className="mt-5 text-3xl font-semibold md:text-5xl">
            SRI SAAKYA
          </h2>
          <p className="mt-3 text-sm tracking-wide text-[#B3CFE5]">
            AI Engineer & Data Analyst | Sports Intelligence Specialist
          </p>
          <p className="mt-2 text-xs text-[#8298AE]">
            Founder, The Cricket Alchemist · India
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a
              href="https://github.com/SriSaakya19"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#D2B48C]/40 px-6 py-3 text-sm text-[#D2B48C] transition hover:bg-[#D2B48C] hover:text-[#0A1931]"
            >
              GitHub ↗
            </a>
            <a
              href="https://linkedin.com/in/sri-saakya-39b3933b7"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#D2B48C]/40 px-6 py-3 text-sm text-[#D2B48C] transition hover:bg-[#D2B48C] hover:text-[#0A1931]"
            >
              LinkedIn ↗
            </a>
            <a
              href="https://instagram.com/thecricketalchemist19"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#D2B48C]/40 px-6 py-3 text-sm text-[#D2B48C] transition hover:bg-[#D2B48C] hover:text-[#0A1931]"
            >
              Instagram ↗
            </a>
          </div>

          <p className="mt-14 text-[10px] tracking-[0.2em] text-[#7189A2]">
            THE CRICKET ALCHEMIST · CRICKET, UNDERSTOOD.
          </p>
        </div>
      </section>
    </main>
  );
}
