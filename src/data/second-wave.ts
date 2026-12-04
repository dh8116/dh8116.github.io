// "The Second Wave", a long essay in chapters. Drafted in the vault note
// `Second Wave essay.md`; this file holds the published text. A chapter with no
// blocks yet still shows in the contents, marked as coming.

export type EssayBlock = {
  // One bold line that states the point, then the body.
  headline: string;
  paragraphs: string[];
};

export type EssayChapter = {
  id: string;
  label: string;
  title: string;
  blocks: EssayBlock[];
};

export const essay = {
  slug: "second-wave",
  title: "The Second Wave",
  subtitle:
    "The first AI wave is breaking. The second one can be built from anywhere.",
  date: "2026-12-04",
  note: "These are my own views. They're built from public reporting, talks and interviews, what I've seen building products and running research from outside San Francisco, and conversations with people I know. None of it comes from inside information. Where I give a number, the source is listed below.",
  sources: [
    { label: "Crunchbase News: global venture funding concentrated in AI, Q1 2026", url: "https://news.crunchbase.com/venture/capital-concentrated-ai-global-q1-2026/" },
    { label: "SiliconANGLE: PitchBook-NVCA Venture Monitor, H1 2026", url: "https://siliconangle.com/2026/07/09/pitchbook-us-venture-funding-hits-412-7b-first-half-ai-deals-dominate/" },
    { label: "TechCrunch: Wispr raises $280M at a $2B valuation", url: "https://techcrunch.com/2026/08/17/wispr-raises-280m-at-2b-valuation-as-it-looks-beyond-dictation/" },
    { label: "AI Graveyard: AI tool and agent shutdowns since 2023", url: "https://gravity.fast/data/ai-tool-shutdown-tracker/" },
    { label: "Funded AI wrapper startups: revenue and profit tracker", url: "https://www.brandbakery.tech/pulse/ai-wrapper-startups-revenue-funding-tracker" },
  ],
  chapters: [
    {
      id: "introduction",
      label: "Introduction",
      title: "Outside SF, the wave arrives late",
      blocks: [
        {
          headline:
            "You can use the same AI as San Francisco. You just find out what to do with it months later.",
          paragraphs: [
            "Everyone gets the same AI on the same day. ChatGPT, Claude, the newest open model: they ship worldwide at once. What doesn't ship worldwide is everything around them. How the best builders use these tools, which ideas are already dead, where the money is going, what the people closest to the frontier expect next year. That knowledge lives in a few square miles of San Francisco and leaks out slowly, through podcasts, X threads and talks most people never see. By the time it reaches everyone else, it's at least three months old.",
          ],
        },
        {
          headline: "Outside SF, three delays stack up.",
          paragraphs: [
            "You get the workflows late, long after they became normal. You get the picture of the world late, because your feed is full of people selling courses while the real builders stay out of view. And you get the predictions late, so you plan for a world that's already ending. This is as true in Toronto, Berlin, Lagos or Auckland as in most of the United States.",
            "In the first quarter of 2026, four companies raised about two-thirds of all the venture capital in the world, and AI took roughly 80% of it. The AI economy is one loop of companies, investors and talent, and it still runs mostly in one city. This essay is about what happens when that first loop breaks, and why the second wave can be built from anywhere.",
          ],
        },
      ],
    },
    {
      id: "chapter-1",
      label: "I",
      title: "The first wave is breaking",
      blocks: [
        {
          headline: "The money has already chosen.",
          paragraphs: [
            "In the first half of 2026, OpenAI and Anthropic alone took 43% of all startup funding on Earth. In the first quarter, four companies took about two-thirds. What's left gets split across thousands of startups, and most of it goes to founders investors already know. Less money for small companies means fewer of them start and more of them die. A wave with that shape doesn't spread. It narrows.",
          ],
        },
        {
          headline: "Everyone is building the same five apps.",
          paragraphs: [
            "Most founders start from where they stand. Students build edtech. Developers build dev tools. People who scroll all day build a calmer Instagram. So the same ideas show up again and again. AI dictation has Wispr Flow at a $2 billion valuation, chased by Willow, Monologue, Aqua and Superwhisper. I've seen three \"Instagram without Reels\" apps in one month. A crowded market with the same idea is the first place a crash hits.",
          ],
        },
        {
          headline: "The platform ships your feature for free.",
          paragraphs: [
            "Huxe, an AI audio app, shut down the day after Spotify shipped the same thing. Every frontier model update quietly ships what hundreds of small apps charge for: notes, summaries, voice, website builders. One tracker logged 18 AI product shutdowns in 2026 so far, against 10 in all of 2025, with a median life of 14 months. Of 23 well-funded AI wrapper startups, only two say they make a profit.",
          ],
        },
        {
          headline: "What falls first.",
          paragraphs: [
            "Classic AI edtech goes first: flashcards, tutors and course apps that Claude, meeting agents and note takers already replace. Then thin wrappers, small website builders and generic dev tools. Many won't even be bought. They'll just stop.",
            "The leaders of the first wave stay big, the way Yahoo stayed big, but they become the ground everyone builds on, and the next leaders come from somewhere else. The internet didn't lose in 2001. The first wave of internet companies did. Google took over after the crash, and Facebook started three years later.",
          ],
        },
      ],
    },
    { id: "chapter-2", label: "II", title: "Why builders survive the crash", blocks: [] },
    {
      id: "chapter-3",
      label: "III",
      title: "The second wave belongs to new workflows",
      blocks: [],
    },
    { id: "chapter-4", label: "IV", title: "Learning flips", blocks: [] },
    {
      id: "chapter-5",
      label: "V",
      title: "The real gap: feeds, people, mindset",
      blocks: [],
    },
    { id: "chapter-6", label: "VI", title: "Meaning, not tokens", blocks: [] },
    {
      id: "chapter-7",
      label: "VII",
      title: "Ten calls for 2027 to 2029",
      blocks: [],
    },
  ] satisfies EssayChapter[],
};

// The X version: each post carries two dense white "pages" of bold headings and
// short bullets, and the full chapter is linked in the reply.
export type CardSection = { heading: string; bullets: string[] };
export type CardPage = { sections: CardSection[] };
export type CardPost = {
  id: string;
  title: string;
  highlight: string;
  pages: CardPage[];
};

export const cardPosts: CardPost[] = [
  {
    id: "post-1",
    title: "The Second Wave:",
    highlight: "why the first AI wave is breaking",
    pages: [
      {
        sections: [
          {
            heading: "The three-month delay",
            bullets: [
              "Everyone gets the same AI on the same day. Everything around it arrives late.",
              "How the best builders use it, which ideas are dead, where the money goes: that lives in a few square miles of SF.",
              "Outside SF it leaks out through podcasts, X threads and talks, at least three months old.",
            ],
          },
          {
            heading: "Three delays stack up",
            bullets: [
              "Workflows arrive late, long after they became normal.",
              "The picture of the world arrives late, because feeds are full of course sellers while real builders stay out of view.",
              "Predictions arrive late, so people plan for a world that's already ending.",
              "True in Toronto, Berlin, Lagos, Auckland and most of the US.",
            ],
          },
          {
            heading: "The money has already chosen",
            bullets: [
              "Q1 2026: four companies raised about two-thirds of all venture capital in the world.",
              "AI took roughly 80% of all VC that quarter.",
              "H1 2026: OpenAI and Anthropic alone took 43% of all startup funding.",
              "Less money for small companies means fewer start and more die.",
            ],
          },
        ],
      },
      {
        sections: [
          {
            heading: "Everyone is building the same five apps",
            bullets: [
              "Founders start from where they stand. Students build edtech, devs build dev tools.",
              "AI dictation: Wispr Flow at a $2B valuation, chased by Willow, Monologue, Aqua and Superwhisper.",
              "Three \"Instagram without Reels\" apps in one month.",
              "A crowded market with the same idea is where a crash hits first.",
            ],
          },
          {
            heading: "The platform ships your feature for free",
            bullets: [
              "Huxe shut down the day after Spotify shipped the same feature.",
              "Model updates ship notes, summaries, voice and site builders for free.",
              "18 AI product shutdowns in 2026 so far, against 10 in all of 2025. Median life: 14 months.",
              "Of 23 well-funded AI wrapper startups, only 2 say they make a profit.",
            ],
          },
          {
            heading: "What falls first",
            bullets: [
              "Classic AI edtech: flashcards, tutors and course apps.",
              "Then thin wrappers, small website builders and generic dev tools.",
              "Many won't even be bought. They'll just stop.",
              "First-wave leaders stay big, the way Yahoo did, and become the ground others build on.",
            ],
          },
          {
            heading: "What comes next",
            bullets: [
              "The internet didn't lose in 2001. The first wave of internet companies did.",
              "The second wave can be built from anywhere. Full chapter in the reply.",
            ],
          },
        ],
      },
    ],
  },
];
