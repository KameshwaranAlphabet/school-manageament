export type Role = "admin" | "staff" | "student" | "parent";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  // For parents, list of their children's IDs
  childrenIds?: string[];
  // For students, list of their parents' IDs
  parentIds?: string[];
};

export type EventCategory = "school" | "class" | "holiday" | "exam" | "other";

export const eventColors: Record<EventCategory, string> = {
    school: 'bg-event-blue/20 text-blue-800 dark:text-blue-200',
    class: 'bg-event-green/20 text-green-800 dark:text-green-200',
    holiday: 'bg-event-yellow/20 text-yellow-800 dark:text-yellow-200',
    exam: 'bg-event-red/20 text-red-800 dark:text-red-200',
    other: 'bg-event-purple/20 text-purple-800 dark:text-purple-200',
};

export const eventColorNames: Record<EventCategory, string> = {
    school: 'School',
    class: 'Class',
    holiday: 'Holiday',
    exam: 'Exam',
    other: 'Other',
};


export type SchoolEvent = {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  category: EventCategory;
  createdBy: string; // User ID
};

export type Announcement = {
  id:string;
  title: string;
  content: string;
  author: string;
  createdAt: Date;
};

export type ParentStudentMapping = {
    studentId: string;
    parentIds: string[];
};

export type SchoolClass = {
    id: string;
    name: string;
    description?: string;
    teacherId: string | null;
    studentIds: string[];
}
