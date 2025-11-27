export interface User {
  id: string;
  name: string;
  email: string;
  role: "teacher" | "student";
}

export interface AttendanceRecord {
  id: string;
  studentName: string;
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
}
