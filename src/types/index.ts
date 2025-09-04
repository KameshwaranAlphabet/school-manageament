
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
  // For Attendance
  attendanceStats?: {
    present: number;
    absent: number;
    late: number;
    earlyExit: number;
    on_leave?: number;
  };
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

export type EventAudience = 'school' | 'staff';

export type SchoolEvent = {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  categoryId: string;
  createdBy: string; // User ID
  audience: EventAudience;
};

export type AnnouncementTargetType = "school" | "grade" | "department" | "staff";
export type Department = "EYP - PC" | "EYP - SMC" | "PYP" | "MYP" | "DP";
export type AnnouncementCategory = "Academics" | "Sports" | "Events" | "General" | "IT";

export type Announcement = {
  id:string;
  title: string;
  content: string;
  author: string;
  authorAvatar?: string;
  createdAt: Date;
  targetType: AnnouncementTargetType;
  targetValues?: string[]; // Grade levels or department names
  category: AnnouncementCategory;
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
    userAvatar?: string;
    // For filtering
    target?: {
        type: AnnouncementTargetType;
        value?: string | Department;
    }
};

export type MealType = "Morning Snack" | "Lunch" | "Afternoon Snack" | "Special";

export type Meal = {
    id: string;
    type: MealType | string;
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
  imageUrl?: string;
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

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'early_exit' | 'on_leave';

export type AttendanceRecord = {
    id: string;
    studentId: string;
    classId: string;
    date: Date; // Stored as a Date object, but represents YYYY-MM-DD
    status: AttendanceStatus;
    markedBy: string; // teacher or admin user ID
    timestamp: Date;
    isOverride?: boolean;
    isExcused?: boolean;
    leaveRequestId?: string;
};

export type LeaveRequest = {
    id: string;
    studentId: string;
    parentId: string;
    startDate: Date;
    endDate: Date;
    reason: string;
    submittedAt: Date;
    status: 'pending' | 'approved' | 'rejected';
    resolvedAt?: Date;
    resolvedBy?: string; // admin user ID
};

export type SchoolHoliday = {
    date: Date; // Represents YYYY-MM-DD
    title: string;
    type: 'holiday' | 'no-school' | 'exam';
};

// Timetable Module Types
export type Subject = {
    id: string;
    name: string;
};

export type Room = {
    id: string;
    name: string; // e.g., "Classroom 1A", "Chemistry Lab"
};

export type TimetableViewType = 'class' | 'teacher' | 'room';

export type TimetableEntry = {
    id: string;
    day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
    period: number; // e.g., 1 to 8
    subjectId: string;
    teacherId: string;
    roomId: string;
    classId: string; // The class this entry belongs to (for teacher/room views)
    duration?: number; // For double/triple periods
};

export type Timetable = {
    id: string;
    type: TimetableViewType;
    refId: string; // e.g., classId, teacherId, or roomId
    entries: TimetableEntry[];
};
