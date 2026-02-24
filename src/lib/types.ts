export interface User {
  id: string;
  name: string;
  email: string;
  role: "teacher" | "student";
  enrollmentNumber?: string;
}

export interface AttendanceRecord {
  id: string;
  studentName: string;
  enrollmentNumber?: string;
  timestamp: Date;
  location: {
    lat: number;
    lng: number;
  } | null;
  sessionCode: string;
}

export interface Session {
  code: string;
  department: string;
  semester: string;
  subject: string;
  teacherId: string;
  isEnded?: boolean;
  createdAt?: string;
}
