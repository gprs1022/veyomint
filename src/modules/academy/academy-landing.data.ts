export type AcademyFaqItem = { question: string; answer: string };

export const ACADEMY_HOW_IT_WORKS = [
  {
    title: "Choose a course",
    body: "Review outcomes, level, format and schedule on each course page before you enrol.",
    href: "#courses",
  },
  {
    title: "Learn and practise",
    body: "Join live classes on the published batch schedule and revisit recordings where included.",
    href: "/academy/courses/2d-character-animation-fundamentals",
  },
  {
    title: "Build a project",
    body: "Work through exercises and deliverables, then use your Student Dashboard for classes and communities.",
    href: "/academy/dashboard",
  },
] as const;

export const ACADEMY_LANDING_FAQ: AcademyFaqItem[] = [
  {
    question: "Can beginners join?",
    answer:
      "Published Animation courses are listed as beginner to intermediate. Read the course outline and prerequisites on each page to pick the right starting point.",
  },
  {
    question: "Are classes live or recorded?",
    answer:
      "Both Animation courses include live classes on the published IST schedule plus recorded replays. Schedules differ between the 2D and Blender tracks.",
  },
  {
    question: "What software do I need?",
    answer:
      "Each course page lists required tools. The 2D track centres on Adobe Animate and After Effects; the Blender track uses Blender.",
  },
  {
    question: "Where do I access my course after payment?",
    answer:
      "Open My Courses in your account menu to reach the Student Dashboard — live class links, communities, and materials unlock after successful enrolment.",
  },
];