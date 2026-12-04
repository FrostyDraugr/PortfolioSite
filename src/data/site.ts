export const site = {
  name: 'Jens Sundqvist',
  role: 'Technical Designer',
  location: 'Luleå, Sweden',
  description: 'Technical Designer portfolio of Jens Sundqvist: game systems, AI and simulation design in Unreal, Unity and custom engines.',
  headline: { lead: 'From tabletop campaigns to', em: 'generated worlds' },
  intro: 'I design fun, readable and tunable systems in Unreal, Unity and custom engines. Shipped on smart speakers and mobile.',
  linkedin: 'https://www.linkedin.com/in/jens-sundqvist-88031221b/',
  /** Spec O5: dedicated public address. null hides the email link. */
  email: null as string | null,
  /** Flip to true once public/cv.pdf (phone-free) exists. */
  cvAvailable: false,
  award: {
    kicker: 'ENnie Awards 2023 · Gold',
    title: 'Best Organized Play',
    detail: 'Lead adventure designer and co-author,',
    work: 'Under the Cover of Stars',
  },
  now: [
    { title: 'FantasyNation', detail: 'Solo nation sim, early alpha' },
    { title: 'Somatoform', detail: 'On-call programmer, Radiant Elusion' },
    { title: 'Own company', detail: 'Founder, since 2019' },
  ],
} as const;
