import { z } from "zod";

/** Reusable primitives */
const trimmed = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "Required")
    .max(max, `Must be ${max} characters or fewer`);

export const RegisterSchema = z.object({
  name: trimmed(80),
  email: z.string().trim().toLowerCase().email("Invalid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password too long"),
  studentId: trimmed(40).optional().or(z.literal("")),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email"),
  password: z.string().min(1, "Required"),
});

export const NoticeSchema = z.object({
  title: trimmed(150),
  body: trimmed(4000),
  category: z.enum(["EXAM", "ADMISSION", "EVENT", "GENERAL"]).default("GENERAL"),
  pinned: z.boolean().optional().default(false),
});

export const EventSchema = z.object({
  title: trimmed(150),
  description: trimmed(4000),
  date: z.string().min(1, "Date is required"),
  time: z.string().trim().optional().or(z.literal("")),
  location: z.string().trim().max(150).optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  category: z.enum(["WORKSHOP", "SEMINAR", "HACKATHON", "GENERAL"]).default("GENERAL"),
});

export const FacultySchema = z.object({
  name: trimmed(120),
  designation: trimmed(80).optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
  bio: z.string().trim().max(2000).optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  expertise: z.string().trim().max(300).optional().or(z.literal("")),
});

export const AlumniSchema = z.object({
  name: trimmed(120),
  batch: z.string().trim().max(40, "Batch too long").optional().or(z.literal("")),
  designation: z.string().trim().max(120, "Designation too long").optional().or(z.literal("")),
  company: z.string().trim().max(120, "Company too long").optional().or(z.literal("")),
  story: z.string().trim().max(2000, "Story too long").optional().or(z.literal("")),
  photo: z.string().url().optional().or(z.literal("")),
});

export const AchievementSchema = z.object({
  title: trimmed(150),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  date: z.string().trim().max(40).optional().or(z.literal("")),
  category: z.string().trim().max(60).optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

export const ContactSchema = z.object({
  name: trimmed(80),
  email: z.string().trim().toLowerCase().email("Invalid email"),
  subject: trimmed(150),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message too long"),
});

export type ContactInput = z.infer<typeof ContactSchema>;

export const RoleUpdateSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["STUDENT", "TEACHER", "CR", "ADMIN"]),
});

export const SettingsSchema = z.object({
  departmentName: z.string().trim().max(120).optional().or(z.literal("")),
  supportEmail: z.string().trim().toLowerCase().email("Invalid email").optional().or(z.literal("")),
  headName: z.string().trim().max(120).optional().or(z.literal("")),
  headDesignation: z.string().trim().max(120).optional().or(z.literal("")),
  headMessage: z.string().trim().max(4000).optional().or(z.literal("")),
  headImageUrl: z.string().url().optional().or(z.literal("")),
  // About page content
  aboutIntro: z.string().trim().max(4000).optional().or(z.literal("")),
  visionText: z.string().trim().max(2000).optional().or(z.literal("")),
  missionText: z.string().trim().max(4000).optional().or(z.literal("")),
  historyText: z.string().trim().max(4000).optional().or(z.literal("")),
  // Department contact
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  // Social
  facebookUrl: z.string().url().optional().or(z.literal("")),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  youtubeUrl: z.string().url().optional().or(z.literal("")),
  maintenanceMode: z.boolean().optional(),
});

export const ProgramSchema = z.object({
  level: z.enum(["Undergraduate", "Postgraduate"]),
  name: z.string().trim().min(2).max(150),
  shortName: z.string().trim().min(2).max(80),
  duration: z.string().trim().min(2).max(80),
  credits: z.coerce.number().int().min(0).max(300).optional().nullable(),
  description: z.string().trim().min(10).max(4000),
  highlights: z.string().trim().max(4000).optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  position: z.coerce.number().int().min(0).optional().default(0),
  published: z.boolean().optional().default(true),
});

export const ResearchAreaSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, digits, and hyphens only"),
  shortDesc: z.string().trim().min(10).max(500),
  icon: z.string().trim().max(40).optional().default("Atom"),
  accentColor: z.string().trim().max(80).optional().default("text-sst-teal"),
  position: z.coerce.number().int().min(0).optional().default(0),
  published: z.boolean().optional().default(true),
});

export const NewsSchema = z.object({
  title: z.string().trim().min(3).max(200),
  summary: z.string().trim().min(10).max(500),
  body: z.string().trim().min(10).max(20000),
  category: z
    .enum(["GENERAL", "ACHIEVEMENT", "RESEARCH", "ACADEMIC", "EVENT", "PARTNERSHIP"])
    .default("GENERAL"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  pinned: z.boolean().optional().default(false),
  publishedAt: z.string().trim().optional().or(z.literal("")),
  slug: z.string().trim().optional(),
});

export const TeacherProfileSchema = z.object({
  designation: z.string().trim().max(120).optional().or(z.literal("")),
  officeHours: z.string().trim().max(150).optional().or(z.literal("")),
  researchInterests: z.string().trim().max(500).optional().or(z.literal("")),
  publications: z.string().trim().max(2000).optional().or(z.literal("")),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
});

export const CourseSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Code is required")
    .max(20, "Code too long"),
  name: z.string().trim().min(2, "Name is required").max(150),
  credits: z.coerce.number().min(0, "Credits must be ≥ 0").max(10),
  semester: z.coerce.number().int("Semester must be a whole number").min(1).max(20),
  syllabusUrl: z.string().url().optional().or(z.literal("")),
});

export const ResearchSchema = z.object({
  title: trimmed(150),
  description: z.string().trim().max(4000, "Description too long"),
  category: z.string().trim().max(80).optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  supervisor: z.string().trim().max(120).optional().or(z.literal("")),
  researchers: z.string().trim().max(500).optional().or(z.literal("")),
  link: z.string().url().optional().or(z.literal("")),
  featured: z.boolean().optional().default(false),
});

export const GallerySchema = z.object({
  imageUrl: z.string().url("Valid image URL is required"),
  title: z.string().trim().max(150).optional().or(z.literal("")),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  position: z.coerce.number().int().min(0).optional().default(0),
});