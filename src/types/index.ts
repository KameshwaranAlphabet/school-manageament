
export type Role = "admin" | "staff" | "student" | "parent";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  lastSeen?: Date;
  // For parents, list of their children's IDs
  childrenIds?: string[];
  // For students, list of their parents' IDs
  parentIds?: string[];
  // For students and staff, their assigned classes
  classIds?: string[];
  // For staff, if they can post announcements
  canPostAnnouncements?: boolean;
  // For House System
  houseId?: string;
  totalPoints?: number;
};

export type House = {
  id: string;
  name: string;
  color: string;
  totalPoints: number;
};

export type PointCriterion = {
  id: string;
  name: string;
  points: number;
  active: boolean;
  createdBy: string; // Admin User ID
};

export type PointEvent = {
  id: string;
  studentId: string;
  points: number;
  criteriaId: string;
  assignedBy: string; // Teacher/Admin User ID
  timestamp: Date;
};


export type EventCategory = {
  id: string;
  name: string;
  color: string; // e.g., hex code #RRGGBB
};

export type SchoolEvent = {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  categoryId: string;
  createdBy: string; // User ID
};

export type AnnouncementTargetType = "school" | "grade" | "department";
export type Department = "EYP - PC" | "EYP - SMC" | "PYP" | "MYP" | "DP";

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
    department: Department;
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

export type MealType = "Morning Snack" | "Lunch";

export type Meal = {
    type: MealType;
    description: string;
    icon: string;
};

export type CafeteriaMenu = {
    date: Date;
    meals: Meal[];
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
};

export type Conversation = {
  id: string;
  participantIds: string[];
  lastMessage: Message;
};

export type SchoolPolicy = {
    id: string;
    title: string;
    category: string;
    description: string;
    iframeEmbedCode: string;
    visible: boolean;
    createdAt: Date;
    updatedAt: Date;
};
