export const AURELIA_BRAND = {
  companyId: "aurelia-fourways-tenant-001",
  courseId: "aurelia-fourways-course-001",
  trackId: "aurelia-fourways-track-001",
  companyName: "The Aurelia Boutique Hotel",
  location: "Fourways, Johannesburg",
  industry: "Hospitality",
  website: "https://theaurelia.co.za",
  email: "training@theaurelia.co.za",
  publicCredit: "Powered by Helix LMS Suite | Interactive Training by LD Content Solutions",
  pilotDays: 60,
  allocatedSeats: 10,
  colors: {
    terracotta: "#A53327",
    amber: "#FA9749",
    sand: "#E6CCAE",
    sage: "#B2C3A1",
    eucalyptus: "#719B87",
    plum: "#966D7E",
    canvas: "#FAF6F0",
    charcoal: "#231F20",
  },
  logoIconPath: "/aurelia-key-icon.svg",
  logoFullPath: "/aurelia-logo-full.svg",
} as const;

export interface AureliaStaffSeat {
  id: string;
  firstName: string;
  lastName: string;
  shortName: string;
  email: string;
  employeeNumber: string;
  department: "Front Desk" | "Housekeeping" | "Food & Beverage";
  jobTitle: string;
  color: "mint" | "peach" | "lavender" | "blue" | "yellow";
  initialCompletedLessons: number;
}

export const AURELIA_STAFF_SEATS: AureliaStaffSeat[] = [
  {
    id: "aurelia-seat-01",
    firstName: "Lerato",
    lastName: "Mokoena",
    shortName: "Lerato M.",
    email: "lerato.m@theaurelia.co.za",
    employeeNumber: "AUR-001",
    department: "Front Desk",
    jobTitle: "Front Office Supervisor",
    color: "mint",
    initialCompletedLessons: 0,
  },
  {
    id: "aurelia-seat-02",
    firstName: "Sipho",
    lastName: "Ndlovu",
    shortName: "Sipho N.",
    email: "sipho.n@theaurelia.co.za",
    employeeNumber: "AUR-002",
    department: "Front Desk",
    jobTitle: "Guest Relations Host",
    color: "peach",
    initialCompletedLessons: 4,
  },
  {
    id: "aurelia-seat-03",
    firstName: "Thandi",
    lastName: "Khumalo",
    shortName: "Thandi K.",
    email: "thandi.k@theaurelia.co.za",
    employeeNumber: "AUR-003",
    department: "Housekeeping",
    jobTitle: "Executive Housekeeper",
    color: "lavender",
    initialCompletedLessons: 3,
  },
  {
    id: "aurelia-seat-04",
    firstName: "Johan",
    lastName: "Venter",
    shortName: "Johan V.",
    email: "johan.v@theaurelia.co.za",
    employeeNumber: "AUR-004",
    department: "Food & Beverage",
    jobTitle: "Courtyard Restaurant Manager",
    color: "blue",
    initialCompletedLessons: 4,
  },
  {
    id: "aurelia-seat-05",
    firstName: "Aisha",
    lastName: "Patel",
    shortName: "Aisha P.",
    email: "aisha.p@theaurelia.co.za",
    employeeNumber: "AUR-005",
    department: "Front Desk",
    jobTitle: "Night Duty Concierge",
    color: "yellow",
    initialCompletedLessons: 2,
  },
  {
    id: "aurelia-seat-06",
    firstName: "David",
    lastName: "Tshabalala",
    shortName: "David T.",
    email: "david.t@theaurelia.co.za",
    employeeNumber: "AUR-006",
    department: "Housekeeping",
    jobTitle: "Senior Room Attendant",
    color: "mint",
    initialCompletedLessons: 4,
  },
  {
    id: "aurelia-seat-07",
    firstName: "Nomsa",
    lastName: "Dlamini",
    shortName: "Nomsa D.",
    email: "nomsa.d@theaurelia.co.za",
    employeeNumber: "AUR-007",
    department: "Food & Beverage",
    jobTitle: "Head Barista & Sommelier",
    color: "peach",
    initialCompletedLessons: 3,
  },
  {
    id: "aurelia-seat-08",
    firstName: "Riaan",
    lastName: "Botha",
    shortName: "Riaan B.",
    email: "riaan.b@theaurelia.co.za",
    employeeNumber: "AUR-008",
    department: "Front Desk",
    jobTitle: "Reservations Coordinator",
    color: "blue",
    initialCompletedLessons: 1,
  },
  {
    id: "aurelia-seat-09",
    firstName: "Zanele",
    lastName: "Mthembu",
    shortName: "Zanele M.",
    email: "zanele.m@theaurelia.co.za",
    employeeNumber: "AUR-009",
    department: "Housekeeping",
    jobTitle: "Linen & Turndown Lead",
    color: "lavender",
    initialCompletedLessons: 2,
  },
  {
    id: "aurelia-seat-10",
    firstName: "Kagiso",
    lastName: "Molefe",
    shortName: "Kagiso M.",
    email: "kagiso.m@theaurelia.co.za",
    employeeNumber: "AUR-010",
    department: "Food & Beverage",
    jobTitle: "Courtyard Breakfast Host",
    color: "yellow",
    initialCompletedLessons: 4,
  },
];

export const AURELIA_LESSON_IDS = {
  introVideo: "aurelia-lesson-1-intro-video",
  brandAvatar: "aurelia-lesson-2-mia-avatar",
  interactiveSop: "aurelia-lesson-3-vip-sop",
  gamifiedQuiz: "aurelia-lesson-4-shift-quiz",
} as const;

export const AURELIA_LESSON_1_VIDEO = {
  id: AURELIA_LESSON_IDS.introVideo,
  title: "Welcome to the Morning Shift (0:30)",
  durationSeconds: 30,
  mediaUrl: "/aurelia/media/morning-shift-intro.mp4",
  posterUrl: "/aurelia/images/hero.jpg",
  summary:
    "Discover why the first 90 seconds of every guest arrival at The Aurelia in Fourways drive 5-star reviews and repeat bookings.",
  captions: [
    { start: 0, end: 7, text: "Welcome to the morning shift at The Aurelia Boutique Hotel in Fourways." },
    { start: 7, end: 15, text: "Every repeat booking starts in the first 90 seconds after a guest steps through the courtyard door." },
    { start: 15, end: 23, text: "Eye contact, a calm greeting, and a warm welcome drink tell our guests they can finally exhale." },
    { start: 23, end: 30, text: "Let us turn everyday check-ins into effortless, memorable South African hospitality." },
  ],
};

export const AURELIA_LESSON_2_MIA = {
  id: AURELIA_LESSON_IDS.brandAvatar,
  title: "Meet Mia: Your Aurelia Training Host",
  hostName: "Mia",
  hostRole: "Your Aurelia Hospitality Training Host",
  durationSeconds: 28,
  audioUrl: "/aurelia/media/mia-intro.mp3",
  transcript: [
    "Sawubona and welcome to The Aurelia Staff Training portal! I am Mia, your dedicated training host.",
    "Instead of handing you a 40-page printed policy binder that sits under the reception desk, we turned our core service habits into quick, interactive shifts you can complete on your phone in under 10 minutes.",
    "Great hospitality is never robotic. When you understand the why behind each arrival moment, you can focus on genuine warmth, calm confidence, and looking after every guest who walks in from Fourways or abroad.",
    "Tap through your 5-Minute VIP Check-In SOP next, explore the 3D welcome showcase, and unlock your Ready for Shift badge!",
  ],
};

export interface SopStep {
  id: string;
  number: string;
  title: string;
  window: string;
  cue: string;
  detail: string;
  tip: string;
}

export const AURELIA_LESSON_3_SOP = {
  id: AURELIA_LESSON_IDS.interactiveSop,
  title: "The 5-Minute VIP Check-In & Complaint Recovery",
  subtitle: "Four practical arrival checkpoints designed for calm, seamless hospitality.",
  steps: [
    {
      id: "step-1",
      number: "01",
      title: "Warm Arrival",
      window: "0-1 min",
      cue: "Stand, smile, and greet within 5 seconds of courtyard entry.",
      detail:
        "Acknowledge the guest by name if arriving via transfer, take luggage immediately, and offer a chilled rooibos iced tea or espresso while they settle.",
      tip: "Never greet a guest while looking down at the terminal screen.",
    },
    {
      id: "step-2",
      number: "02",
      title: "Seamless Verification",
      window: "1-3 min",
      cue: "Confirm stay preferences silently from the pre-arrival folio.",
      detail:
        "Verify ID and pre-authorisation discreetly at the lounge table. Confirm pillow preference, breakfast window (07:00 to 10:30), and any dietary notes without making the guest repeat themselves.",
      tip: "Highlight one personal detail already arranged for their stay.",
    },
    {
      id: "step-3",
      number: "03",
      title: "Room & Story Handover",
      window: "3-4 min",
      cue: "Present the brass Aurelia key-A tag and walk the guest to their suite.",
      detail:
        "Share two helpful house touches along the walk: the courtyard dining hours, fibre Wi-Fi auto-connect, and evening turndown timing. Open the suite door first and point out the balcony or garden terrace.",
      tip: "Keep the handover crisp and unhurried so they can unwind.",
    },
    {
      id: "step-4",
      number: "04",
      title: "Instant Recovery Rule",
      window: "4-5 min",
      cue: "Own, solve, and surprise within 10 minutes if anything falls short.",
      detail:
        "Every team member is empowered up to R500 for immediate service recovery (complimentary courtyard cocktail, pressed garment, or fruit platter) without waiting for manager sign-off. Log the note in the shift handover.",
      tip: "Listen fully, apologise sincerely without excuses, and follow up 20 minutes later.",
    },
  ] as SopStep[],
};

export interface QuizQuestion {
  id: string;
  scenario: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  correctFeedback: string;
  incorrectFeedback: string;
}

export const AURELIA_LESSON_4_QUIZ = {
  id: AURELIA_LESSON_IDS.gamifiedQuiz,
  title: "Gamified Knowledge-Check Quiz",
  xpPerCorrect: 100,
  questions: [
    {
      id: "q1",
      scenario:
        "A VIP guest steps into the Fourways courtyard after a long flight while you are mid-way through updating a booking folio on your screen. What is the right Step 1 action?",
      options: [
        { id: "a", label: "Finish typing the note first so the system stays accurate, then wave them over." },
        { id: "b", label: "Stand immediately, make warm eye contact within 5 seconds, welcome them, and offer a chilled rooibos tea." },
        { id: "c", label: "Ask them to fill out the paper registration card at the counter while you call housekeeping." },
      ],
      correctOptionId: "b",
      correctFeedback:
        "Spot on! Standing and greeting within 5 seconds sets a calm, boutique tone and drives repeat bookings from the very first moment.",
      incorrectFeedback:
        "Not quite. Under Step 1 (Warm Arrival), the guest always comes before the screen. Stand, make eye contact within 5 seconds, and offer a welcome drink.",
    },
    {
      id: "q2",
      scenario:
        "During Step 2 (Seamless Verification), the guest mentions they already emailed their oat-milk and feather-free pillow requests yesterday. How should you handle verification?",
      options: [
        { id: "a", label: "Confirm both preferences are already noted on their pre-arrival folio and reassure them the suite is prepared." },
        { id: "b", label: "Ask them to repeat all dietary and bedding preferences so you can re-enter them from scratch." },
        { id: "c", label: "Tell them to remind the breakfast waiter in the morning." },
      ],
      correctOptionId: "a",
      correctFeedback:
        "Excellent work! Pre-arrival verification removes friction and shows guests that The Aurelia team communicates seamlessly behind the scenes.",
      incorrectFeedback:
        "Close, but guests should never have to repeat pre-shared preferences. Confirm their pre-arrival notes discreetly and highlight that the suite is ready.",
    },
    {
      id: "q3",
      scenario:
        "Five minutes after check-in, a guest calls reception to say the suite air-conditioning is not cooling quickly enough. Under Step 4 (Instant Recovery Rule), what should you do?",
      options: [
        { id: "a", label: "Wait for the duty manager's approval tomorrow morning before offering any gesture." },
        { id: "b", label: "Apologise sincerely, dispatch maintenance or offer a room refresh immediately, use your R500 recovery empowerment for a chilled welcome gesture, and follow up in 20 minutes." },
        { id: "c", label: "Explain that Fourways afternoons are hot and suggest opening the curtains." },
      ],
      correctOptionId: "b",
      correctFeedback:
        "Brilliant hospitality! Owning the fix immediately without excuses and following up turns a minor hiccup into lasting guest loyalty.",
      incorrectFeedback:
        "Remember Step 4 (Instant Recovery Rule): every staff member is empowered up to R500 to solve and delight immediately, then follow up 20 minutes later.",
    },
  ] as QuizQuestion[],
};
