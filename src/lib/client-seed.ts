import type { Activity, Company, Course, Enrollment, Learner, LearningTrack, WorkspaceData } from "./types";
import { getSeededCourseCover } from "./cloudinary";
import {
  AURELIA_BRAND,
  AURELIA_LESSON_1_VIDEO,
  AURELIA_LESSON_2_MIA,
  AURELIA_LESSON_3_SOP,
  AURELIA_LESSON_4_QUIZ,
  AURELIA_STAFF_SEATS,
} from "./aurelia-demo-data";

export const DEMO_WORKSPACE_ID = "a1f00000-0000-4000-8000-000000000001";

const day = 86400000;
const ago = (days: number) => new Date(Date.now() - days * day).toISOString();
const palettes = ["mint", "lavender", "peach", "blue", "yellow"];

const brandSchemes: [string, string][] = [
  ["#F79B2F", "#0B2138"],
  ["#2BE0CE", "#071A2E"],
  ["#FFCE55", "#102A42"],
  ["#A78BFA", "#161230"],
  ["#0FA8D6", "#0B2138"],
  ["#EE6C1B", "#102A42"],
];

const companyInfo: [string, string, string][] = [
  ["Acme Studio", "Design & creative", "acmestudio.design"],
  ["Northstar Labs", "Technology", "northstarlabs.io"],
  ["Bloom Health", "Healthcare", "bloomhealth.co"],
  ["Layers", "Design & creative", "layers.design"],
  ["Orbit Financial", "Finance", "orbitfinancial.co"],
  ["Greenhouse", "Sustainability", "greenhouse.eco"],
];

const departments = ["Engineering", "Product", "Operations", "People & HR"];
const jobTitles = ["Team Lead", "Product Designer", "Operations Specialist", "Account Manager"];

const names = [
  "Sophie Chen", "James Wilson", "Olivia Martinez", "Noah Thompson",
  "Emma Davis", "Liam Patel", "Ava Robinson", "Ethan Kim",
  "Isabella Brown", "Lucas Garcia", "Mia Anderson", "Oliver Wright",
  "Amelia Taylor", "Elijah Jackson", "Harper Lee", "Benjamin Harris",
  "Evelyn Clark", "Henry Lewis", "Aria Walker", "Alexander Hall",
  "Chloe Young", "Daniel Allen", "Grace King", "Sebastian Scott",
];

const courseInfo = [
  {
    title: "Workplace essentials",
    category: "Onboarding",
    color: "peach",
    duration: 45,
    description: "A warm welcome to your next chapter. Get to know our ways of working, build meaningful connections, and find the confidence to do your best work.",
    lessons: ["Welcome to the team", "Our values in action", "Your everyday toolkit", "Working better together"],
  },
  {
    title: "Cybersecurity fundamentals",
    category: "Security",
    color: "lavender",
    duration: 60,
    description: "Small habits make a big difference. Learn to spot common threats, protect sensitive information, and keep your digital workplace secure.",
    lessons: ["A security-first mindset", "Spotting phishing attempts", "Passwords that protect", "Reporting an incident"],
  },
  {
    title: "Leading with empathy",
    category: "Leadership",
    color: "mint",
    duration: 50,
    description: "Great leadership starts with understanding. Develop practical skills for listening, building trust, and helping everyone on your team thrive.",
    lessons: ["What empathetic leadership looks like", "Listening to understand", "Giving thoughtful feedback", "Building psychological safety"],
  },
  {
    title: "Effective communication",
    category: "Communication",
    color: "blue",
    duration: 40,
    description: "Bring clarity to every conversation. Explore simple ways to communicate thoughtfully across teams, time zones, and different perspectives.",
    lessons: ["Communicating with intention", "Writing with clarity", "Better meetings", "Navigating difficult conversations"],
  },
  {
    title: "Digital productivity",
    category: "Productivity",
    color: "yellow",
    duration: 35,
    description: "Make space for the work that matters. Build a sustainable system for your tasks, tools, and attention without adding more to your plate.",
    lessons: ["Finding your focus", "Organizing your digital workspace", "A better way to plan"],
  },
  {
    title: "Diversity & inclusion",
    category: "Culture",
    color: "peach",
    duration: 55,
    description: "Help create a workplace where everyone belongs. Explore inclusive behaviors, unconscious bias, and the everyday choices that shape your culture.",
    lessons: ["The power of belonging", "Understanding unconscious bias", "Inclusive everyday language"],
  },
];

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function lessonContent(title: string, category: string) {
  const specific: Record<string, string> = {
    "Welcome to the team":
      "Welcome! We're glad you're here. Every person brings a different perspective, and yours is an important part of our story.\n\nYour first week checklist\n• Set up your work accounts and enable multi-factor authentication.\n• Read the team handbook and bookmark the help directory.\n• Schedule a short introduction with a teammate.\n• Agree on your first-week priorities with your manager.",
    "Spotting phishing attempts":
      "Phishing is when someone impersonates a trusted person or service to persuade you to share information, open an attachment, or send money.\n\nLook for these signals\n• Unexpected urgency or pressure to act immediately.\n• A sender address that does not match the organization.\n• Requests for passwords, payment details, or verification codes.\n• Links whose destinations differ from their visible text.",
    "Listening to understand":
      "Empathetic listening means giving someone your full attention without rushing to offer a solution.\n\nTry this in your next conversation\n1. Put away distractions and give the speaker time to finish.\n2. Ask an open question, such as 'What has been most challenging?'\n3. Reflect what you heard before offering suggestions.",
  };
  return (
    specific[title] ||
    `${title} is an important part of ${category.toLowerCase()}. This lesson turns the idea into small, practical actions you can use in your working day.\n\nPut it into practice\n• Start with one specific situation from your current role.\n• Identify what is working and what could be clearer.\n• Try one small change this week, then reflect on the result.`
  );
}

export function createSeedWorkspace(workspaceName = "Helix LMS Master Workspace"): WorkspaceData {
  const workspaceId = DEMO_WORKSPACE_ID;

  const aureliaCompany: Company = {
    id: AURELIA_BRAND.companyId,
    workspaceId,
    name: AURELIA_BRAND.companyName,
    industry: AURELIA_BRAND.industry,
    website: AURELIA_BRAND.website,
    contactName: "Lerato Mokoena (Pilot Seat Tracker: 10/10 seats · 60-day pilot active)",
    email: AURELIA_BRAND.email,
    color: "mint",
    status: "active",
    brandPrimary: AURELIA_BRAND.colors.eucalyptus,
    brandAccent: AURELIA_BRAND.colors.sand,
    logoAssetId: null,
    createdAt: ago(2),
  };

  const companies: Company[] = [
    aureliaCompany,
    ...companyInfo.map(([name, industry, website], i) => {
      const [brandPrimary, brandAccent] = brandSchemes[i % brandSchemes.length];
      return {
        id: uid(),
        workspaceId,
        name,
        industry,
        website: `https://${website}`,
        contactName: names[i * 4],
        email: `hello@${website}`,
        color: palettes[i % palettes.length],
        status: "active",
        brandPrimary,
        brandAccent,
        logoAssetId: null,
        createdAt: ago(i < 2 ? 5 + i * 4 : 40 + i * 3),
      };
    }),
  ];

  const aureliaCourse: Course = {
    id: AURELIA_BRAND.courseId,
    workspaceId,
    title: "The Aurelia Hospitality Training Makeover",
    description:
      "I Love Fourways 60-Day Training Pilot: custom 30s morning shift intro video, Mia brand avatar host, 5-Minute VIP Check-In interactive SOP with 3D showcase, and gamified Ready for Shift quiz.",
    category: "Onboarding",
    status: "published",
    duration: 15,
    color: "mint",
    coverImageUrl: "/aurelia/images/hero.jpg",
    coverAssetId: null,
    lessons: [
      {
        id: AURELIA_LESSON_1_VIDEO.id,
        title: AURELIA_LESSON_1_VIDEO.title,
        duration: 1,
        content: AURELIA_LESSON_1_VIDEO.summary,
        type: "video",
        mediaAssetId: null,
        scormPackageId: null,
        externalUrl: "",
      },
      {
        id: AURELIA_LESSON_2_MIA.id,
        title: AURELIA_LESSON_2_MIA.title,
        duration: 2,
        content: AURELIA_LESSON_2_MIA.transcript.join("\n\n"),
        type: "presentation",
        mediaAssetId: null,
        scormPackageId: null,
        externalUrl: "",
      },
      {
        id: AURELIA_LESSON_3_SOP.id,
        title: AURELIA_LESSON_3_SOP.title,
        duration: 7,
        content: AURELIA_LESSON_3_SOP.subtitle,
        type: "scorm",
        mediaAssetId: null,
        scormPackageId: null,
        externalUrl: "",
      },
      {
        id: AURELIA_LESSON_4_QUIZ.id,
        title: AURELIA_LESSON_4_QUIZ.title,
        duration: 5,
        content: "Complete 3 scenario-based VIP Check-In questions to earn up to 300 XP and your Aurelia Ready for Shift seal.",
        type: "text",
        mediaAssetId: null,
        scormPackageId: null,
        externalUrl: "",
      },
    ],
    createdAt: ago(2),
    updatedAt: ago(0),
  };

  const courses: Course[] = [
    aureliaCourse,
    ...courseInfo.map((course, i) => ({
      id: uid(),
      workspaceId,
      title: course.title,
      description: course.description,
      category: course.category,
      status: i < 5 ? "published" : "draft",
      duration: course.duration,
      color: course.color,
      coverImageUrl: getSeededCourseCover(course.title),
      coverAssetId: null,
      lessons: course.lessons.map((title) => ({
        id: uid(),
        title,
        duration: Math.round(course.duration / course.lessons.length),
        content: lessonContent(title, course.category),
        type: "text" as const,
        mediaAssetId: null,
        scormPackageId: null,
        externalUrl: "",
      })),
      createdAt: ago(i < 2 ? 8 + i * 7 : 40 + i * 5),
      updatedAt: ago(i),
    })),
  ];

  const tracks: LearningTrack[] = [
    {
      id: AURELIA_BRAND.trackId,
      workspaceId,
      name: "The Aurelia 60-Day Training Pilot",
      description: "10 preloaded staff seats for The Aurelia Boutique Hotel in Fourways, Johannesburg.",
      color: "mint",
      courseIds: [aureliaCourse.id],
      createdAt: ago(2),
    },
    {
      id: uid(),
      workspaceId,
      name: "New Hire Onboarding",
      description: "Core orientation and security training required for all new employees.",
      color: "mint",
      courseIds: [courses[1].id, courses[2].id],
      createdAt: ago(30),
    },
    {
      id: uid(),
      workspaceId,
      name: "Leadership Accelerator",
      description: "Management, empathy, and high-trust communication skills for team leads.",
      color: "lavender",
      courseIds: [courses[3].id, courses[4].id],
      createdAt: ago(20),
    },
    {
      id: uid(),
      workspaceId,
      name: "Workplace Excellence",
      description: "Everyday productivity and cross-team collaboration essentials.",
      color: "blue",
      courseIds: [courses[4].id, courses[5].id],
      createdAt: ago(12),
    },
  ];

  const aureliaLearners: Learner[] = AURELIA_STAFF_SEATS.map((seat, idx) => ({
    id: seat.id,
    workspaceId,
    companyId: AURELIA_BRAND.companyId,
    name: `${seat.firstName} ${seat.lastName}`,
    firstName: seat.firstName,
    lastName: seat.lastName,
    email: seat.email,
    employeeNumber: seat.employeeNumber,
    department: seat.department,
    jobTitle: seat.jobTitle,
    managerId: idx === 0 ? null : AURELIA_STAFF_SEATS[0].id,
    trackId: AURELIA_BRAND.trackId,
    status: "active",
    color: seat.color,
    createdAt: ago(2),
  }));

  const otherLearners: Learner[] = names.map((fullName, i) => {
    const [firstName, ...rest] = fullName.split(" ");
    const lastName = rest.join(" ");
    const compIdx = Math.floor(i / 4);
    const company = companies[compIdx + 1];
    const domain = companyInfo[compIdx][2];
    return {
      id: uid(),
      workspaceId,
      companyId: company.id,
      name: fullName,
      firstName,
      lastName,
      email: `${fullName.toLowerCase().replace(/\s+/g, ".")}@${domain}`,
      employeeNumber: `EMP-${String(1001 + i)}`,
      department: departments[i % departments.length],
      jobTitle: jobTitles[i % jobTitles.length],
      managerId: null,
      trackId: tracks[1 + (i % 3)].id,
      status: i > 21 ? "invited" : "active",
      color: palettes[i % palettes.length],
      createdAt: ago(i < 6 ? 1 + i * 2 : 35 + i),
    };
  });

  for (let c = 0; c < companyInfo.length; c++) {
    const manager = otherLearners[c * 4];
    for (let k = 1; k < 4; k++) {
      otherLearners[c * 4 + k].managerId = manager.id;
    }
  }

  const learners: Learner[] = [...aureliaLearners, ...otherLearners];

  const enrollments: Enrollment[] = [];
  AURELIA_STAFF_SEATS.forEach((seat, idx) => {
    const doneLessons = aureliaCourse.lessons.slice(0, seat.initialCompletedLessons);
    const progress = Math.round((doneLessons.length / aureliaCourse.lessons.length) * 100);
    enrollments.push({
      id: `aurelia-enr-${idx + 1}`,
      workspaceId,
      learnerId: seat.id,
      courseId: aureliaCourse.id,
      progress,
      completedLessonIds: doneLessons.map((l) => l.id),
      enrolledAt: ago(2),
      completedAt: progress === 100 ? ago(0.5) : null,
    });
  });

  otherLearners.forEach((learner, i) => {
    const track = tracks.find((t) => t.id === learner.trackId);
    const courseIds = track ? track.courseIds : [courses[1].id];
    courseIds.forEach((courseId, j) => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return;
      const idx = enrollments.length;
      const complete = idx % 3 === 0 || (i === 0 && j === 0);
      const done = complete
        ? course.lessons
        : idx % 3 === 1
          ? course.lessons.slice(0, Math.max(1, Math.floor(course.lessons.length / 2)))
          : [];
      const progress = course.lessons.length ? Math.round((done.length / course.lessons.length) * 100) : 0;
      enrollments.push({
        id: uid(),
        workspaceId,
        learnerId: learner.id,
        courseId: course.id,
        progress,
        completedLessonIds: done.map((l) => l.id),
        enrolledAt: ago(28 - (idx % 25)),
        completedAt: progress === 100 ? ago(Math.max(0.2, 24 - (idx % 22))) : null,
      });
    });
  });

  const activities: Activity[] = [
    { id: uid(), workspaceId, type: "company", title: "The Aurelia Boutique Hotel pilot activated", description: "10 staff seats allocated · 60-day pilot active", createdAt: ago(15 / 1440) },
    { id: uid(), workspaceId, type: "completion", title: "Sipho Ndlovu earned Ready for Shift seal", description: "The Aurelia Hospitality Training Makeover · 300 XP", createdAt: ago(45 / 1440) },
    { id: uid(), workspaceId, type: "completion", title: "Johan Venter completed all 4 shift lessons", description: "Food & Beverage · The Aurelia Boutique Hotel", createdAt: ago(2 / 24) },
    { id: uid(), workspaceId, type: "course", title: "Published 5-Minute VIP Check-In SOP", description: "Includes 3D Welcome Showcase & Quiz", createdAt: ago(4 / 24) },
    { id: uid(), workspaceId, type: "learner", title: "10 Aurelia Fourways staff seats preloaded", description: "Front Desk, Housekeeping & Food & Beverage", createdAt: ago(1) },
  ];

  return {
    workspace: { id: workspaceId, name: workspaceName },
    user: { id: "local-admin", name: "Yolanda (Training Lead)", email: "ldcontentsolutions@gmail.com" },
    companies,
    learners,
    courses,
    tracks,
    enrollments,
    activities,
    backups: [],
    mediaAssets: [],
    scormPackages: [],
    scormAttempts: [],
  };
}

export function createEmptyWorkspace(workspaceName: string, userName: string, userEmail: string): WorkspaceData {
  const workspaceId = uid();
  return {
    workspace: { id: workspaceId, name: workspaceName },
    user: { id: uid(), name: userName, email: userEmail },
    companies: [],
    learners: [],
    courses: [],
    tracks: [],
    enrollments: [],
    activities: [],
    backups: [],
    mediaAssets: [],
    scormPackages: [],
    scormAttempts: [],
  };
}
