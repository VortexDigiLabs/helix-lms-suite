import type { Activity, Company, Course, Enrollment, Learner, LearningTrack, WorkspaceData } from "./types";
import { getSeededCourseCover } from "./cloudinary";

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

export function createSeedWorkspace(workspaceName = "Agency Master Workspace"): WorkspaceData {
  const workspaceId = DEMO_WORKSPACE_ID;

  const companies: Company[] = companyInfo.map(([name, industry, website], i) => {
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
  });

  const courses: Course[] = courseInfo.map((course, i) => ({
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
      type: "text",
      mediaAssetId: null,
      scormPackageId: null,
      externalUrl: "",
    })),
    createdAt: ago(i < 2 ? 8 + i * 7 : 40 + i * 5),
    updatedAt: ago(i),
  }));

  const tracks: LearningTrack[] = [
    {
      id: uid(),
      workspaceId,
      name: "New Hire Onboarding",
      description: "Core orientation and security training required for all new employees.",
      color: "mint",
      courseIds: [courses[0].id, courses[1].id],
      createdAt: ago(30),
    },
    {
      id: uid(),
      workspaceId,
      name: "Leadership Accelerator",
      description: "Management, empathy, and high-trust communication skills for team leads.",
      color: "lavender",
      courseIds: [courses[2].id, courses[3].id],
      createdAt: ago(20),
    },
    {
      id: uid(),
      workspaceId,
      name: "Workplace Excellence",
      description: "Everyday productivity and cross-team collaboration essentials.",
      color: "blue",
      courseIds: [courses[3].id, courses[4].id],
      createdAt: ago(12),
    },
  ];

  const learners: Learner[] = names.map((fullName, i) => {
    const [firstName, ...rest] = fullName.split(" ");
    const lastName = rest.join(" ");
    const compIdx = Math.floor(i / 4);
    const company = companies[compIdx];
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
      trackId: tracks[i % tracks.length].id,
      status: i > 21 ? "invited" : "active",
      color: palettes[i % palettes.length],
      createdAt: ago(i < 6 ? 1 + i * 2 : 35 + i),
    };
  });

  // Assign the first learner of each company (Team Lead) as manager of the other 3
  for (let c = 0; c < companies.length; c++) {
    const manager = learners[c * 4];
    for (let k = 1; k < 4; k++) {
      learners[c * 4 + k].managerId = manager.id;
    }
  }

  const enrollments: Enrollment[] = [];
  learners.forEach((learner, i) => {
    const track = tracks.find((t) => t.id === learner.trackId);
    const courseIds = track ? track.courseIds : [courses[0].id];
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
    { id: uid(), workspaceId, type: "enrollment", title: "Sophie joined a new course", description: "Workplace essentials", createdAt: ago(12 / 1440) },
    { id: uid(), workspaceId, type: "completion", title: "James completed a course", description: "Cybersecurity fundamentals", createdAt: ago(48 / 1440) },
    { id: uid(), workspaceId, type: "company", title: "A new company is on board", description: "Acme Studio · 4 learners", createdAt: ago(2 / 24) },
    { id: uid(), workspaceId, type: "course", title: "You published a new course", description: "Leading with empathy", createdAt: ago(4 / 24) },
    { id: uid(), workspaceId, type: "learner", title: "Emma joined the workspace", description: "Northstar Labs", createdAt: ago(1) },
  ];

  return {
    workspace: { id: workspaceId, name: workspaceName },
    user: { id: "local-admin", name: "Alex Morgan", email: "admin@agency-lms.local" },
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
