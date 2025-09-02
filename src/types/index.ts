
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
  // For students and staff, their assigned classes
  classIds?: string[];
};

export type EventCategory = "school" | "class" | "holiday" | "exam" | "other";

export const eventColorNames: Record<EventCategory, string> = {
    school: 'School',
    class: 'Class',
    holiday: 'Holiday',
    exam: 'Exam',
    other: 'Other',
};

export const eventColors: Record<EventCategory, string> = {
    school: 'bg-event-blue',
    class: 'bg-event-green',
    holiday: 'bg-event-yellow',
    exam: 'bg-event-red',
    other: 'bg-event-purple',
};


export type SchoolEvent = {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  category: EventCategory;
  createdBy: string; // User ID
};

export type AnnouncementTargetType = "school" | "grade" | "department";
export type Department = "EYP" | "PYP" | "MYP" | "DP";

export type Announcement = {
  id:string;
  title: string;
  content: string;
  author: string;
  createdAt: Date;
  targetType: AnnouncementTargetType;
  targetValue?: string | Department; // Grade level or department name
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
    grade?: string; // e.g., "Grade 10"
    department?: Department;
}

export type ActivityType = "user" | "announcement" | "event" | "class";

export type Activity = {
    id: string;
    type: ActivityType;
    text: string;
    timestamp: Date;
    userName: string;
    userAvatar: string;
    // For filtering
    target?: {
        type: AnnouncementTargetType;
        value?: string | Department;
    }
};
