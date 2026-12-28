const AVATAR_SVG =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Crect width='128' height='128' rx='64' fill='%2398331D'/%3E%3Ccircle cx='64' cy='64' r='56' fill='none' stroke='%23FCF9F4' stroke-opacity='0.28' stroke-width='2'/%3E%3Ctext x='64' y='75' text-anchor='middle' font-family='Georgia, serif' font-size='44' font-weight='600' fill='%23FCF9F4'%3EEV%3C/text%3E%3C/svg%3E";

export const IMAGES = {
  heroRoom: '/src/assets/images/hero_living_room_1798468577436.jpg',
  livingWarm: '/src/assets/images/hero_living_room_1798468577436.jpg',
  sageLiving: '/src/assets/images/sage_living_room_1798468577415.jpg',
  terracottaAccent: '/src/assets/images/terracotta_lounge_1798468577736.jpg',
  bedroomCalm: '/src/assets/images/calm_linen_bedroom_1798468578424.jpg',
  slateStudy: '/src/assets/images/slate_study_room_1798468578052.jpg',
  diningNordic: '/src/assets/images/nordic_dining_room_1798468581175.jpg',
  avatarDesigner: AVATAR_SVG,
};

export const LANDING_PREVIEW_SWATCHES = [
  { name: 'Sage Mist', hex: '#82917B' },
  { name: 'Terracotta', hex: '#B87558' },
  { name: 'Warm Sand', hex: '#DDD5C7' },
  { name: 'Slate Blue', hex: '#4A5D6E' },
  { name: 'Olive Grove', hex: '#6E7855' },
  { name: 'Espresso', hex: '#5C4033' },
];

export const LANDING_PALETTES = {
  neutrals: [
    { name: 'Warm Ivory', hex: '#F8F6F1' },
    { name: 'Soft Beige', hex: '#EEEAE2' },
    { name: 'Oatmeal Mist', hex: '#DDD5C7' },
    { name: 'Travertine', hex: '#CBBFA9' },
    { name: 'Stone Taupe', hex: '#9E9384' },
  ],
  blues: [
    { name: 'Nordic Slate', hex: '#4A5D6E' },
    { name: 'Misty Fjord', hex: '#7A90A0' },
    { name: 'Harbour Blue', hex: '#374B5E' },
    { name: 'Chalk Sky', hex: '#B8C7D1' },
    { name: 'Midnight Ink', hex: '#263442' },
  ],
  greens: [
    { name: 'Sage Mist', hex: '#82917B' },
    { name: 'Deep Forest', hex: '#3D5245' },
    { name: 'Olive Grove', hex: '#6E7855' },
    { name: 'Eucalyptus', hex: '#A5B5A0' },
    { name: 'Moss Stone', hex: '#556352' },
  ],
  earthy: [
    { name: 'Terracotta Clay', hex: '#B87558' },
    { name: 'Sunlit Ochre', hex: '#C68B59' },
    { name: 'Raw Sienna', hex: '#9E5338' },
    { name: 'Blush Plaster', hex: '#D9A79C' },
    { name: 'Espresso Umber', hex: '#5C4033' },
  ],
  bold: [
    { name: 'Burnt Vermilion', hex: '#98331D' },
    { name: 'Charcoal Ink', hex: '#292B29' },
    { name: 'Deep Mulberry', hex: '#5E3342' },
    { name: 'Antique Brass', hex: '#9A6B2F' },
    { name: 'Teal Velvet', hex: '#1F565E' },
  ],
};

export const INSPIRATION_GALLERY = [
  {
    title: 'Sage & Oak Living Room',
    combo: 'Sage Mist (#82917B) + Warm Ivory (#F8F6F1)',
    img: IMAGES.sageLiving,
    alt: 'Contemporary living room with Sage Mist walls',
  },
  {
    title: 'Terracotta Accent Lounge',
    combo: 'Terracotta Clay (#B87558) + Soft Beige (#EEEAE2)',
    img: IMAGES.terracottaAccent,
    alt: 'Minimalist lounge with Terracotta accent wall',
  },
  {
    title: 'Calm Linen Bedroom',
    combo: 'Warm Linen (#E5DDD0) + Sand Drift (#D4C8B8)',
    img: IMAGES.bedroomCalm,
    alt: 'Serene bedroom with Warm Linen walls',
  },
  {
    title: 'Slate Panelled Study',
    combo: 'Nordic Slate (#4A5D6E) + Brass Trim',
    img: IMAGES.slateStudy,
    alt: 'Home study with deep Slate Blue paneled wall',
  },
  {
    title: 'Nordic Plaster Dining',
    combo: 'Alabaster Chalk (#F3EFE6) + Walnut',
    img: IMAGES.diningNordic,
    alt: 'Nordic dining room with Alabaster plaster walls',
  },
  {
    title: 'Morning Light Sanctuary',
    combo: 'Oatmeal Mist (#EAE4D8) + Travertine',
    img: IMAGES.livingWarm,
    alt: 'Sunlit open living room with soft neutral walls',
  },
];

export const RECOMMENDED_PALETTES = [
  { name: 'Warm Neutrals', colors: ['#F8F6F1', '#EEEAE2', '#DDD5C7', '#CBBFA9'] },
  { name: 'Earthy Elegance', colors: ['#B87558', '#C68B59', '#9E5338', '#5C4033'] },
  { name: 'Coastal Blues', colors: ['#B8C7D1', '#7A90A0', '#4A5D6E', '#263442'] },
  { name: 'Sage & Nature', colors: ['#A5B5A0', '#82917B', '#6E7855', '#3D5245'] },
  { name: 'Modern Monochrome', colors: ['#F3F0EB', '#C8C6C2', '#787773', '#292B29'] },
];

export const PAINT_CATEGORIES = [
  'All',
  'Whites & Creams',
  'Beige & Neutrals',
  'Blues',
  'Greens',
  'Greys',
  'Earthy Tones',
  'Pinks & Terracotta',
  'Yellows',
  'Bold & Dark Shades',
];

export const PAINT_SWATCHES = [
  { name: 'Sage Mist', hex: '#A3B09A', category: 'Greens' },
  { name: 'Warm Ivory', hex: '#F5F0E6', category: 'Whites & Creams' },
  { name: 'Ocean Breeze', hex: '#8FAFC1', category: 'Blues' },
  { name: 'Desert Sand', hex: '#D6BFA5', category: 'Beige & Neutrals' },
  { name: 'Terracotta Clay', hex: '#B87558', category: 'Pinks & Terracotta' },
  { name: 'Midnight Blue', hex: '#34465A', category: 'Bold & Dark Shades' },
  { name: 'Soft Lavender', hex: '#C4B5D5', category: 'Pinks & Terracotta' },
  { name: 'Forest Green', hex: '#536B56', category: 'Greens' },
  { name: 'Alabaster Cream', hex: '#F8F6F1', category: 'Whites & Creams' },
  { name: 'Greige Stone', hex: '#B7B1A8', category: 'Greys' },
  { name: 'Ochre Sun', hex: '#D9A75A', category: 'Yellows' },
  { name: 'Warm Sienna', hex: '#9E6146', category: 'Earthy Tones' },
];

export const STUDIO_SWATCHES = [
  { name: 'Sunlit Terracotta', short: 'Terracotta', hex: '#B84A32' },
  { name: 'Sage Mist', short: 'Sage Mist', hex: '#5B7065' },
  { name: 'Warm Alabaster', short: 'Alabaster', hex: '#E5DDD0' },
  { name: 'Ochre Clay', short: 'Ochre', hex: '#C68B59' },
  { name: 'Espresso Umber', short: 'Umber', hex: '#5C4033' },
  { name: 'Nordic Slate', short: 'Slate', hex: '#4A5D6E' },
  { name: 'Olive Linen', short: 'Olive', hex: '#6E7855' },
  { name: 'Blush Plaster', short: 'Blush', hex: '#D9A79C' },
];

export const ROOM_PRESETS = [
  {
    id: 'living',
    title: 'Sunlit Living Room',
    subtitle: 'North-light plaster wall',
    img: IMAGES.livingWarm,
  },
  {
    id: 'bedroom',
    title: 'Serene Master Bedroom',
    subtitle: 'Headboard accent wall',
    img: IMAGES.bedroomCalm,
  },
  {
    id: 'dining',
    title: 'Nordic Dining Room',
    subtitle: 'Walnut & warm plaster',
    img: IMAGES.diningNordic,
  },
];

export const DUAL_TONE_SWATCHES = [
  { name: 'Warm Ivory', hex: '#F5F0E6' },
  { name: 'Desert Sand', hex: '#D6BFA5' },
  { name: 'Terracotta Clay', hex: '#B87558' },
  { name: 'Midnight Blue', hex: '#34465A' },
];

export const INITIAL_PROJECTS = [
  {
    id: 1,
    name: 'Modern Living Room',
    room: 'Living Room',
    colour: 'Sage Mist',
    hex: '#A3B09A',
    finish: 'Matte',
    created: 'Dec 14, 2026',
    modified: 'Dec 27, 2026',
    sortDate: 6,
    fav: true,
    img: IMAGES.sageLiving,
  },
  {
    id: 2,
    name: 'Minimal Bedroom',
    room: 'Bedroom',
    colour: 'Warm Ivory',
    hex: '#F5F0E6',
    finish: 'Matte',
    created: 'Dec 12, 2026',
    modified: 'Dec 26, 2026',
    sortDate: 5,
    fav: false,
    img: IMAGES.bedroomCalm,
  },
  {
    id: 3,
    name: 'Contemporary Dining Room',
    room: 'Dining Room',
    colour: 'Terracotta Clay',
    hex: '#B87558',
    finish: 'Satin',
    created: 'Dec 10, 2026',
    modified: 'Dec 24, 2026',
    sortDate: 4,
    fav: true,
    img: IMAGES.diningNordic,
  },
  {
    id: 4,
    name: 'Coastal Guest Room',
    room: 'Bedroom',
    colour: 'Ocean Breeze',
    hex: '#8FAFC1',
    finish: 'Satin',
    created: 'Dec 08, 2026',
    modified: 'Dec 21, 2026',
    sortDate: 3,
    fav: false,
    img: IMAGES.heroRoom,
  },
  {
    id: 5,
    name: 'Elegant Study Room',
    room: 'Other',
    colour: 'Midnight Blue',
    hex: '#34465A',
    finish: 'Matte',
    created: 'Dec 05, 2026',
    modified: 'Dec 19, 2026',
    sortDate: 2,
    fav: true,
    img: IMAGES.slateStudy,
  },
  {
    id: 6,
    name: 'Nature-Inspired Bedroom',
    room: 'Bedroom',
    colour: 'Forest Green',
    hex: '#536B56',
    finish: 'Matte',
    created: 'Dec 02, 2026',
    modified: 'Dec 15, 2026',
    sortDate: 1,
    fav: false,
    img: IMAGES.terracottaAccent,
  },
];

export const DASHBOARD_RECENT_PROJECTS = [
  {
    id: 101,
    name: 'Living Room Makeover',
    room: 'Living Room',
    colour: 'Terracotta Clay',
    hex: '#B87558',
    finish: 'Matte',
    modified: 'Edited 2 hours ago',
    img: IMAGES.livingWarm,
  },
  {
    id: 102,
    name: 'Modern Bedroom',
    room: 'Bedroom',
    colour: 'Sage Mist',
    hex: '#82917B',
    finish: 'Matte',
    modified: 'Edited yesterday',
    img: IMAGES.bedroomCalm,
  },
  {
    id: 103,
    name: 'Dining Room Design',
    room: 'Dining Room',
    colour: 'Warm Alabaster',
    hex: '#E5DDD0',
    finish: 'Satin',
    modified: 'Edited 3 days ago',
    img: IMAGES.diningNordic,
  },
];

export const INITIAL_ADMIN_USERS = [
  {
    id: 1,
    name: 'Elena Vance',
    email: 'elena.vance@studio.io',
    date: 'Dec 10, 2026',
    projects: 12,
    status: 'Active',
    role: 'Designer',
  },
  {
    id: 2,
    name: 'Marcus Thorne',
    email: 'm.thorne@arch.com',
    date: 'Dec 14, 2026',
    projects: 8,
    status: 'Active',
    role: 'Homeowner',
  },
  {
    id: 3,
    name: 'Clara Lin',
    email: 'clara.lin@decor.co',
    date: 'Dec 19, 2026',
    projects: 5,
    status: 'Pending',
    role: 'Designer',
  },
  {
    id: 4,
    name: 'Julian Mercer',
    email: 'j.mercer@home.net',
    date: 'Dec 22, 2026',
    projects: 3,
    status: 'Active',
    role: 'Homeowner',
  },
];

export const INITIAL_ADMIN_COLOURS = [
  {
    id: 1,
    name: 'Sage Mist',
    hex: '#A3B09A',
    rgb: '163, 176, 154',
    category: 'Greens',
    brand: 'Atelier Paints',
    finishes: 'Matte, Satin',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Terracotta Clay',
    hex: '#B87558',
    rgb: '184, 117, 88',
    category: 'Pinks & Terracotta',
    brand: 'Earth & Hue',
    finishes: 'Matte, Satin',
    status: 'Active',
  },
  {
    id: 3,
    name: 'Warm Ivory',
    hex: '#F5F0E6',
    rgb: '245, 240, 230',
    category: 'Whites & Creams',
    brand: 'Atelier Paints',
    finishes: 'Matte, Satin, Glossy',
    status: 'Active',
  },
  {
    id: 4,
    name: 'Ocean Breeze',
    hex: '#8FAFC1',
    rgb: '143, 175, 193',
    category: 'Blues',
    brand: 'Nordic Coat',
    finishes: 'Satin, Glossy',
    status: 'Active',
  },
];

export const INITIAL_ADMIN_PATTERNS = [
  {
    id: 1,
    name: 'Botanical Linen',
    category: 'Floral',
    desc: 'Soft organic leaf motif for accent walls.',
    status: 'Active',
    icon: 'floral',
  },
  {
    id: 2,
    name: 'Atelier Herringbone',
    category: 'Geometric',
    desc: 'Subtle architectural linework.',
    status: 'Active',
    icon: 'geometric',
  },
  {
    id: 3,
    name: 'Plaster Wash',
    category: 'Textured',
    desc: 'Warm limewash surface depth.',
    status: 'Active',
    icon: 'textured',
  },
  {
    id: 4,
    name: 'Horizon Waves',
    category: 'Abstract',
    desc: 'Gentle tonal sweep for modern lounges.',
    status: 'Draft',
    icon: 'abstract',
  },
];

export const ADMIN_CHART_DATA = {
  '7d': {
    label: '+84 this period',
    points: '25,95 88,82 151,86 214,62 277,54 340,48 395,36',
    bars: [
      { label: 'Mon', uploads: 48, saved: 34 },
      { label: 'Wed', uploads: 64, saved: 52 },
      { label: 'Fri', uploads: 76, saved: 60 },
      { label: 'Sun', uploads: 88, saved: 74 },
    ],
  },
  '30d': {
    label: '+312 this period',
    points: '25,110 88,96 151,88 214,68 277,58 340,42 395,28',
    bars: [
      { label: 'W1', uploads: 58, saved: 44 },
      { label: 'W2', uploads: 72, saved: 56 },
      { label: 'W3', uploads: 78, saved: 66 },
      { label: 'W4', uploads: 94, saved: 80 },
    ],
  },
  '3m': {
    label: '+842 this period',
    points: '25,114 88,100 151,78 214,72 277,50 340,38 395,24',
    bars: [
      { label: 'M1', uploads: 66, saved: 48 },
      { label: 'M2', uploads: 82, saved: 68 },
      { label: 'M3', uploads: 92, saved: 76 },
      { label: 'Now', uploads: 98, saved: 84 },
    ],
  },
  '1y': {
    label: '+1,248 this period',
    points: '25,118 88,108 151,92 214,76 277,60 340,34 395,20',
    bars: [
      { label: 'Q1', uploads: 50, saved: 38 },
      { label: 'Q2', uploads: 68, saved: 54 },
      { label: 'Q3', uploads: 84, saved: 72 },
      { label: 'Q4', uploads: 96, saved: 86 },
    ],
  },
};
