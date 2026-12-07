export type UserRole = 'STUDENT' | 'FACULTY' | 'ADMIN';

export interface NotificationPrefs {
  announcements: boolean;
  events: boolean;
  tickets: boolean;
  academics: boolean;
  career: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  role: UserRole;
  department?: string;
  degree?: string;
  yearOfStudy?: number;
  avatarUrl?: string;
  onboardingCompleted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateProfile {
  uid: string;
  email: string;
  rollNumber?: string;
  phone?: string;
  cgpa?: number;
  interests?: string[];
  notificationPrefs?: NotificationPrefs;
  updatedAt?: unknown;
}

export type AnnouncementCategory =
  | 'Academic'
  | 'Examinations'
  | 'Placements'
  | 'Scholarships'
  | 'Campus Life'
  | 'Administration';

export interface Announcement {
  id: string;
  title: string;
  summary?: string;
  content: string;
  category: AnnouncementCategory;
  targetAudience: string;
  pinned?: boolean;
  authorId: string;
  authorName: string;
  publishedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EventCategory =
  | 'Workshop'
  | 'Hackathon'
  | 'Seminar'
  | 'Placement Drive'
  | 'Internship'
  | 'Competition'
  | 'Cultural';

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  organizer: string;
  location: string;
  eventDate: string;
  deadline?: string;
  capacity?: number;
  registrationUrl?: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EventRegistration {
  id: string;
  userId: string;
  userName: string;
  eventId: string;
  eventTitle: string;
  status: 'Registered' | 'Cancelled';
  registeredAt?: unknown;
}

export type TicketStatus =
  | 'Submitted'
  | 'Under Review'
  | 'In Progress'
  | 'Resolved'
  | 'Closed';

export type TicketPriority = 'Low' | 'Normal' | 'High' | 'Urgent';

export interface SupportTicket {
  id: string;
  userId: string;
  studentName: string;
  department: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  attachmentName?: string;
  assignedTo?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt?: unknown;
}

export type ResourceCategory =
  | 'Notes'
  | 'Question Paper'
  | 'Tutorial'
  | 'Reference'
  | 'Syllabus';

export interface AcademicResource {
  id: string;
  title: string;
  description?: string;
  subjectCode: string;
  department: string;
  semester?: string;
  category: ResourceCategory;
  fileName?: string;
  contentSummary?: string;
  externalUrl?: string;
  uploadedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AcademicRecord {
  id: string;
  userId: string;
  courseCode: string;
  courseTitle: string;
  semester: string;
  credits: number;
  attendancePct: number;
  internalMarks?: string;
  nextExamDate?: string;
  instructorName?: string;
  updatedAt?: unknown;
}

export interface KbDocument {
  id: string;
  title: string;
  category: string;
  department?: string;
  fileName: string;
  fileType: string;
  chunkCount: number;
  uploadedBy: string;
  createdAt?: unknown;
}

export interface KbChunk {
  id: string;
  docId: string;
  docTitle: string;
  category: string;
  chunkIndex: number;
  content: string;
  embedding: number[];
  createdAt?: unknown;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  lastMessagePreview?: string;
  messageCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatCitation {
  docTitle: string;
  category: string;
  score: number;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatCitation[];
  confidence?: 'high' | 'medium' | 'low';
  feedback?: 'none' | 'up' | 'down';
  createdAt?: unknown;
}

export interface QuestionnaireScores {
  logicalSolving: number;
  buildingSoftware: number;
  analyzingData: number;
  artificialIntelligence: number;
  creativeDesign: number;
  peopleLeadership: number;
  academicResearch: number;
}

export interface CareerAssessment {
  id: string;
  userId: string;
  academicStream: string;
  degree: string;
  yearOfStudy: number;
  cgpaRange: string;
  technicalSkills: string[];
  programmingLanguages: string[];
  softSkills: string[];
  interests: string[];
  workEnvironment: string;
  problemSolvingStyle: string;
  careerGoals: string;
  preferredIndustries: string[];
  learningPreference: string;
  improvementAreas: string[];
  weeklyStudyHours: number;
  questionnaireScores: QuestionnaireScores;
  status: 'draft' | 'completed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoadmapStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  estimatedWeeks: number;
  items: RoadmapStep[];
}

export interface CareerRecommendation {
  id: string;
  userId: string;
  assessmentId: string;
  careerTitle: string;
  overview: string;
  estimatedCompatibility: number;
  matchingSkills: string[];
  missingSkills: string[];
  qualifications: string[];
  technologies: string[];
  certifications: string[];
  learningResources: { title: string; provider: string; type: string }[];
  entryRoles: string[];
  industries: string[];
  growthOutlook: string;
  rationale: string;
  roadmapPhases: RoadmapPhase[];
  saved: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  category: 'Announcement' | 'Event' | 'Ticket' | 'Academic' | 'Career';
  link?: string;
  read: boolean;
  createdAt?: unknown;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}
