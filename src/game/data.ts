import { BookstoreItem, MajorConfig, MajorId, SemesterDef, TrailEvent } from './types';

export const MAJORS: Record<MajorId, MajorConfig> = {
  cs: {
    id: 'cs',
    name: 'Computer Science',
    tagline: 'High starting cash, high stress, brutal curve.',
    startingCash: 450,
    difficultyMultiplier: 1.2,
    difficultyLabel: 'HARD (1.2x)',
    startingGpa: 3.25,
    startingHealth: 90,
    startingSanity: 80,
  },
  art: {
    id: 'art',
    name: 'Art History',
    tagline: 'Low starting cash, high morale, forgiving grading.',
    startingCash: 220,
    difficultyMultiplier: 0.85,
    difficultyLabel: 'CHILL (0.85x)',
    startingGpa: 3.4,
    startingHealth: 95,
    startingSanity: 100,
  },
  premed: {
    id: 'premed',
    name: 'Pre-Med',
    tagline: 'Brutal academic difficulty. Organic Chemistry awaits.',
    startingCash: 320,
    difficultyMultiplier: 1.4,
    difficultyLabel: 'BRUTAL (1.4x)',
    startingGpa: 3.2,
    startingHealth: 85,
    startingSanity: 75,
  },
  undecided: {
    id: 'undecided',
    name: 'Undecided',
    tagline: 'Balanced cash, steady pace, flexible electives.',
    startingCash: 350,
    difficultyMultiplier: 1.0,
    difficultyLabel: 'BALANCED (1.0x)',
    startingGpa: 3.3,
    startingHealth: 95,
    startingSanity: 95,
  },
};

export const BOOKSTORE_ITEMS: BookstoreItem[] = [
  {
    key: 'ramen',
    name: 'Ramen Packs',
    unit: 'pack',
    price: 3,
    effectSummary: 'Food supply (+14 Health, +6 Sanity when eaten; 2 used per semester)',
  },
  {
    key: 'coldbrew',
    name: 'Cold Brew Coffees',
    unit: 'bottle',
    price: 5,
    effectSummary: '+12 Sanity & +0.10 GPA exam focus boost for current semester',
  },
  {
    key: 'textbooks',
    name: 'Textbooks',
    unit: 'book',
    price: 45,
    effectSummary: 'Passive exam defense; study once/sem for +0.14 GPA (-8 Sanity)',
  },
  {
    key: 'meds',
    name: 'Ibuprofen / Emergen-C',
    unit: 'box',
    price: 12,
    effectSummary: 'Cures Dorm Plague immediately and restores +24 Health',
  },
];

export const SEMESTERS: SemesterDef[] = [
  {
    number: 1,
    term: 'Freshman Fall',
    title: 'Orientation & Dorms',
    scene: 'dorm',
    description:
      'Move-in day smells like cardboard and cheap floor wax. Your three dormmates are already arguing over the mini-fridge. How will you spend your first semester?',
    choices: [
      {
        id: 'sem1_frat',
        label: 'Join a chaotic frat/sorority',
        summary: '-$90 dues · +18 Sanity · -12 Health · -0.24 GPA',
        outcomeText:
          'You survived Rush Week, made lifelong connections, and completely forgot to attend Friday 8 AM lectures.',
        delta: { cash: -90, sanity: 18, health: -12, gpa: -0.24 },
      },
      {
        id: 'sem1_club',
        label: 'Join a nerdy campus club',
        summary: '-$20 snacks · +12 Sanity · -5 Health · +0.12 GPA',
        outcomeText:
          'Weekly board game nights and shared lecture notes keep your spirits high and your grades steady.',
        delta: { cash: -20, sanity: 12, health: -5, gpa: 0.12 },
      },
      {
        id: 'sem1_solo',
        label: 'Grind solo in the library',
        summary: '$0 · -18 Sanity · -10 Health · +0.28 GPA',
        outcomeText:
          'You claim a corner carrel on the 4th floor. Your GPA soars, though your dormmates barely recognize you.',
        delta: { cash: 0, sanity: -18, health: -10, gpa: 0.28 },
      },
    ],
  },
  {
    number: 2,
    term: 'Freshman Spring',
    title: 'The Weed-Out Class',
    scene: 'lab',
    description:
      'The professor announces on Day 1 that half the lecture hall will drop before midterms. Problem sets are due every 48 hours.',
    choices: [
      {
        id: 'sem2_tutor',
        label: 'Hire an expensive private tutor',
        summary: '-$160 · +6 Sanity · -6 Health · +0.30 GPA',
        outcomeText:
          'Your wallet weeps, but weekly 1-on-1 drilling turns impossible equations into muscle memory.',
        delta: { cash: -160, sanity: 6, health: -6, gpa: 0.3 },
      },
      {
        id: 'sem2_allnight',
        label: 'Pull solo all-nighters before exams',
        summary: '$0 · -22 Sanity · -24 Health · +0.14 GPA',
        outcomeText:
          'Fluorescent lab lights and lukewarm tap water carry you across the curve, at a steep toll.',
        delta: { cash: 0, sanity: -22, health: -24, gpa: 0.14 },
      },
      {
        id: 'sem2_group',
        label: 'Form a chaotic study group',
        summary: '-$25 pizza · +10 Sanity · -10 Health · +0.06 GPA',
        outcomeText:
          'Half the session is spent arguing about memes, yet collective panic still gets the lab turned in.',
        delta: { cash: -25, sanity: 10, health: -10, gpa: 0.06 },
      },
    ],
  },
  {
    number: 3,
    term: 'Sophomore Fall',
    title: 'Off-Campus Housing',
    scene: 'apartment',
    description:
      'Campus dorm lottery failed you. You need a place to live within walking distance of the quad before classes start Monday.',
    choices: [
      {
        id: 'sem3_basement',
        label: 'Cheap, moldy basement with 4 roommates',
        summary: '-$95 rent · -12 Sanity · -18 Health · +0.04 GPA',
        outcomeText:
          'Rent is dirt cheap, though the dehumidifier runs 24/7 and someone keeps stealing your forks.',
        delta: { cash: -95, sanity: -12, health: -18, gpa: 0.04 },
      },
      {
        id: 'sem3_studio',
        label: 'Overpriced quiet studio apartment',
        summary: '-$240 rent · +16 Sanity · +8 Health · +0.14 GPA',
        outcomeText:
          'Blissful silence and your own bathroom boost your sleep and focus, even as your savings evaporate.',
        delta: { cash: -240, sanity: 16, health: 8, gpa: 0.14 },
      },
      {
        id: 'sem3_futon',
        label: 'Sublet a shared living room alcove',
        summary: '-$140 rent · +2 Sanity · -10 Health · -0.06 GPA',
        outcomeText:
          'A curtain separates your desk from the kitchen. You adapt, mostly with noise-canceling headphones.',
        delta: { cash: -140, sanity: 2, health: -10, gpa: -0.06 },
      },
    ],
  },
  {
    number: 4,
    term: 'Sophomore Spring',
    title: 'Spring Break & Mid-College Slump',
    scene: 'roadtrip',
    description:
      'Midterm exhaustion is setting in. Spring Break arrives with three radically different ways to spend the week.',
    choices: [
      {
        id: 'sem4_gig',
        label: 'Work a minimum-wage gig over break',
        summary: '+$180 · -14 Sanity · -10 Health · -0.04 GPA',
        outcomeText:
          'Double shifts at the campus cafe refill your bank account while everyone else posts beach photos.',
        delta: { cash: 180, sanity: -14, health: -10, gpa: -0.04 },
      },
      {
        id: 'sem4_roadtrip',
        label: 'Go on a 900-mile road trip with friends',
        summary: '-$135 · +26 Sanity · -10 Health · -0.14 GPA',
        outcomeText:
          'Flat tires, roadside diners, and zero studying restore your soul right when burnout threatened.',
        delta: { cash: -135, sanity: 26, health: -10, gpa: -0.14 },
      },
      {
        id: 'sem4_sleep',
        label: 'Stay on campus and catch up on sleep',
        summary: '-$20 · +14 Sanity · +22 Health · +0.08 GPA',
        outcomeText:
          'An empty dorm, 11-hour naps, and catching up on readings leave you genuinely refreshed.',
        delta: { cash: -20, sanity: 14, health: 22, gpa: 0.08 },
      },
    ],
  },
  {
    number: 5,
    term: 'Junior Fall',
    title: 'The Internship Hunt',
    scene: 'office',
    description:
      'Career Fair lines stretch out the gymnasium doors. Everyone is polishing resumes and chasing real-world experience.',
    choices: [
      {
        id: 'sem5_unpaid',
        label: 'Accept unpaid prestige internship',
        summary: '-$80 commute · -16 Sanity · -8 Health · +0.18 GPA',
        outcomeText:
          'The brand name shines on your resume and earns independent study credit, though bus fare stings.',
        delta: { cash: -80, sanity: -16, health: -8, gpa: 0.18 },
      },
      {
        id: 'sem5_corp',
        label: 'Take a paid local corporate grind',
        summary: '+$260 · -16 Sanity · -10 Health · -0.08 GPA',
        outcomeText:
          'Spreadsheet marathons pay the bills handsomely, leaving little energy for upper-division reading.',
        delta: { cash: 260, sanity: -16, health: -10, gpa: -0.08 },
      },
      {
        id: 'sem5_passion',
        label: 'Build an ambitious passion project',
        summary: '-$35 · +16 Sanity · -6 Health · +0.14 GPA',
        outcomeText:
          'Your faculty advisor loves your prototype, and you remember why you picked your major.',
        delta: { cash: -35, sanity: 16, health: -6, gpa: 0.14 },
      },
    ],
  },
  {
    number: 6,
    term: 'Junior Spring',
    title: 'Study Abroad & Major Pivot',
    scene: 'abroad',
    description:
      'One last flexible semester before senior requirements lock in. Will you fly overseas, overload credits, or pace yourself?',
    choices: [
      {
        id: 'sem6_abroad',
        label: 'Go into debt for a semester abroad',
        summary: '-$250 · +28 Sanity · +10 Health · +0.06 GPA',
        outcomeText:
          'Morning espresso, cobblestone commutes, and pass/fail electives recharge your entire outlook.',
        delta: { cash: -250, sanity: 28, health: 10, gpa: 0.06 },
      },
      {
        id: 'sem6_overload',
        label: 'Take a brutal 18-credit overload',
        summary: '$0 · -24 Sanity · -18 Health · +0.32 GPA',
        outcomeText:
          'Six courses at once nearly breaks your calendar, yet knocking out prerequisites boosts your standing.',
        delta: { cash: 0, sanity: -24, health: -18, gpa: 0.32 },
      },
      {
        id: 'sem6_coast',
        label: 'Coast on light electives & intramurals',
        summary: '-$30 · +14 Sanity · +12 Health · -0.06 GPA',
        outcomeText:
          'You recover lost sleep and win an intramural frisbee mug while cruising through midterms.',
        delta: { cash: -30, sanity: 14, health: 12, gpa: -0.06 },
      },
    ],
  },
  {
    number: 7,
    term: 'Senior Fall',
    title: 'Thesis, Capstone & Job Apps',
    scene: 'library',
    description:
      'Graduation applications are due. Advisors expect a centerpiece capstone while recruiters schedule morning interviews.',
    choices: [
      {
        id: 'sem7_bold',
        label: 'Risk a bold, difficult capstone thesis',
        summary: '-$60 · -20 Sanity · -14 Health · +0.28 GPA',
        outcomeText:
          'Three rewrites and late-night lab runs pay off when the department committee applauds your defense.',
        delta: { cash: -60, sanity: -20, health: -14, gpa: 0.28 },
      },
      {
        id: 'sem7_safe',
        label: 'Play it safe & grind job interviews',
        summary: '+$120 · -12 Sanity · -8 Health · +0.02 GPA',
        outcomeText:
          'A standard capstone passes muster while interview travel stipends pad your checking account.',
        delta: { cash: 120, sanity: -12, health: -8, gpa: 0.02 },
      },
      {
        id: 'sem7_ta',
        label: 'Work as an undergraduate TA',
        summary: '+$165 · -10 Sanity · -14 Health · +0.14 GPA',
        outcomeText:
          'Grading freshman labs at midnight is exhausting, but teaching reinforces everything you know.',
        delta: { cash: 165, sanity: -10, health: -14, gpa: 0.14 },
      },
    ],
  },
  {
    number: 8,
    term: 'Senior Spring',
    title: 'Senioritis & Finals',
    scene: 'campus_walk',
    description:
      'The finish line is in sight. Cherry blossoms line the quad, caps and gowns are on order, and one final exam week stands between you and the stage.',
    choices: [
      {
        id: 'sem8_lockin',
        label: 'Lock in for the final academic push',
        summary: '-$40 · -18 Sanity · -14 Health · +0.24 GPA',
        outcomeText:
          'You resist every sunny afternoon picnic to ace your finals and finish with zero regrets.',
        delta: { cash: -40, sanity: -18, health: -14, gpa: 0.24 },
      },
      {
        id: 'sem8_cruise',
        label: 'Accept early job offer & succumb to senioritis',
        summary: '+$210 · +18 Sanity · +8 Health · -0.20 GPA',
        outcomeText:
          'Signing bonus in hand, you spend April on the quad lawn—just hoping your GPA holds above 2.0.',
        delta: { cash: 210, sanity: 18, health: 8, gpa: -0.2 },
      },
      {
        id: 'sem8_balance',
        label: 'Balanced sprint & commencement prep',
        summary: '-$30 · +8 Sanity · +4 Health · +0.10 GPA',
        outcomeText:
          'Steady study blocks paired with farewell dinners with your dormmates bring you home smoothly.',
        delta: { cash: -30, sanity: 8, health: 4, gpa: 0.1 },
      },
    ],
  },
];

export const TRAIL_EVENTS: TrailEvent[] = [
  {
    id: 'dorm_plague',
    title: 'DORM PLAGUE (NOROVIRUS)',
    description:
      'You have contracted Dorm Plague (Norovirus) from the 3rd-floor shared bathroom. Take Ibuprofen/Emergen-C soon or lose extra health each term!',
    isBad: true,
    sceneOverride: 'sick',
    delta: { health: -18, sanity: -10, contractPlague: true },
  },
  {
    id: 'laptop_crash',
    title: 'KERNEL PANIC AT 2:14 AM',
    description:
      'Your laptop crashed without saving your 10-page paper! You frantic-type a replacement before sunrise.',
    isBad: true,
    sceneOverride: 'library',
    delta: { sanity: -16, gpa: -0.14, health: -6 },
  },
  {
    id: 'free_pizza',
    title: 'FREE PIZZA IN THE STUDENT UNION',
    description:
      'An engineering club over-ordered 18 boxes of pepperoni pizza. You and {mate0} feast like royalty.',
    isBad: false,
    sceneOverride: 'campus_walk',
    delta: { health: 12, sanity: 10, ramen: 1 },
  },
  {
    id: 'ate_ramen',
    title: 'MISSING PROVISIONS',
    description:
      'Your roommate {mate1} ate your last Ramen stash during a midnight gaming marathon.',
    isBad: true,
    sceneOverride: 'dorm',
    delta: { ramen: -1, sanity: -8 },
  },
  {
    id: 'winter_coat',
    title: 'FOUND LAUNDRY CASH',
    description:
      'Doing laundry before finals, you discover crumpled bills inside your winter coat pocket.',
    isBad: false,
    delta: { cash: 35, sanity: 6 },
  },
  {
    id: 'pop_quiz',
    title: 'SURPRISE POP QUIZ',
    description:
      'Your professor drops an unannounced 15% quiz on Chapter 9. Textbooks soften the blow.',
    isBad: true,
    sceneOverride: 'library',
    delta: { gpa: -0.12, sanity: -8 },
  },
  {
    id: 'dean_scholarship',
    title: 'DEPARTMENT MICRO-GRANT',
    description:
      'Your advisor forwards a small departmental stipend—and {mate2} helps you celebrate.',
    isBad: false,
    delta: { cash: 75, sanity: 8 },
  },
  {
    id: 'campus_bike_ticket',
    title: 'CAMPUS PARKING & BIKE FINE',
    description:
      'Campus safety ticketed your bike outside the dining hall right before class.',
    isBad: true,
    sceneOverride: 'campus_walk',
    delta: { cash: -35, sanity: -6 },
  },
  {
    id: 'professor_curve',
    title: 'GENEROUS EXAM CURVE',
    description:
      'The class average was 54%, so the professor curves everyone up by a full letter grade!',
    isBad: false,
    sceneOverride: 'library',
    delta: { gpa: 0.16, sanity: 10 },
  },
  {
    id: 'fire_alarm',
    title: '3 AM DORM FIRE ALARM',
    description:
      'Someone burned popcorn in the microwave. Everyone stands on the icy quad in pajamas for 45 minutes.',
    isBad: true,
    sceneOverride: 'dorm',
    delta: { health: -8, sanity: -10 },
  },
];
