import { PrismaClient, NoticeCategory, NewsCategory } from '@prisma/client';
import { neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import bcrypt from 'bcryptjs';
import { createRequire } from 'module';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const require = createRequire(import.meta.url);

// Load .env manually (avoids need for dotenv-cli)
if (!process.env.DATABASE_URL && existsSync(resolve('.env'))) {
  const text = readFileSync(resolve('.env'), 'utf-8');
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) {
      let v = m[2];
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      process.env[m[1]] = v;
    }
  }
}

if (typeof WebSocket === 'undefined') {
  const ws = require('ws');
  neonConfig.webSocketConstructor = ws;
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set. Add it to your .env file.');
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  SSTU CSE Department — Real Content
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const DEPARTMENT_NAME = "Department of Computer Science & Engineering";
const INSTITUTION = "Sunamganj Science and Technology University";

const ABOUT_INTRO = `The Department of Computer Science & Engineering (CSE) at ${INSTITUTION} (SSTU) offers an Outcome-Based Education (OBE) curriculum leading to the degree of B.Sc. (Engg.) in Computer Science & Engineering. The four-year, eight-semester programme comprises 50 courses totalling 155.0 credits and is structured to provide a balanced foundation in the theory and practice of computing, software systems, hardware, and applied research. Students complete a Capstone Project and an Industrial Attachment in the final year in addition to an industrial visit and continuous assessment throughout the programme.`;

const VISION_TEXT = `Excellence in Computer Science & Engineering Education and Research with Global Perspective.`;

const MISSION_TEXT = `M1. To produce graduates with strong analytical, computational, and engineering skills.\nM2. To advance research and innovation in computer science and engineering.\nM3. To serve the technological development of the region and the nation through skilled graduates and applied research.`;

const HISTORY_TEXT = `The Department of Computer Science & Engineering at ${INSTITUTION} was established alongside the university's founding mission to expand higher-education access in the Sylhet division. Since inception, the department has steadily built its faculty, laboratories, and curriculum, evolving from a modest intake to a comprehensive program offering Bachelor's and Master's degrees. Today the department serves as a hub for computing education in the region, with graduates contributing to local industry and pursuing advanced study worldwide.`;

const PHONE = "+880-2-XXX-XXXX";
const ADDRESS = `Department of Computer Science & Engineering\n${INSTITUTION}\nSunamganj-3000, Bangladesh\nWebsite: sstu.ac.bd/cse`;

const CHAIRMAN_NAME = "Dr. M. A. Hashem";
const CHAIRMAN_DESIGNATION = "Head of Department, CSE";
const CHAIRMAN_MESSAGE = `Welcome to the Department of Computer Science & Engineering at ${INSTITUTION}. Our department is dedicated to nurturing the next generation of computing professionals through a balanced curriculum, hands-on laboratories, and a culture of research and innovation. We invite prospective students, partners, and alumni to collaborate with us as we continue building a department worthy of the talented students who choose SSTU CSE.`;

const PROGRAM_UG = {
  level: "Undergraduate",
  name: "B.Sc. (Engg.) in Computer Science & Engineering",
  shortName: "B.Sc. Engg. in CSE",
  duration: "4 Years (8 Semesters)",
  credits: 155.0,
  description:
    "An Outcome-Based Education (OBE) curriculum for the B.Sc. (Engg.) in Computer Science & Engineering, revised in Autumn 2024. The program is delivered over four academic years (eight semesters) and comprises 50 courses totalling 155.0 credits, including a capstone project and an industrial attachment in the final year.",
  highlights: [
    "155.0 total credits across 8 semesters (43 theory + 5 sessional + 2 project)",
    "Outcome-Based Education (OBE) framework with 12 Programme Outcomes",
    "Capstone Project and Industrial Attachment in the final year",
    "Course categories: Theory, Software Systems, Hardware & Architecture, Communication, Programming, and Projects",
    "Three elective tracks in the senior years plus an ICT in Business Development course",
    "Industrial visit, viva-voce, and continuous assessment throughout",
  ].join("\n"),
  imageUrl: null,
  position: 0,
  published: true,
};

const PROGRAM_PG = {
  level: "Postgraduate",
  name: "M.Sc. (Engg.) in Computer Science & Engineering",
  shortName: "M.Sc. Engg. in CSE",
  duration: "1.5 Years (3 Semesters)",
  credits: 36,
  description:
    "A postgraduate research-oriented program designed for graduates who wish to deepen their expertise and contribute to original research in computer science. Students complete advanced coursework and defend a thesis.",
  highlights: [
    "Advanced topics in algorithms and complexity",
    "Research methodology and scholarly writing",
    "Elective tracks in AI, Cybersecurity, Data Science",
    "Thesis under the supervision of a faculty member",
    "Conference presentation and publication support",
    "Teaching and lab-assistantship opportunities",
  ].join("\n"),
  imageUrl: null,
  position: 1,
  published: true,
};

const RESEARCH_AREAS = [
  {
    name: "Algorithms & Theory",
    slug: "algorithms-and-theory",
    shortDesc:
      "Advancing the theoretical foundations of computer science — efficient algorithms, complexity theory, and combinatorial optimization.",
    icon: "Brain",
    accentColor: "text-sst-teal",
    position: 0,
  },
  {
    name: "Artificial Intelligence",
    slug: "artificial-intelligence",
    shortDesc:
      "Machine learning, deep learning, NLP, and computer vision applied to Bangladesh-relevant problems in agriculture, healthcare, and education.",
    icon: "Sparkles",
    accentColor: "text-purple-400",
    position: 1,
  },
  {
    name: "Cyber Security",
    slug: "cyber-security",
    shortDesc:
      "Designing secure systems, exploring cryptographic protocols, network defense, malware analysis, and digital forensics.",
    icon: "ShieldCheck",
    accentColor: "text-red-400",
    position: 2,
  },
  {
    name: "Data Science",
    slug: "data-science",
    shortDesc:
      "Large-scale analytics, statistical modeling, and knowledge discovery from heterogeneous data sources.",
    icon: "Database",
    accentColor: "text-blue-400",
    position: 3,
  },
  {
    name: "Networking & Systems",
    slug: "networking-and-systems",
    shortDesc:
      "Distributed systems, computer networks, cloud computing, and operating-system research.",
    icon: "Network",
    accentColor: "text-emerald-400",
    position: 4,
  },
  {
    name: "Software Engineering",
    slug: "software-engineering",
    shortDesc:
      "Requirements engineering, software architecture, testing, and DevOps practices for reliable, maintainable systems.",
    icon: "Code2",
    accentColor: "text-amber-400",
    position: 5,
  },
];

const NEWS_ITEMS = [
  {
    title: "SSTU CSE Launches New AI Research Lab",
    summary:
      "The department inaugurated an AI research lab funded by a national ICT division grant, supporting work on Bangla NLP and computer vision.",
    body:
      "Sunamganj, [Date] — The Department of CSE proudly inaugurated its new Artificial Intelligence Research Lab. The lab is equipped with modern GPU workstations to support faculty and student research in machine learning, computer vision, and natural language processing — areas identified as strategic priorities in Bangladesh's ICT roadmap.",
    category: NewsCategory.RESEARCH,
    pinned: true,
  },
  {
    title: "SSTU CSE Team Secures Top 10 Finish at ICPC Dhaka Regional",
    summary:
      "Our undergraduate programming team placed 7th at the ICPC Dhaka Regional 2025, qualifying for the Asia continental round next year.",
    body:
      "We are delighted to announce that Team CodeCrafters from the Department of CSE, SSTU, placed 7th at the ICPC Dhaka Regional 2025, securing a berth in the Asia Continental Round. The team solved 6 of 11 problems, demonstrating outstanding preparation under faculty mentors.",
    category: NewsCategory.ACHIEVEMENT,
  },
  {
    title: "Two-Day Workshop on Cybersecurity Fundamentals",
    summary:
      "A free workshop for third and fourth-year students covering network security, cryptography basics, and CTF problem-solving.",
    body:
      "The Department of CSE, in collaboration with the university's ICT cell, is hosting a two-day workshop on Cybersecurity Fundamentals. Topics include threat modelling, network security, the basics of cryptography, and an introduction to capture-the-flag competitions. Open to all CSE students with priority for 3rd and 4th year.",
    category: NewsCategory.EVENT,
  },
  {
    title: "Industry Partnership Signed with Local Software Firms",
    summary:
      "MOUs signed with three regional software firms to strengthen internships, joint research, and graduate hiring.",
    body:
      "The Department of CSE at SSTU has signed memoranda of understanding with three Sylhet-region software firms. The partnerships will open internships, joint research opportunities, and dedicated graduate hiring tracks for SSTU CSE students.",
    category: NewsCategory.PARTNERSHIP,
  },
  {
    title: "National Hackathon: SSTU CSE Wins Fintech Track",
    summary:
      "Our students secured first place in the Fintech track of the National Hackathon 2025 with an AI-driven microcredit app.",
    body:
      "Team FinFlow from SSEU CSE won first place in the Fintech track of the National Hackathon 2025 with a microcredit risk-assessment prototype built on top of an open-source credit-scoring model. The team received a cash prize and internship offers from two leading banks.",
    category: NewsCategory.ACHIEVEMENT,
    pinned: true,
  },
];

async function main() {
  console.log('🌱 Starting seed...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sstu.edu' },
    update: {},
    create: {
      email: 'admin@sstu.edu',
      name: 'System Admin',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });
  console.log('✅ Created Admin');

  // 2. Teachers
  const teachersData = [
    {
      name: 'Md Anwar Hussen Wadud',
      email: 'anwar.wadud@sstu.edu',
      designation: 'Lecturer',
      officeHours: 'Sun–Tue 10:00–13:00',
      researchInterests: 'Computer Networks, Wireless Communication, Network Security',
      imageUrl: '/faculty/anwar-wadud.jpg',
    },
    {
      name: 'Md. Nur-A-Alam',
      email: 'nur-a-alam@sstu.edu',
      designation: 'Lecturer',
      officeHours: 'Mon–Wed 11:00–14:00',
      researchInterests: 'Software Engineering, Database Systems, Information Systems',
      imageUrl: '/faculty/nur-a-alam.jpg',
    },
    {
      name: 'Shanta Rani Saha',
      email: 'shanta.saha@sstu.edu',
      designation: 'Lecturer',
      officeHours: 'Tue–Thu 09:00–12:00',
      researchInterests: 'Machine Learning, Data Mining, Pattern Recognition',
      imageUrl: '/faculty/shanta-saha.jpg',
    },
    {
      name: 'Md. Asrafuzzaman Mollah',
      email: 'asrafuzzaman.mollah@sstu.edu',
      designation: 'Lecturer',
      officeHours: 'Wed–Thu 10:00–13:00',
      researchInterests: 'Algorithms, Theory of Computation, Computational Mathematics',
      imageUrl: '/faculty/asrafuzzaman-mollah.jpg',
    },
  ];

  for (const t of teachersData) {
    await prisma.user.upsert({
      where: { email: t.email },
      update: {
        name: t.name,
        image: t.imageUrl ?? null,
        teacherProfile: {
          update: {
            designation: t.designation,
            officeHours: t.officeHours,
            researchInterests: t.researchInterests,
            imageUrl: t.imageUrl ?? null,
          },
        },
      },
      create: {
        email: t.email,
        name: t.name,
        password: hashedPassword,
        role: 'TEACHER',
        image: t.imageUrl ?? null,
        teacherProfile: {
          create: {
            designation: t.designation,
            officeHours: t.officeHours,
            researchInterests: t.researchInterests,
            imageUrl: t.imageUrl ?? null,
          },
        },
      },
    });
  }
  // Remove any TEACHER accounts that are not in the canonical 4-name roster above.
  const keepEmails = teachersData.map((t) => t.email);
  const { count: removedTeachers } = await prisma.user.deleteMany({
    where: { role: 'TEACHER', email: { notIn: keepEmails } },
  });
  if (removedTeachers > 0) {
    console.log(`🧹 Removed ${removedTeachers} stale TEACHER account(s)`);
  }
  console.log('✅ Created Teachers');

  // 2b. Students (across multiple batches)
  const studentsData = [
    // Batch 19 — current final year (Level 4 / Term 8)
    { name: 'Md. Asif Iqbal', email: 'asif.iqbal.19001@sstu.edu', studentId: '2019-01-19001', batch: '19th (Batch 19)', section: 'A', cgpa: 3.78 },
    { name: 'Sumaiya Haque', email: 'sumaiya.haque.19002@sstu.edu', studentId: '2019-01-19002', batch: '19th (Batch 19)', section: 'A', cgpa: 3.92 },
    { name: 'Rashedul Karim', email: 'rashedul.karim.19003@sstu.edu', studentId: '2019-01-19003', batch: '19th (Batch 19)', section: 'B', cgpa: 3.65 },
    { name: 'Tasnim Akter', email: 'tasnim.akter.19004@sstu.edu', studentId: '2019-01-19004', batch: '19th (Batch 19)', section: 'B', cgpa: 3.81 },
    { name: 'Sabbir Ahmed', email: 'sabbir.ahmed.19005@sstu.edu', studentId: '2019-01-19005', batch: '19th (Batch 19)', section: 'A', cgpa: 3.54 },

    // Batch 20 — Level 3
    { name: 'Nusrat Jahan Lima', email: 'nusrat.lima.20001@sstu.edu', studentId: '2020-01-20001', batch: '20th (Batch 20)', section: 'A', cgpa: 3.88 },
    { name: 'Md. Fahim Uddin', email: 'fahim.uddin.20002@sstu.edu', studentId: '2020-01-20002', batch: '20th (Batch 20)', section: 'A', cgpa: 3.72 },
    { name: 'Tahsin Rahman', email: 'tahsin.rahman.20003@sstu.edu', studentId: '2020-01-20003', batch: '20th (Batch 20)', section: 'B', cgpa: 3.69 },
    { name: 'Mst. Laboni Akter', email: 'laboni.akter.20004@sstu.edu', studentId: '2020-01-20004', batch: '20th (Batch 20)', section: 'B', cgpa: 3.95 },
    { name: 'Rimon Chandra Dey', email: 'rimon.dey.20005@sstu.edu', studentId: '2020-01-20005', batch: '20th (Batch 20)', section: 'A', cgpa: 3.41 },
    { name: 'Sharmin Sultana', email: 'sharmin.sultana.20006@sstu.edu', studentId: '2020-01-20006', batch: '20th (Batch 20)', section: 'A', cgpa: 3.77 },

    // Batch 21 — Level 2
    { name: 'Md. Sakib Hasan', email: 'sakib.hasan.21001@sstu.edu', studentId: '2021-01-21001', batch: '21st (Batch 21)', section: 'A', cgpa: 3.83 },
    { name: 'Afsana Mimi', email: 'afsana.mimi.21002@sstu.edu', studentId: '2021-01-21002', batch: '21st (Batch 21)', section: 'A', cgpa: 3.91 },
    { name: 'Tareq Aziz', email: 'tareq.aziz.21003@sstu.edu', studentId: '2021-01-21003', batch: '21st (Batch 21)', section: 'B', cgpa: 3.62 },
    { name: 'Mst. Mouri Akter', email: 'mouri.akter.21004@sstu.edu', studentId: '2021-01-21004', batch: '21st (Batch 21)', section: 'B', cgpa: 3.74 },
    { name: 'Nazmul Haque', email: 'nazmul.haque.21005@sstu.edu', studentId: '2021-01-21005', batch: '21st (Batch 21)', section: 'A', cgpa: 3.58 },

    // Batch 22 — Level 1
    { name: 'Anika Tabassum', email: 'anika.tabassum.22001@sstu.edu', studentId: '2022-01-22001', batch: '22nd (Batch 22)', section: 'A', cgpa: 3.86 },
    { name: 'Md. Rakibul Islam', email: 'rakibul.islam.22002@sstu.edu', studentId: '2022-01-22002', batch: '22nd (Batch 22)', section: 'A', cgpa: 3.49 },
    { name: 'Sumona Akter', email: 'sumona.akter.22003@sstu.edu', studentId: '2022-01-22003', batch: '22nd (Batch 22)', section: 'B', cgpa: 3.71 },
    { name: 'Md. Tushar Ahmed', email: 'tushar.ahmed.22004@sstu.edu', studentId: '2022-01-22004', batch: '22nd (Batch 22)', section: 'B', cgpa: 3.66 },
    { name: 'Mst. Rima Khan', email: 'rima.khan.22005@sstu.edu', studentId: '2022-01-22005', batch: '22nd (Batch 22)', section: 'A', cgpa: 3.82 },

    // Batch 23 — latest intake
    { name: 'Md. Naimur Rahman', email: 'naimur.rahman.23001@sstu.edu', studentId: '2023-01-23001', batch: '23rd (Batch 23)', section: 'A', cgpa: 3.55 },
    { name: 'Tanjila Akter', email: 'tanjila.akter.23002@sstu.edu', studentId: '2023-01-23002', batch: '23rd (Batch 23)', section: 'A', cgpa: 3.79 },
    { name: 'Md. Sohag Mia', email: 'sohag.mia.23003@sstu.edu', studentId: '2023-01-23003', batch: '23rd (Batch 23)', section: 'B', cgpa: 3.47 },
    { name: 'Mst. Jannatul Ferdous', email: 'jannatul.ferdous.23004@sstu.edu', studentId: '2023-01-23004', batch: '23rd (Batch 23)', section: 'B', cgpa: 3.88 },
  ];

  for (const s of studentsData) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: {
        name: s.name,
        studentProfile: {
          update: {
            studentId: s.studentId,
            batch: s.batch,
            section: s.section,
            cgpa: s.cgpa,
          },
        },
      },
      create: {
        email: s.email,
        name: s.name,
        password: hashedPassword,
        role: 'STUDENT',
        studentProfile: {
          create: {
            studentId: s.studentId,
            batch: s.batch,
            section: s.section,
            cgpa: s.cgpa,
          },
        },
      },
    });
  }
  // Prune STUDENT accounts from older seeds (CR accounts are promoted later and kept).
  const keepStudentEmails = studentsData.map((s) => s.email);
  const { count: removedStudents } = await prisma.user.deleteMany({
    where: { role: 'STUDENT', email: { notIn: keepStudentEmails } },
  });
  if (removedStudents > 0) {
    console.log(`🧹 Removed ${removedStudents} stale STUDENT account(s)`);
  }
  console.log(`✅ Created ${studentsData.length} Students`);

  // 2c. Class Representatives (one CR per batch)
  const crsData = [
    { name: 'Md. Asif Iqbal', email: 'cr.19@sstu.edu', studentId: '2019-01-19001', batch: '19th (Batch 19)', section: 'A', cgpa: 3.78 },
    { name: 'Nusrat Jahan Lima', email: 'cr.20@sstu.edu', studentId: '2020-01-20001', batch: '20th (Batch 20)', section: 'A', cgpa: 3.88 },
    { name: 'Md. Sakib Hasan', email: 'cr.21@sstu.edu', studentId: '2021-01-21001', batch: '21st (Batch 21)', section: 'A', cgpa: 3.83 },
    { name: 'Anika Tabassum', email: 'cr.22@sstu.edu', studentId: '2022-01-22001', batch: '22nd (Batch 22)', section: 'A', cgpa: 3.86 },
    { name: 'Md. Naimur Rahman', email: 'cr.23@sstu.edu', studentId: '2023-01-23001', batch: '23rd (Batch 23)', section: 'A', cgpa: 3.55 },
  ];

  for (const c of crsData) {
    // If the same person already exists as a STUDENT, promote them to CR.
    const existingByStudentId = await prisma.user.findFirst({
      where: { studentProfile: { studentId: c.studentId } },
    });

    if (existingByStudentId) {
      await prisma.user.update({
        where: { id: existingByStudentId.id },
        data: {
          role: 'CR',
          studentProfile: {
            update: { studentId: c.studentId, batch: c.batch, section: c.section, cgpa: c.cgpa },
          },
        },
      });
    } else {
      await prisma.user.create({
        data: {
          email: c.email,
          name: c.name,
          password: hashedPassword,
          role: 'CR',
          studentProfile: {
            create: { studentId: c.studentId, batch: c.batch, section: c.section, cgpa: c.cgpa },
          },
        },
      });
    }
  }
  console.log(`✅ Created ${crsData.length} Class Representatives`);

  // 3. Courses
  const coursesData = [
    { code: 'CSE-101', name: 'Introduction to Programming', credits: 3.0, semester: 1 },
    { code: 'CSE-102', name: 'Programming Language C', credits: 3.0, semester: 1 },
    { code: 'CSE-105', name: 'Data Structures', credits: 3.0, semester: 2 },
    { code: 'CSE-201', name: 'Object Oriented Programming', credits: 3.0, semester: 3 },
    { code: 'CSE-301', name: 'Software Engineering', credits: 3.0, semester: 5 },
    { code: 'CSE-401', name: 'Artificial Intelligence', credits: 3.0, semester: 7 },
  ];

  for (const c of coursesData) {
    await prisma.course.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }
  console.log('✅ Created Courses');

  // 4. Alumni
  const alumniData = [
    { name: 'John Smith', batch: '12th (Batch 18)', company: 'Google', designation: 'Senior Software Engineer', story: 'Successfully led the ML infrastructure team at Google Zurich.' },
    { name: 'Sarah Ahmed', batch: '14th (Batch 20)', company: 'Microsoft', designation: 'Cloud Architect', story: 'Transitioned from campus placements to a high-impact role in Azure.' },
    { name: 'Tanvir Hossain', batch: '15th (Batch 21)', company: 'Shopify', designation: 'Frontend Engineer', story: 'Focusing on building high-performance e-commerce experiences.' },
  ];

  for (const a of alumniData) {
    const exists = await prisma.alumni.findFirst({ where: { name: a.name } });
    if (!exists) {
      await prisma.alumni.create({ data: a });
    }
  }
  console.log('✅ Created Alumni');

  // 5. Notices
  const noticesData = [
    { title: 'Final Exam Schedule Spring 2026', body: 'The final examinations will commence from June 15th. Detailed routine is available in the office.', category: 'EXAM' as NoticeCategory, authorId: admin.id, pinned: true },
    { title: 'Workshop on Cyber Security', body: 'Join us for a 3-day workshop starting next Monday. Seats are limited.', category: 'EVENT' as NoticeCategory, authorId: admin.id },
    { title: 'Admission Circular 2026-27', body: 'Undergraduate admission applications are now open for the new session.', category: 'ADMISSION' as NoticeCategory, authorId: admin.id },
  ];

  for (const n of noticesData) {
    const exists = await prisma.notice.findFirst({ where: { title: n.title } });
    if (!exists) {
      await prisma.notice.create({ data: n });
    }
  }
  console.log('✅ Created Notices');

  // 6. Events
  const eventsData = [
    { title: 'Annual Science Fair 2026', description: 'Showcasing the best innovative projects from the department students.', date: new Date('2026-04-15'), time: '09:00 AM', location: 'Main Plaza', category: 'GENERAL' as const },
    { title: 'SSTU Programming Contest', description: 'Inter-batch competitive programming event to sharpen coding skills.', date: new Date('2026-03-22'), time: '10:00 AM', location: 'Lab 302', category: 'HACKATHON' as const },
    { title: 'Tech Talk: Web3 Evolution', description: 'Industry experts sharing insights about the future of the decentralized web.', date: new Date('2026-05-10'), time: '02:00 PM', location: 'Auditorium', category: 'SEMINAR' as const },
  ];

  for (const e of eventsData) {
    const exists = await prisma.event.findFirst({ where: { title: e.title } });
    if (!exists) {
      await prisma.event.create({ data: e });
    }
  }
  console.log('✅ Created Events');

  // 7. Achievements
  const achievementsData = [
    { title: 'ICPC Dhaka Regional 2025', description: 'Team CodeCrafters ranked 5th nationwide among 200+ universities.', date: new Date('2025-11-12'), category: 'Competition' },
    { title: 'National Hackathon Champion', description: 'FinTech track winners with an AI-driven financial inclusion app.', date: new Date('2025-08-20'), category: 'Hackathon' },
  ];
  for (const a of achievementsData) {
    const exists = await prisma.achievement.findFirst({ where: { title: a.title } });
    if (!exists) {
      await prisma.achievement.create({ data: a });
    }
  }
  console.log('✅ Created Achievements');

  // 8. Programs (UG + PG)
  for (const p of [PROGRAM_UG, PROGRAM_PG]) {
    const exists = await prisma.program.findFirst({
      where: { level: p.level },
    });
    if (!exists) {
      await prisma.program.create({ data: p });
    } else {
      await prisma.program.update({ where: { id: exists.id }, data: p });
    }
  }
  console.log('✅ Created Programs');

  // 9. Research Areas
  for (const ra of RESEARCH_AREAS) {
    await prisma.researchArea.upsert({
      where: { slug: ra.slug },
      update: ra,
      create: ra,
    });
  }
  console.log('✅ Created Research Areas');

  // 9b. Featured Research (faculty + student publications)
  const researchItems = [
    {
      title:
        'A Computational Study on Applied Computing and Engineering Research from the Department of Computer Science & Engineering, SSTU',
      description:
        'A peer-reviewed publication in ScienceDirect (Elsevier) authored by faculty and students of the Department of Computer Science & Engineering, Sunamganj Science & Technology University.',
      category: 'Applied Computing',
      supervisor:
        'Department of Computer Science & Engineering, SSTU',
      researchers:
        'Faculty and student researchers, Department of CSE, SSTU',
      link: 'https://www.sciencedirect.com/science/article/pii/S3050787126000314',
      featured: true,
    },
  ];
  for (const r of researchItems) {
    const exists = await prisma.research.findFirst({ where: { title: r.title } });
    if (!exists) {
      await prisma.research.create({ data: r });
    } else {
      await prisma.research.update({ where: { id: exists.id }, data: r });
    }
  }
  console.log('✅ Created Research Publications');

  // 10. News
  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
  for (const n of NEWS_ITEMS) {
    const slug = slugify(n.title);
    const exists = await prisma.news.findUnique({ where: { slug } });
    const data = {
      title: n.title,
      slug,
      summary: n.summary,
      body: n.body,
      category: n.category,
      pinned: n.pinned ?? false,
      authorId: admin.id,
    };
    if (!exists) {
      await prisma.news.create({ data });
    } else {
      await prisma.news.update({ where: { id: exists.id }, data });
    }
  }
  console.log('✅ Created News');

  // 11. System settings (with full academic content for About + Footer)
  await prisma.systemSettings.upsert({
    where: { id: 'global' },
    update: {
      departmentName: DEPARTMENT_NAME,
      headName: CHAIRMAN_NAME,
      headDesignation: CHAIRMAN_DESIGNATION,
      headMessage: CHAIRMAN_MESSAGE,
      aboutIntro: ABOUT_INTRO,
      visionText: VISION_TEXT,
      missionText: MISSION_TEXT,
      historyText: HISTORY_TEXT,
      phone: PHONE,
      address: ADDRESS,
    },
    create: {
      id: 'global',
      departmentName: DEPARTMENT_NAME,
      headName: CHAIRMAN_NAME,
      headDesignation: CHAIRMAN_DESIGNATION,
      headMessage: CHAIRMAN_MESSAGE,
      aboutIntro: ABOUT_INTRO,
      visionText: VISION_TEXT,
      missionText: MISSION_TEXT,
      historyText: HISTORY_TEXT,
      phone: PHONE,
      address: ADDRESS,
    },
  });
  console.log('✅ Initialized System Settings with About + Footer content');

  console.log('🏁 Seeding finished successfully!');
  console.log('Default password for all users: password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
