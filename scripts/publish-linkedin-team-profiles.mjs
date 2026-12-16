/** Publish LinkedIn-sourced team drafts (public index data for the provided profile URLs). */
import { PrismaClient, PublishStatus } from "@prisma/client";

const prisma = new PrismaClient();

const PROFILES = [
  {
    slug: "satyam-garg",
    name: "Satyam Garg",
    role: "Software Development Engineer II",
    department: "Engineering",
    specialization: "Full Stack · React/Next.js · AI/LLM (RAG, LangChain)",
    location: "Indore, Madhya Pradesh, India",
    bio:
      "Satyam engineers full-stack web products for Veyomint with React, Next.js, Node.js, and PostgreSQL-minded architectures. He has shipped MERN applications, payment integrations (Stripe and Razorpay), AWS deployments (S3, EC2), and applied AI features including LangChain and RAG workflows. B.Tech in Computer Science from AKS University, Satna (8.67 CGPA).",
    capabilities: [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "MongoDB",
      "AWS (S3, EC2)",
      "LangChain",
      "RAG",
      "WebSockets",
      "Stripe",
      "Razorpay",
    ],
    socialLinks: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/satyamgarg13/" },
      { label: "GitHub", url: "https://github.com/SatyamGarg108" },
    ],
    experience: [
      {
        company: "Golden Eagle IT Technologies",
        role: "MERN Stack Developer / SDE-2",
        location: "Indore, Madhya Pradesh, India",
        period: "Apr 2022 – Present",
        highlights: [
          "Full-stack delivery with React, Next.js, Node.js, and MongoDB.",
          "Applied ML and LLM integrations including LangChain and RAG pipelines.",
        ],
      },
    ],
    achievements: [],
    sortOrder: 3,
  },
  {
    slug: "veerbahadur-sen",
    name: "Veerbahadur Sen",
    role: "Frontend Developer",
    department: "Engineering",
    specialization: "React.js · Next.js · TypeScript · AI-powered interfaces",
    location: "Gurugram, Haryana, India",
    bio:
      "Veerbahadur builds fast, scalable web interfaces for Veyomint using React, Next.js, and TypeScript. His production experience spans B2B SaaS at Lawyered, agency delivery at Webkype and Technopedia Software, and subscription platforms with Razorpay and Stripe. B.Tech (CSE) from AKS University, Satna.",
    capabilities: [
      "React.js",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Razorpay",
      "Stripe",
      "Prisma",
      "MongoDB",
      "n8n",
      "System design",
    ],
    socialLinks: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/veerbahadur-sen-a70965221/" },
      { label: "Portfolio", url: "https://veersen.vercel.app/" },
      { label: "GitHub", url: "https://github.com/SenVeer2001" },
    ],
    experience: [
      {
        company: "Lawyered",
        role: "Frontend Developer",
        location: "Gurugram, India",
        period: "May 2025 – Present",
        highlights: ["B2B legal-tech web products with React and TypeScript."],
      },
      {
        company: "Webkype",
        role: "Frontend Developer",
        location: "Noida, India",
        period: "Jan 2025 – Apr 2025",
        highlights: ["Client-facing React/Next.js delivery."],
      },
      {
        company: "Technopedia Software Pvt. Ltd.",
        role: "Full Stack Developer",
        location: "Noida, India",
        period: "Oct 2024 – Dec 2025",
        highlights: [
          "Next.js + TypeScript platforms with Razorpay/Stripe subscriptions (befmodels).",
        ],
      },
    ],
    achievements: [
      {
        title: "SprintHacks Winner 2K23",
        subtitle: "GDG on Campus KIET",
        metric: "18-hour coding challenge",
      },
    ],
    sortOrder: 4,
  },
  {
    slug: "vikas-dwivedi",
    name: "Vikas Dwivedi",
    role: "Software Engineer",
    department: "Engineering",
    specialization: "Full-stack engineering · AI training workflows",
    location: "Satna, Madhya Pradesh, India",
    bio:
      "Vikas develops reliable application layers for Veyomint products, combining software engineering with structured AI training workflows. At Golden Eagle IT Technologies he progressed from intern to software engineer, delivering full-stack features and production-ready modules. Experienced in full-stack food-ordering and payment flows.",
    capabilities: [
      "JavaScript",
      "React",
      "Node.js",
      "Full-stack development",
      "AI training pipelines",
      "REST APIs",
    ],
    socialLinks: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/vikas-dwivedi-668328227/" },
    ],
    experience: [
      {
        company: "Golden Eagle IT Technologies",
        role: "Software Engineer",
        location: "Indore, Madhya Pradesh, India",
        period: "Jun 2024 – Present",
        highlights: ["Software engineer and AI trainer on client delivery teams."],
      },
      {
        company: "Golden Eagle IT Technologies",
        role: "Software Engineer Intern",
        location: "Indore, Madhya Pradesh, India",
        period: "Jan 2024 – Jul 2024",
        highlights: ["Internship on production web modules."],
      },
    ],
    achievements: [
      {
        title: "foodie — Full Stack Food Ordering App",
        subtitle: "Personal project",
        metric: "Cart, payments, Twilio, help center",
      },
    ],
    sortOrder: 5,
  },
  {
    slug: "nisha-chaurasiya",
    name: "Nisha Chaurasiya",
    role: "Assistant Engineer",
    department: "Engineering",
    specialization: "Python · Django · FastAPI · Vue.js · DevOps tooling",
    location: "Satna, Madhya Pradesh, India",
    bio:
      "Nisha builds backend services and integrated web applications for Veyomint using Python, Django, FastAPI, and Vue.js. At OS3 Infotech she designs scalable full-stack modules with strong frontend–backend integration and DevOps-oriented tooling. B.Tech in Computer Science from AKS University, Satna.",
    capabilities: [
      "Python",
      "Django",
      "FastAPI",
      "Vue.js",
      "DevOps tooling",
      "Machine learning",
      "Streamlit",
    ],
    socialLinks: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/nisha-chaurasiya-6a3097234/" },
    ],
    experience: [
      {
        company: "OS3 Infotech Pvt. Ltd.",
        role: "Assistant Engineer",
        location: "Mumbai, Maharashtra, India",
        period: "Jan 2023 – Present",
        highlights: [
          "Django backends and Vue.js frontends for production web applications.",
          "DevOps tooling alongside application delivery.",
        ],
      },
    ],
    achievements: [
      {
        title: "Multiple Disease Prediction (ML)",
        subtitle: "Python capstone",
        metric: "Streamlit + machine learning models",
      },
    ],
    sortOrder: 6,
  },
];

async function main() {
  for (const profile of PROFILES) {
    await prisma.teamMember.update({
      where: { slug: profile.slug },
      data: {
        name: profile.name,
        role: profile.role,
        department: profile.department,
        specialization: profile.specialization,
        location: profile.location,
        bio: profile.bio,
        capabilities: profile.capabilities,
        socialLinks: profile.socialLinks,
        experience: profile.experience,
        achievements: profile.achievements,
        sortOrder: profile.sortOrder,
        status: PublishStatus.PUBLISHED,
        avatarUrl: null,
      },
    });
    console.log(`Published: ${profile.name}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());