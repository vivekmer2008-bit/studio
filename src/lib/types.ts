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
}
