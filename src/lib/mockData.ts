// Mock data for CampusAttend prototype

export interface Student {
  studentId: string;
  name: string;
  rollNo: string;
  avatarUrl?: string;
}

export interface Teacher {
  teacherId: string;
  name: string;
  email: string;
}

export interface Submission {
  submissionId: string;
  studentId: string;
  sessionId: string;
  timestamp: string;
  imageUrl: string;
  thumbnailUrl: string;
  matchScore?: number;
  distance?: number;
  liveness?: boolean;
  status: 'PENDING' | 'PRESENT' | 'FLAGGED' | 'ABSENT';
  reason?: string;
  latitude?: number;
  longitude?: number;
  networkInfo?: string;
}

export interface Session {
  sessionId: string;
  teacherId: string;
  branch: string;
  course: string;
  className: string;
  section: string;
  batch: string;
  code: string;
  qrData: string;
  coverageRadius: number;
  startTime: string;
  endTime?: string;
  isActive: boolean;
  submissions: Submission[];
}

export const mockStudents: Student[] = [
  { studentId: "s1", name: "Aarav Kumar", rollNo: "CSE22-001" },
  { studentId: "s2", name: "Isha Verma", rollNo: "CSE22-002" },
  { studentId: "s3", name: "Arjun Singh", rollNo: "CSE22-003" },
  { studentId: "s4", name: "Priya Patel", rollNo: "CSE22-004" },
  { studentId: "s5", name: "Rohit Sharma", rollNo: "CSE22-005" },
  { studentId: "s6", name: "Sneha Gupta", rollNo: "CSE22-006" },
  { studentId: "s7", name: "Vikram Jain", rollNo: "CSE22-007" },
  { studentId: "s8", name: "Ananya Reddy", rollNo: "CSE22-008" },
  { studentId: "s9", name: "Karan Mehta", rollNo: "CSE22-009" },
  { studentId: "s10", name: "Nisha Agarwal", rollNo: "CSE22-010" },
  { studentId: "s11", name: "Siddharth Roy", rollNo: "CSE22-011" },
  { studentId: "s12", name: "Kavya Nair", rollNo: "CSE22-012" },
];

export const mockTeacher: Teacher = {
  teacherId: "t1",
  name: "Priya Sharma",
  email: "priya.sharma@campus.edu"
};

// Generate random code
export const generateSessionCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const part1 = Array.from({ length: 4 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
  const part2 = Array.from({ length: 2 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
  return `${part1}-${part2}`;
};

// Mock recognition outcomes for demo
export type RecognitionOutcome = 'MATCH' | 'LOW_SCORE' | 'NO_FACE' | 'FAR_DISTANCE';

export interface MockRecognitionResult {
  matchScore?: number;
  liveness?: boolean;
  distance?: number;
  reason?: string;
  status: 'PRESENT' | 'FLAGGED';
}

export const getRecognitionResult = (outcome: RecognitionOutcome, coverageRadius: number): MockRecognitionResult => {
  switch (outcome) {
    case 'MATCH':
      return {
        matchScore: 0.85 + Math.random() * 0.1, // 0.85-0.95
        liveness: true,
        distance: Math.random() * 50, // 0-50m
        status: 'PRESENT'
      };
    case 'LOW_SCORE':
      return {
        matchScore: 0.45 + Math.random() * 0.15, // 0.45-0.6
        liveness: Math.random() > 0.5,
        distance: Math.random() * 80,
        reason: 'Low match confidence',
        status: 'FLAGGED'
      };
    case 'NO_FACE':
      return {
        reason: 'No face detected in image',
        status: 'FLAGGED'
      };
    case 'FAR_DISTANCE':
      return {
        matchScore: 0.8 + Math.random() * 0.1,
        liveness: true,
        distance: coverageRadius + Math.random() * 100, // Beyond radius
        reason: 'Outside coverage area',
        status: 'FLAGGED'
      };
    default:
      return { status: 'FLAGGED', reason: 'Unknown error' };
  }
};