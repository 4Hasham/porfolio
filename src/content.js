// All the page's copy lives here. ui/render.js maps over it; nothing else
// needs to change to update the site.
//
// Voice: short and punchy. One idea per sentence. No em dashes, ever.

// The row of quick facts along the bottom of the hero.
export const heroFacts = [
  { label: 'Now', value: 'Senior Integrations Engineer, Apex Research' },
  { label: 'Building', value: 'atomSphere', href: '#work' },
  { label: 'Certified', value: 'AWS Solutions Architect' },
  { label: 'Based', value: 'Islamabad, Pakistan' },
];

// The hero trail: the road so far, drawn up the hills. Each point is a spot on the map (x, z run
// from -1.2 to 1.2; the summit is top left). Some points carry a year, some a small marker: a logo
// (`logo`, a file in public/images) or a line icon (`icon`, from icons.js), with a short `hint` that
// shows on hover or tap. Everything fades in as the line reaches it. `rise` bends the land under a
// point: positive builds a small peak, negative a hollow.
export const journey = [
  { x: 0.27, z: 0.80, year: '2018' },
  { x: 0.15, z: 0.79 },
  { x: 0.03, z: 0.74, year: '2020' },
  { x: -0.10, z: 0.67, icon: 'cap', when: 'Jul 2022', hint: 'Graduated from HITEC University' },
  { x: -0.02, z: 0.58, year: '2023', logo: '/images/00_WW_LOGOMARK.png', when: '2023', hint: 'Joined WeatherWalay' },
  { x: 0.16, z: 0.48 },
  { x: 0.02, z: 0.38, rise: 0.10, year: '2024', icon: 'medal', when: 'Mar 2024', hint: 'Gold medal at convocation' },
  { x: -0.16, z: 0.30, rise: -0.17 },
  { x: -0.05, z: 0.19 },
  { x: 0.14, z: 0.10, rise: 0.24, year: '2025', icon: 'crescent', when: 'Feb 2025', hint: 'Umrah with my family' },
  { x: 0.21, z: -0.02, icon: 'bike', when: 'May 2025', hint: 'First bike, and the trips after' },
  { x: 0.04, z: -0.10 },
  { x: -0.14, z: -0.07, rise: -0.05, logo: '/images/cesvi-mark.png', when: 'Oct 2025 to Jan 2026', hint: 'In Karachi with CESVI' },
  { x: -0.25, z: -0.19, icon: 'car', when: 'Jun 2026', hint: 'First car' },
  { x: -0.19, z: -0.31, logo: '/images/aws-certified-solutions-architect-associate.png', when: 'Sep 2026', hint: 'AWS Certified Solutions Architect' },
  { x: -0.38, z: -0.42, year: 'Now' },
];

export const skills = [
  'Node.js', 'NestJS', 'AWS', 'MongoDB', 'PostgreSQL', 'Redis',
  'GraphQL', 'Docker', 'Linux', 'Socket.IO',
];

// `logo` is a file in public/images. Without one, `initials` shows on a tile.
export const timeline = [
  {
    role: 'Senior Integrations Engineer',
    org: 'Apex Research',
    period: 'Dec 2026 to now',
    current: true,
    summary:
      'Wiring third-party CRMs, Gmail and more into our in-house CRM. The plumbing behind policy limit research and due diligence for US law firms.',
    logo: '/images/apex-research.svg',
  },
  {
    role: 'Lead Technical Consultant',
    org: 'CESVI Pakistan, for PDMA Sindh',
    period: 'Oct 2025 to Jan 2026',
    summary:
      'Rebuilt Sindh’s disaster management system. Automated the data pipelines. Escalation point for the emergency ops centre.',
    logo: '/images/CESVI_idXLKAMfvh_0.png',
  },
  {
    role: 'Backend Specialist',
    org: 'WeatherWalay',
    period: 'May 2023 to Nov 2026',
    summary:
      'Designed the AWS backbone for global weather data. Led the backend of PMD’s national data portal.',
    metric: { value: '99.9%', label: 'uptime' },
    logo: '/images/00_WW_LOGOMARK.png',
  },
  {
    role: 'Full Stack Developer',
    org: 'Esper Solutions',
    period: 'Jul 2022 to May 2023',
    summary: 'Shipped SuiteCRM for three international firms. Wrote the core addons.',
    metric: { value: '3', label: 'firms' },
    logo: '/images/esper.png',
  },
  {
    role: 'Software Consultant',
    org: 'BARO',
    period: 'Sep 2020 to Nov 2020',
    summary: 'Landing page and onboarding flow. Angular.',
    logo: '/images/baro_vehicles_ltd_logo.jpg',
  },
];

// The product. Gets its own Showcase band with a live 3D house.
export const showcase = {
  name: 'atomSphere',
  lead: ['Send a floorplan.', 'Get a house you can walk through.'],
  sub: 'Real size. Floor by floor. One link on WhatsApp.',
  url: 'https://atomsphere.app',
  role: 'Founder and sole developer, 2025 to now',
  embed: {
    src: 'https://atomsphere.app/p/VNiTZtH1V6d4O9zzJeAiow',
    title: '2 Storey House in 3D',
  },
  poster: '/images/atomsphere.jpg',
  // One line under the intro
  status: 'Live now. Built solo, from the first line to launch.',
  // The glass note hovering over the live house: it pitches atomSphere, not the house
  note: {
    kicker: 'Made with atomSphere',
    title: 'This house started as a floorplan.',
    text: 'atomSphere turned it into a 3D home you can walk through. Yours could be next.',
    cta: 'Try atomSphere',
  },
};

export const projects = [
  {
    name: 'atomSphere',
    tag: 'Own product, founder and sole developer',
    description: 'Floorplan in. Walkable 3D house out. AI reads the plan and stages the rooms.',
    stack: ['React Three Fiber', 'AWS Lambda', 'DynamoDB', 'Modal', 'Hunyuan3D'],
    image: '/images/atomsphere.jpg',
    url: 'https://atomsphere.app',
  },
  {
    name: 'PMD Weather Portal',
    tag: 'Backend lead at WeatherWalay',
    description: '50+ years of national weather records. One portal.',
    stack: ['NestJS', 'AWS Lambda', 'ECS Fargate', 'MongoDB'],
    image: '/images/pmd-hub.png',
    url: 'https://portal.pmd.gov.pk',
  },
  {
    name: 'Candlin',
    tag: 'Client work, sole developer and architect',
    description: 'Property listings and leads. Stripe, Zoopla, n8n, AWS.',
    stack: ['NestJS', 'Stripe', 'n8n', 'AWS'],
    image: '/images/candlin.png',
    url: 'https://candlin-website.vercel.app',
  },
  {
    name: 'Broadsheet',
    tag: 'Own product, founder',
    description: 'A Next.js and Sanity starter for publishers. Ship the paper, not the plumbing.',
    stack: ['Next.js 16', 'Sanity'],
    image: '/images/logo_light.png',   // red wordmark, for light backgrounds
    imageDark: '/images/logo_dark.png', // white wordmark, for dark backgrounds
    logoImage: true,
    url: 'https://broadsheetkit.com',
  },
  {
    name: 'ESFC',
    tag: 'Erasmus+ EU project, sole developer',
    description: 'EU-funded platform. Architecture to launch, solo.',
    stack: ['Next.js'],
    image: '/images/esfc.png',
    url: 'https://esfc-project.com',
  },
];

export const about = {
  lines: [
    'Four years of backends.',
    'National weather data. Disaster response. Platforms that can’t go down.',
    'I like systems you can still read in six months.',
  ],
  facts: [
    { label: 'Based in', value: 'Islamabad, Pakistan' },
    { label: 'Focus', value: 'Node.js, NestJS and AWS' },
    { label: 'Certified', value: 'AWS Solutions Architect, Associate', badge: '/images/aws-certified-solutions-architect-associate.png' },
    { label: 'Personality', value: 'INFP' },
    { label: 'Off duty', value: 'Bikes, cricket and UFC' },
  ],
  portrait: {
    src: '/images/hasham_portrait_deosai.jpeg',
    alt: 'Hasham Ali standing in a river on the Deosai plains',
  },
};

// Gallery: one full-screen panorama of the owner's photographs, flush and softly blended,
// night shots first, then day. Each keeps its own short description.
export const photos = [
  { src: '/images/gallery/bara-pani.jpeg', place: 'Bara Pani, last light', meta: 'Deosai', line: 'Sunset over the river.', alt: 'Silhouette at the water as the sun breaks through clouds at Bara Pani', focus: '50% center' },
  { src: '/images/gallery/haramosh-1.jpeg', place: 'Moonlit snow', meta: 'Haramosh', line: 'Night, bright as dusk.', alt: 'Snow-covered Haramosh ridge lit by the moon under a blue sky with clouds', focus: '50% center' },
  { src: '/images/gallery/semari-resort-night.jpeg', place: 'Moon over Semari', meta: 'Semari', line: 'Warm windows, cold sky.', alt: 'A glass-fronted lodge glowing at night beneath a moon behind clouds', focus: '55% center' },
  { src: '/images/gallery/deosai-sky.jpeg', place: 'Milky Way', meta: '4,114 m', line: 'Clear skies at 4,114 m.', alt: 'The Milky Way rising over the Deosai plains', focus: '50% center' },
  { src: '/images/gallery/semari-hike.jpeg', place: 'Into the valley', meta: 'Semari', line: 'Pines all the way down.', alt: 'A green valley of pine forest under blue sky and white clouds', focus: '50% center' },
  { src: '/images/gallery/deosai-jeep.jpeg', place: 'Wildflowers', meta: 'Deosai', line: 'Blue flowers to the horizon.', alt: 'Blue wildflowers in tall grass with a jeep parked on the Deosai plains', focus: '45% center' },
  { src: '/images/gallery/haramosh-lake.jpeg', place: 'By the lake', meta: 'Haramosh', line: 'Glacier above, still water below.', alt: 'Sitting on a boulder by a turquoise lake under snowy Haramosh peaks', focus: '50% center' },
  { src: '/images/gallery/shogran_horse.jpeg', place: 'In the fog', meta: 'Shogran', line: 'A horse out of the mist.', alt: 'A dark horse walking through thick fog in Shogran', focus: '40% center' },
];

export const interests = [
  { icon: 'bike', label: 'Biking', detail: 'YBR 125G, mostly up Margalla Road.' },
  { icon: 'glove', label: 'UFC', detail: 'Fight-night regular.' },
  { icon: 'cricket', label: 'Cricket', detail: 'Lifelong fan.' },
  { icon: 'camera', label: 'Photography', detail: 'Mostly night skies and the Milky Way.' },
  { icon: 'mountain', label: 'Mountains', detail: 'Where I go to switch off.' },
  { icon: 'gym', label: 'Gym', detail: 'Consistency over size.' },
];

export const contactLinks = [
  { label: 'Email', value: 'hasham82ali@gmail.com', href: 'mailto:hasham82ali@gmail.com' },
  { label: 'Phone', value: '+92 312 5279732', href: 'tel:+923125279732' },
  { label: 'LinkedIn', value: 'in/4hasham', href: 'https://linkedin.com/in/4hasham' },
  { label: 'GitHub', value: '4Hasham', href: 'https://github.com/4Hasham' },
  { label: 'Location', value: 'Islamabad, Pakistan', href: null },
];
