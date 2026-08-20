/**
 * Data for the homepage circle graphic.
 *
 * The 16 spokes are authored in the reference's exact DOM order — the order is
 * load-bearing twice over: circle.css rotates them by :nth-child, and the brand
 * carousel's line-intersection solver looks boxes up by `connectBox`, which is
 * an index into this array.
 */

export type Spoke = {
  /** Extra classes on .slice-line-divider. `main` lines are the ones revealed first. */
  lineClass?: string;
  /** Index of the carousel box tethered to this spoke, if any. */
  connectBox?: number;
  /** Numbered service copy. Only the first eight spokes carry content. */
  content?: { number: string; title: string; body: string };
};

export const SPOKES: Spoke[] = [
  {
    lineClass: "main",
    content: {
      number: "01",
      title: "Fractional CMO & Marketing Leadership",
      body: "Senior marketing leadership that shapes strategy, aligns teams, and drives growth — without the overhead of a full-time hire.",
    },
  },
  {
    connectBox: 3,
    content: {
      number: "02",
      title: "Brand & Messaging Development",
      body: "Build a clear brand and messaging system that defines your position, aligns your voice, and converts attention into revenue.",
    },
  },
  {
    lineClass: "main-2 main",
    connectBox: 4,
    content: {
      number: "03",
      title: "Content & Campaign Strategy",
      body: "Transform insight and creativity into on-brand, revenue-focused content campaigns that build audiences and accelerate pipeline growth.",
    },
  },
  {
    connectBox: 5,
    content: {
      number: "04",
      title: "Paid Media & Growth Strategy",
      body: "Convert media spend into compounding growth by aligning targeting, creative, and analytics to deliver consistent, trackable results.",
    },
  },
  {
    lineClass: "main",
    content: {
      number: "05",
      title: "Revenue Ops & Marketing Systems",
      body: "Connect your platforms, processes, and data into a unified revenue engine that drives efficiency, visibility, and scalable performance.",
    },
  },
  {
    content: {
      number: "06",
      title: "Design & Creative Execution",
      body: "Produce high-impact creative work that translates strategy into compelling brand experiences across every channel and format.",
    },
  },
  {
    lineClass: "main-2 main",
    content: {
      number: "07",
      title: "Product Marketing & GTM Strategy",
      body: "Align product positioning, messaging, and market activation to drive adoption, enable your sales team, and generate measurable traction.",
    },
  },
  {
    content: {
      number: "08",
      title: "Strategic Partner Network",
      body: "Deploy specialized expertise on demand, with every partner aligned to your overarching strategy and tied to measurable business outcomes.",
    },
  },
  { lineClass: "main" },
  {},
  { lineClass: "main-2 main" },
  { connectBox: 0 },
  { lineClass: "main", connectBox: 1 },
  { connectBox: 2 },
  { lineClass: "main-2 main" },
  {},
];

export type CarouselBox =
  | { kind: "logo"; logo: string; industry: string }
  | { kind: "quote"; quote: string; name: string; role: string; company: string };

/** Order matters — index is the `connect-box` key the solver uses. */
export const CAROUSEL_BOXES: CarouselBox[] = [
  { kind: "logo", logo: "/brand/healthcare.png", industry: "Healthcare & Wellness" },
  { kind: "logo", logo: "/brand/ai-technology.svg", industry: "AI & Technology" },
  { kind: "logo", logo: "/brand/professional-services.png", industry: "Professional Services" },
  {
    kind: "quote",
    quote: "Working with Exchange Four has been a turning point in our revenue trajectory.",
    name: "Nishant Bijani",
    role: "Co-Founder and CTO",
    company: "Dialora.ai",
  },
  {
    kind: "quote",
    quote: "Exchange Four knows exactly how to connect marketing execution to real business outcomes.",
    name: "Riggs Eckleberry",
    role: "Chairman",
    company: "Origin Clear",
  },
  {
    kind: "quote",
    quote: "Responsive, proactive, and always thinking three steps ahead of the problem.",
    name: "Nicolas Roux",
    role: "Co-Founder",
    company: "Skynz.ai",
  },
];
