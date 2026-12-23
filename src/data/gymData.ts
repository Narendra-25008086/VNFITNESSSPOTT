export const GYM_CONTACT = {
  brandName: 'VN Fitness Spott',
  locationShort: 'George Town',
  landmark: 'Near Mannady Metro',
  address: '#179. Prakasam Salai, 2 Floor. Broadway, Chennai - 600 001',
  phoneDisplay: '+91 89395 85960',
  phoneHref: 'tel:+918939585960',
  whatsappNumber: '918939585960',
  whatsappDefaultUrl:
    'https://wa.me/918939585960?text=Hi%20VN%20Fitness%20Spott%2C%20I%20want%20to%20enquire%20about%20membership%20and%20gym%20timings.',
  whatsappOffersUrl:
    'https://wa.me/918939585960?text=Hi%20VN%20Fitness%20Spott%2C%20please%20notify%20me%20when%20your%20next%20special%20offer%20or%20seasonal%20deal%20goes%20live.',
  whatsappVisitUrl:
    'https://wa.me/918939585960?text=Hi%20VN%20Fitness%20Spott%2C%20I%27d%20like%20to%20visit%20the%20gym%20near%20Mannady%20Metro.%20Please%20share%20location%20details%20and%20open%20timings.',
  whatsappContactUrl:
    'https://wa.me/918939585960?text=Hi%20VN%20Fitness%20Spott%2C%20I%20have%20a%20question%20about%20joining%20your%20gym.%20Please%20get%20back%20to%20me.',
  whatsappFloatingUrl:
    'https://wa.me/918939585960?text=Hi%20VN%20Fitness%20Spott%2C%20I%20just%20visited%20your%20website%20and%20would%20like%20quick%20info%20about%20joining.',
  whatsappShortUrl: 'https://wa.me/918939585960',
  mapsUrl: 'https://maps.app.goo.gl/8Rpb33aLTjQRUsgR8?g_st=ac',
  instagramUrl:
    'https://www.instagram.com/army__fitness_instructor?utm_source=qr&cnvx=aWZsb2w5NGdyeDdh',
  instagramHandle: '@army__fitness_instructor',
  email: 'vnfitnessspott@gmail.com',
  emailHref: 'mailto:vnfitnessspott@gmail.com',
  timings: 'Mon–Sat: 5:00 AM – 10:30 AM · 4:00 PM – 10:00 PM',
  ladiesTimings: 'Ladies Only: 11:00 AM – 3:30 PM',
  sundayTimings: 'Sunday: 6:00 AM – 10:00 AM only',
  hoursShort: '7 DAYS OPEN',
  established: 'EST. 2017 · MANNADY METRO',
};

export const GYM_IMAGES = {
  logo: '/assets/aistudio/image_08c57ff3.png',
  logoIcon: '/assets/aistudio/image_b6428a85.png',
  heroBg: '/src/assets/images/hero_gym_floor_1797993548777.jpg',
  heroBodybuilder: '/assets/aistudio/image_236eb0c4.png',
  aboutFloor: '/assets/aistudio/image_b8699de2.png',
};

export interface NavItem {
  label: string;
  href: string;
  accent?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Trainers', href: '#trainers' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact', accent: true },
];

export const HIGHLIGHT_MENU_ITEMS: NavItem[] = [
  { label: 'Proven On The Floor', href: '#stats' },
  { label: 'Offers', href: '#offers' },
  { label: 'Champions of Our Gym', href: '#champions' },
  { label: 'Real Transformations', href: '#transformations' },
  { label: 'Member Words', href: '#testimonials' },
  { label: 'Start Your Trial', href: '#enquiry', accent: true },
];

export interface StatItem {
  id: string;
  target?: number;
  suffix?: string;
  displayText?: string;
  label: string;
}

export const STATS: StatItem[] = [
  { id: 'members', target: 105, suffix: '+', label: 'Active Members' },
  { id: 'trainers', target: 3, suffix: '', label: 'Experienced Trainers' },
  { id: 'years', target: 6, suffix: '+', label: 'Years in George Town' },
  { id: 'days', displayText: '7 DAYS', label: 'Open Every Week' },
];

export type InterestOption =
  | 'Weight Training'
  | 'Cardio'
  | 'Personal Training'
  | 'Diet Plan'
  | 'Affordable Supplements';

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  tagline?: string;
  image: string;
  alt: string;
  imageFit?: 'cover' | 'contain';
  icon: 'dumbbell' | 'run' | 'coach' | 'nutrition' | 'supplements' | 'music';
  interestValue: InterestOption;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'weight-training',
    title: 'Weight Training',
    description:
      'Free weights, power racks, plate-loaded and cable machines maintained daily.',
    image: '/assets/aistudio/image_2165179f.png',
    alt: 'Athlete performing heavy EZ barbell curls in the weight training zone',
    imageFit: 'contain',
    icon: 'dumbbell',
    interestValue: 'Weight Training',
  },
  {
    id: 'cardio-zone',
    title: 'Cardio Zone',
    description:
      'Treadmills, cross trainers, spin bikes, and rowers for stamina and conditioning.',
    image: '/src/assets/images/cardio_zone_1797959961409.jpg',
    alt: 'Modern cardio zone with treadmills, ellipticals, and spin bikes under warm gold lighting',
    icon: 'run',
    interestValue: 'Cardio',
  },
  {
    id: 'personal-training',
    title: 'Personal Training',
    description:
      'One-to-one coaching with a custom plan, form checks, and weekly progression.',
    image: '/assets/aistudio/image_da11ff14.png',
    alt: 'Personal trainer guiding a member on cable curl form',
    imageFit: 'contain',
    icon: 'coach',
    interestValue: 'Personal Training',
  },
  {
    id: 'diet-nutrition',
    title: 'Diet & Nutrition',
    description:
      'Budget-friendly genuine supplements, personalized meal plans, and practical everyday coaching.',
    image: '/assets/aistudio/image_4b3aafe4.png',
    alt: 'VN Fitness Spott personalized diet and nutrition plans poster',
    imageFit: 'contain',
    icon: 'nutrition',
    interestValue: 'Diet Plan',
  },
  {
    id: 'affordable-supplements',
    title: 'Affordable Supplements',
    description:
      'Genuine, high-quality supplements at budget-friendly prices that are accessible to everyone.',
    image: '/assets/aistudio/image_3674dc79.png',
    alt: 'Genuine sealed gym supplements including multivitamin, BCAA, whey protein, and mass gainer',
    imageFit: 'contain',
    icon: 'supplements',
    interestValue: 'Affordable Supplements',
  },
  {
    id: 'music-vibes',
    title: 'Training With Music Vibes',
    description:
      'High-energy sessions with motivating beats and a positive atmosphere — enjoy every rep and build strength while having fun.',
    tagline: 'Train Hard. Feel the Beat. Get Stronger!',
    image: '/src/assets/images/music_vibes_training_1797959964188.jpg',
    alt: 'Athletes training with high energy under warm gold lighting and studio speakers',
    icon: 'music',
    interestValue: 'Weight Training',
  },
];

export const ABOUT_PILLARS = [
  { id: 'equipment', label: 'Modern Equipment', icon: 'precision' as const },
  { id: 'trainers', label: 'Experienced Trainers', icon: 'verified' as const },
  { id: 'atmosphere', label: 'Motivating Atmosphere', icon: 'flame' as const },
];

export const WHY_CHOOSE_US = [
  'Beginner Friendly',
  'Personal Plans',
  'Clean & Hygienic',
  'Pocket-Friendly Fees',
  'Real Results',
];

export interface TrainerItem {
  id: string;
  name: string;
  role: string;
  bio: string;
  highlights?: string[];
  motto?: string;
  certification: string;
  experience: string;
  image: string;
  alt: string;
}

export const TRAINERS: TrainerItem[] = [
  {
    id: 'senthilkumar',
    name: 'Senthilkumar A',
    role: 'Gym Owner & Head Trainer',
    bio: 'Founder and owner of the gym. Tamil Nadu District-Level Competition – 3rd Prize (2006). Lead trainer, providing professional fitness guidance and training.',
    certification: 'TN District-Level – 3rd Prize (2006)',
    experience: 'Founder & Owner',
    image: '/assets/aistudio/image_42571da3.png',
    alt: 'Senthilkumar A — Gym Owner & Head Trainer',
  },
  {
    id: 'santhakumar',
    name: 'Santhakumar',
    role: 'Master Fitness Trainer',
    bio: 'Competition-tested physique coach guiding members toward peak strength and stage-level discipline.',
    highlights: [
      '2nd, 3rd & 4th Place – District-Level Competitions',
      'Mr. Madhavaram Title Holder',
      'Mr. Manali – Gold Medalist',
      'Mr. Tamil Nadu – Top 5 Finalist',
    ],
    certification: 'Mr. Madhavaram · Mr. Manali Gold',
    experience: 'Mr. Tamil Nadu Top 5',
    image: '/assets/aistudio/image_2db15390.png',
    alt: 'Santhakumar — Master Fitness Trainer',
  },
  {
    id: 'rocky',
    name: 'Rocky',
    role: 'Master Fitness Trainer',
    bio: 'Dedicated to professional fitness training, building consistency and performance for every member.',
    highlights: [
      'Dedicated to professional fitness training',
      'Focused on improving strength, fitness and performance',
      'Motivates members to stay consistent and achieve their goals',
    ],
    motto: 'TRAIN HARD • STAY CONSISTENT • GET STRONGER',
    certification: 'Master Fitness Trainer',
    experience: 'Strength & Performance',
    image: '/src/assets/images/coach_rocky_1797960702942.jpg',
    alt: 'Rocky — Master Fitness Trainer',
  },
];

export const ADMISSION_FEE = '₹200';

export type MembershipCategoryId =
  | 'gym'
  | 'gym-cardio'
  | 'ladies'
  | 'personal-training';

export interface PlanItem {
  id: string;
  name: string;
  durationLabel: string;
  price: string;
  savings?: string;
  perMonth?: string;
  description: string;
  popular?: boolean;
  interestValue: InterestOption;
}

export interface MembershipCategory {
  id: MembershipCategoryId;
  tabLabel: string;
  title: string;
  subtitle: string;
  timing: string;
  admissionFee: string;
  note?: string;
  highlights?: string[];
  plans: PlanItem[];
}

export const MEMBERSHIP_CATEGORIES: MembershipCategory[] = [
  {
    id: 'gym',
    tabLabel: 'Gym',
    title: 'Gym Membership',
    subtitle: 'Full access to free weights, strength machines, and power racks.',
    timing: 'Mon–Sat: 5:00 AM – 10:30 AM & 4:00 PM – 10:00 PM · Sun: 6:00 AM – 10:00 AM',
    admissionFee: ADMISSION_FEE,
    plans: [
      {
        id: 'gym-monthly',
        name: 'Monthly',
        durationLabel: '1 Month',
        price: '₹1,200',
        perMonth: '₹1,200 / mo',
        description: 'Strength floor access across morning and evening batches.',
        interestValue: 'Weight Training',
      },
      {
        id: 'gym-quarterly',
        name: 'Quarterly',
        durationLabel: '3 Months',
        price: '₹2,999',
        savings: 'Save ₹601',
        perMonth: '≈ ₹1,000 / mo',
        description: 'Our most picked strength plan for steady 12-week progress.',
        popular: true,
        interestValue: 'Weight Training',
      },
      {
        id: 'gym-half-yearly',
        name: 'Half-Yearly',
        durationLabel: '6 Months',
        price: '₹5,500',
        savings: 'Save ₹1,700',
        perMonth: '≈ ₹917 / mo',
        description: 'Consistent half-year access for building serious strength.',
        interestValue: 'Weight Training',
      },
      {
        id: 'gym-annual',
        name: 'Annual',
        durationLabel: '12 Months',
        price: '₹8,999',
        savings: 'Save ₹5,401',
        perMonth: '≈ ₹750 / mo',
        description: 'Best year-round value for dedicated everyday lifters.',
        interestValue: 'Weight Training',
      },
    ],
  },
  {
    id: 'gym-cardio',
    tabLabel: 'Gym & Cardio',
    title: 'Gym & Cardio',
    subtitle: 'Complete strength floor plus full cardio zone for stamina and fat loss.',
    timing: 'Mon–Sat: 5:00 AM – 10:30 AM & 4:00 PM – 10:00 PM · Sun: 6:00 AM – 10:00 AM',
    admissionFee: ADMISSION_FEE,
    plans: [
      {
        id: 'gc-monthly',
        name: 'Monthly',
        durationLabel: '1 Month',
        price: '₹1,600',
        perMonth: '₹1,600 / mo',
        description: 'All weight training equipment plus full cardio zone access.',
        interestValue: 'Cardio',
      },
      {
        id: 'gc-quarterly',
        name: 'Quarterly',
        durationLabel: '3 Months',
        price: '₹3,999',
        savings: 'Save ₹801',
        perMonth: '≈ ₹1,333 / mo',
        description: 'Ideal combo for conditioning, fat loss, and lean muscle.',
        popular: true,
        interestValue: 'Cardio',
      },
      {
        id: 'gc-half-yearly',
        name: 'Half-Yearly',
        durationLabel: '6 Months',
        price: '₹7,000',
        savings: 'Save ₹2,600',
        perMonth: '≈ ₹1,167 / mo',
        description: 'Six months of full gym, CrossFit conditioning, and cardio.',
        interestValue: 'Cardio',
      },
      {
        id: 'gc-annual',
        name: 'Annual',
        durationLabel: '12 Months',
        price: '₹11,000',
        savings: 'Save ₹8,200',
        perMonth: '≈ ₹917 / mo',
        description: 'Maximum annual savings with unrestricted gym & cardio access.',
        interestValue: 'Cardio',
      },
    ],
  },
  {
    id: 'ladies',
    tabLabel: 'Ladies Only',
    title: 'Exclusively For Ladies',
    subtitle: 'Cardio, Strengthening, Yoga, Aerobics & Group Workout.',
    timing: '11:00 AM – 3:30 PM (Dedicated Ladies Batch)',
    admissionFee: ADMISSION_FEE,
    plans: [
      {
        id: 'ladies-monthly',
        name: 'Monthly',
        durationLabel: '1 Month',
        price: '₹1,400',
        perMonth: '₹1,400 / mo',
        description: 'Dedicated daytime batch with cardio, yoga, and strengthening.',
        interestValue: 'Cardio',
      },
      {
        id: 'ladies-quarterly',
        name: 'Quarterly',
        durationLabel: '3 Months',
        price: '₹3,800',
        savings: 'Save ₹400',
        perMonth: '≈ ₹1,267 / mo',
        description: 'Three months of guided aerobics, toning, and group workouts.',
        popular: true,
        interestValue: 'Cardio',
      },
      {
        id: 'ladies-half-yearly',
        name: 'Half-Yearly',
        durationLabel: '6 Months',
        price: '₹6,200',
        savings: 'Save ₹2,200',
        perMonth: '≈ ₹1,033 / mo',
        description: 'Half-year consistency for sustainable weight loss and fitness.',
        interestValue: 'Cardio',
      },
      {
        id: 'ladies-annual',
        name: 'Annual',
        durationLabel: '12 Months',
        price: '₹14,000',
        savings: 'Save ₹2,800',
        perMonth: '≈ ₹1,167 / mo',
        description: 'Full-year access to our exclusive ladies-only sessions.',
        interestValue: 'Cardio',
      },
    ],
  },
  {
    id: 'personal-training',
    tabLabel: 'Personal Training',
    title: 'Personal Training',
    subtitle:
      'Academic training in exercise science, nutrition, fitness assessment, exercise programming, and coaching techniques.',
    timing: 'Flexible Mon–Sat & Sunday Morning (6:00 AM – 10:00 AM) Slots',
    admissionFee: ADMISSION_FEE,
    highlights: [
      'Lose Body Fat',
      'Sports Injuries',
      'Sports Training',
      'Experienced Coaches',
      'Committed Guidance',
      'Professional Programming',
    ],
    plans: [
      {
        id: 'pt-monthly',
        name: 'Monthly',
        durationLabel: '1 Month',
        price: '₹3,000',
        perMonth: '₹3,000 / mo',
        description: '1-on-1 coaching, custom workout split, and form supervision.',
        interestValue: 'Personal Training',
      },
      {
        id: 'pt-quarterly',
        name: 'Quarterly',
        durationLabel: '3 Months',
        price: '₹7,499',
        savings: 'Save ₹1,501',
        perMonth: '≈ ₹2,500 / mo',
        description: 'Structured 12-week transformation with fitness assessments.',
        popular: true,
        interestValue: 'Personal Training',
      },
      {
        id: 'pt-half-yearly',
        name: 'Half-Yearly',
        durationLabel: '6 Months',
        price: '₹14,999',
        savings: 'Save ₹3,001',
        perMonth: '≈ ₹2,500 / mo',
        description: 'Long-term body recomposition, nutrition, and strength coaching.',
        interestValue: 'Personal Training',
      },
      {
        id: 'pt-annual',
        name: 'Annual',
        durationLabel: '12 Months',
        price: '₹29,999',
        savings: 'Save ₹6,001',
        perMonth: '≈ ₹2,500 / mo',
        description: 'Year-round dedicated coach for peak conditioning and sports goals.',
        interestValue: 'Personal Training',
      },
    ],
  },
];

export interface TransformationItem {
  id: string;
  name: string;
  beforeWeight: string;
  afterWeight: string;
  result: string;
  caption: string;
  before: string;
  after: string;
}

export const TRANSFORMATIONS: TransformationItem[] = [
  {
    id: 'member-01',
    name: 'Member 01',
    beforeWeight: '108 kg',
    afterWeight: '82 kg',
    result: 'Lost 26 kg',
    caption: 'Member 01 · 108 kg → 82 kg · Lost 26 kg',
    before: '/assets/aistudio/image_2a5ddbc2.png',
    after: '/assets/aistudio/image_590b105a.png',
  },
  {
    id: 'member-02',
    name: 'Member 02',
    beforeWeight: '82 kg',
    afterWeight: '61 kg',
    result: 'Lost 21 kg',
    caption: 'Member 02 · 82 kg → 61 kg · Lost 21 kg',
    before: '/assets/aistudio/image_15df00b3.png',
    after: '/assets/aistudio/image_12358dcb.png',
  },
  {
    id: 'member-03',
    name: 'Member 03',
    beforeWeight: '90 kg',
    afterWeight: '76 kg',
    result: 'Lost 14 kg',
    caption: 'Member 03 · 90 kg → 76 kg · Lost 14 kg',
    before: '/assets/aistudio/image_2b7dd989.png',
    after: '/assets/aistudio/image_d273af83.png',
  },
  {
    id: 'member-04',
    name: 'Member 04',
    beforeWeight: '44 kg',
    afterWeight: '45 kg',
    result: 'Gained 1 kg',
    caption: 'Member 04 · 44 kg → 45 kg · Gained 1 kg',
    before: '/assets/aistudio/image_8a383fe3.png',
    after: '/assets/aistudio/image_ba34c673.png',
  },
  {
    id: 'member-05',
    name: 'Member 05',
    beforeWeight: '100 kg',
    afterWeight: '79 kg',
    result: 'Lost 21 kg',
    caption: 'Member 05 · 100 kg → 79 kg · Lost 21 kg',
    before: '/assets/aistudio/image_90fa69e8.png',
    after: '/assets/aistudio/image_ca89bbd2.png',
  },
  {
    id: 'member-06',
    name: 'Member 06',
    beforeWeight: '91 kg',
    afterWeight: '59 kg',
    result: 'Lost 32 kg',
    caption: 'Member 06 · 91 kg → 59 kg · Lost 32 kg',
    before: '/assets/aistudio/image_0d11cb79.png',
    after: '/assets/aistudio/image_9b3c554e.png',
  },
  {
    id: 'member-07',
    name: 'Member 07',
    beforeWeight: '89 kg',
    afterWeight: '81 kg',
    result: 'Lost 8 kg',
    caption: 'Member 07 · 89 kg → 81 kg · Lost 8 kg',
    before: '/assets/aistudio/image_969a5ecf.png',
    after: '/assets/aistudio/image_69349a67.png',
  },
  {
    id: 'member-08',
    name: 'Member 08',
    beforeWeight: '112 kg',
    afterWeight: '72 kg',
    result: 'Lost 40 kg',
    caption: 'Member 08 · 112 kg → 72 kg · Lost 40 kg',
    before: '/assets/aistudio/image_87ef103a.png',
    after: '/assets/aistudio/image_d82a6645.png',
  },
  {
    id: 'member-09',
    name: 'Member 09',
    beforeWeight: '94 kg',
    afterWeight: '85 kg',
    result: 'Lost 9 kg',
    caption: 'Member 09 · 94 kg → 85 kg · Lost 9 kg',
    before: '/assets/aistudio/image_8c81bdf9.png',
    after: '/assets/aistudio/image_5cf5e245.png',
  },
  {
    id: 'member-10',
    name: 'Member 10',
    beforeWeight: '115 kg',
    afterWeight: '57 kg',
    result: 'Lost 58 kg',
    caption: 'Member 10 · 115 kg → 57 kg · Lost 58 kg',
    before: '/assets/aistudio/image_8bbcd475.png',
    after: '/assets/aistudio/image_283bb6ae.png',
  },
];

export interface ChampionItem {
  id: string;
  src: string;
  alt: string;
}

export const CHAMPIONS: ChampionItem[] = [
  {
    id: 'champion-1',
    src: '/assets/aistudio/image_3ddec1d9.png',
    alt: 'VN Fitness Spott champion athlete and coach mirror physique pose',
  },
  {
    id: 'champion-2',
    src: '/assets/aistudio/image_b54837e0.png',
    alt: 'Champion athlete holding gold trophy and medals alongside coach with silver trophy',
  },
  {
    id: 'champion-3',
    src: '/assets/aistudio/image_c977d758.png',
    alt: 'Backstage competition prep with coach before stepping on stage',
  },
  {
    id: 'champion-4',
    src: '/assets/aistudio/image_8ed47b03.png',
    alt: 'First place winner holding gold trophy, medal, and certificate',
  },
  {
    id: 'champion-5',
    src: '/assets/aistudio/image_490ecc6d.png',
    alt: 'On-stage bodybuilding competition pose from VN Fitness Spott',
  },
  {
    id: 'champion-6',
    src: '/assets/aistudio/image_8eca59b9.png',
    alt: 'Coach and champion athlete post-session physique pose',
  },
  {
    id: 'champion-7',
    src: '/assets/aistudio/image_00df3b11.png',
    alt: 'VN Fitness Spott gym athletes flexing together',
  },
  {
    id: 'champion-8',
    src: '/assets/aistudio/image_2528ecfc.png',
    alt: 'Coach with muscular champion athlete flexing bicep',
  },
  {
    id: 'champion-9',
    src: '/assets/aistudio/image_99eee2ce.png',
    alt: 'Champion athlete posing alongside coach inside the gym',
  },
  {
    id: 'champion-10',
    src: '/assets/aistudio/image_386721b6.png',
    alt: 'Champion athlete flexing alongside coach on the gym floor',
  },
  {
    id: 'champion-11',
    src: '/assets/aistudio/image_4e57db0d.png',
    alt: 'Muscular champion athlete with coach on the gym floor',
  },
  {
    id: 'champion-12',
    src: '/assets/aistudio/image_6b46aa80.png',
    alt: 'Physique champion athlete and coach posing together',
  },
  {
    id: 'champion-13',
    src: '/assets/aistudio/image_e4765539.png',
    alt: 'First place champion flexing with gold trophy and certificate beside coach',
  },
  {
    id: 'champion-14',
    src: '/assets/aistudio/image_44a2bd96.png',
    alt: 'Black-and-white classic physique portrait inside VN Fitness Spott',
  },
  {
    id: 'champion-15',
    src: '/assets/aistudio/image_bb97ab4d.png',
    alt: 'VN Fitness Spott athlete mirror physique flex on the gym floor',
  },
  {
    id: 'champion-16',
    src: '/assets/aistudio/image_7_87b3d181.png',
    alt: 'Backlit monochrome silhouette physique pose',
  },
  {
    id: 'champion-17',
    src: '/assets/aistudio/image_8b41e8aa.png',
    alt: 'Muscular champion standing on the VN Fitness Spott gym floor',
  },
  {
    id: 'champion-18',
    src: '/assets/aistudio/image_f6f2e702.png',
    alt: 'On-stage bodybuilding competitor flexing with trophy',
  },
  {
    id: 'champion-19',
    src: '/assets/aistudio/image_cd83498d.png',
    alt: 'VN Fitness Spott coach and member selfie at the gym',
  },
  {
    id: 'champion-20',
    src: '/assets/aistudio/image_3dcd7445.png',
    alt: 'VN Fitness Spott coach with member on the gym floor',
  },
  {
    id: 'champion-21',
    src: '/assets/aistudio/image_495621fa.png',
    alt: 'Post-workout selfie with VN Fitness Spott coach',
  },
  {
    id: 'champion-22',
    src: '/assets/aistudio/image_d4b8a652.png',
    alt: 'Coach and smiling gym member posing after training',
  },
  {
    id: 'champion-23',
    src: '/assets/aistudio/image_17d021f4.png',
    alt: 'Coach with member posing on the VN Fitness Spott floor',
  },
  {
    id: 'champion-24',
    src: '/assets/aistudio/image_f3524fdc.png',
    alt: 'Coach celebrating gym member bicep flex in front of transformation wall',
  },
];

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gallery-1',
    src: '/src/assets/images/gallery_chalk_barbell_1797993550672.jpg',
    alt: 'Chalk-dusted hands gripping steel barbell',
    caption: 'Chalk & Heavy Barbell',
  },
  {
    id: 'gallery-2',
    src: '/src/assets/images/gallery_dumbbell_rack_1797993551660.jpg',
    alt: 'Worn iron dumbbells on rack',
    caption: 'Iron Dumbbell Rack',
  },
  {
    id: 'gallery-3',
    src: '/src/assets/images/gallery_lifting_crowd_1797993550838.jpg',
    alt: 'Members training on the gym floor',
    caption: 'Evening Lifting Crowd',
  },
  {
    id: 'gallery-4',
    src: '/src/assets/images/gallery_squat_rack_1797993551267.jpg',
    alt: 'Squat rack loaded with iron plates',
    caption: 'Power Squat Rack',
  },
];

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  rating: number;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'suresh',
    quote:
      "Came in after office hours with zero idea what to do. Senthilkumar anna built my plan and I'm down 8 kg.",
    author: 'Suresh M.',
    rating: 5,
  },
  {
    id: 'anitha',
    quote:
      'Clean gym, no judgement, and the trainers really push you. Best decision this year.',
    author: 'Anitha K.',
    rating: 5,
  },
  {
    id: 'imran',
    quote: 'Closest good gym to Mannady Metro. I train before work every day.',
    author: 'Imran B.',
    rating: 5,
  },
];
