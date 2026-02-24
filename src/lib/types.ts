export interface User {
  id: string;
  name: string;
  email: string;
  role: "teacher" | "student";
  enrollmentNumber?: string;
  createdAt?: any;
}

export interface AttendanceRecord {
  id: string;
  studentName: string;
  enrollmentNumber?: string;
  timestamp: any;
  location: {
    lat: number;
    lng: number;
  } | null;
  sessionCode: string;
  studentId: string;
}

export interface Session {
  id: string;
  code: string;
  department: string;
  semester: string;
  subject: string;
  teacherId: string;
  isEnded: boolean;
  createdAt: any;
  expiresAt?: string; // ISO string for expiration time
  durationMinutes?: number;
}

export interface TimetableEntry {
  id: string;
  subject: string;
  day: string;
  startTime: string;
  endTime: string;
  room?: string;
  teacherId: string;
}
