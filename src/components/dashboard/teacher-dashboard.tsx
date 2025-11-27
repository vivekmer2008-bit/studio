"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AttendanceTable } from "./attendance-table";
import { Clapperboard, Copy, X } from "lucide-react";
import type { User, AttendanceRecord, Session } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

interface TeacherDashboardProps {
  user: User;
}

export function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionCode, setSessionCode] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [attendees, setAttendees] = useState<AttendanceRecord[]>([]);
  const [sessionDetails, setSessionDetails] = useState<Omit<Session, 'code'> | null>(null);
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  
  const { toast } = useToast();
  
  useEffect(() => {
    // Check for an existing session when the component mounts
    const activeSession = localStorage.getItem("active_session");
    if (activeSession) {
      const session: Session = JSON.parse(activeSession);
      setSessionCode(session.code);
      setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${session.code}&qzone=1&color=102-102-102&bgcolor=225-245-254`);
      setSessionDetails({ department: session.department, semester: session.semester, subject: session.subject });
      setSessionActive(true);
    }
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (sessionActive) {
      // Periodically check for new attendance records
      interval = setInterval(() => {
        const records = localStorage.getItem("attendance_records");
        if (records) {
          const parsedRecords: AttendanceRecord[] = JSON.parse(records).map((r: any) => ({...r, timestamp: new Date(r.timestamp)}));
           // Filter records for the current session code
           const activeSession = localStorage.getItem("active_session");
           if(activeSession){
            const currentSessionCode = JSON.parse(activeSession).code;
            const sessionRecords = parsedRecords.filter(r => r.sessionCode === currentSessionCode);
            setAttendees(sessionRecords.sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()));
           }
        }
      }, 2000); // Check every 2 seconds
    }
    return () => clearInterval(interval);
  }, [sessionActive]);

  const handleCreateSession = () => {
    if (!department || !semester || !subject) {
      toast({
        title: "Missing Information",
        description: "Please fill out all fields to create a session.",
        variant: "destructive",
      });
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${code}&qzone=1&color=102-102-102&bgcolor=225-245-254`;

    const newSession: Session = { code, department, semester, subject };
    localStorage.setItem("active_session", JSON.stringify(newSession));
    // Clear previous session's attendance
    localStorage.removeItem("attendance_records");


    setSessionCode(code);
    setQrCodeUrl(url);
    setSessionDetails({ department, semester, subject });
    setSessionActive(true);
    setAttendees([]);
     toast({
      title: "Session Created!",
      description: "Your new attendance session is live.",
    });
  };

  const endSession = () => {
    localStorage.removeItem("active_session");
    setSessionActive(false);
    setSessionCode("");
    setQrCodeUrl("");
    setSessionDetails(null);
    setDepartment("");
    setSemester("");
    setSubject("");
    toast({
      title: "Session Ended",
      description: "The attendance session has been closed.",
    });
  };

  const copyCode = () => {
    navigator.clipboard.writeText(sessionCode);
    toast({ title: "Copied!", description: "Session code copied to clipboard." });
  };

  return (
    <div className="container mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.name}</h1>
          <p className="text-muted-foreground">Here's what's happening today.</p>
        </div>
        {sessionActive && (
          <Button onClick={endSession} variant="destructive" size="lg">
            <X className="mr-2 h-5 w-5" />
            End Current Session
          </Button>
        )}
      </div>

      {sessionActive ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <AttendanceTable attendees={attendees} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Live Session Details</CardTitle>
              <CardDescription>Share this with your students to join.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
              {sessionDetails && (
                <div className="text-center text-sm w-full space-y-2 rounded-lg bg-muted p-4">
                    <p><strong>Department:</strong> {sessionDetails.department}</p>
                    <p><strong>Semester:</strong> {sessionDetails.semester}</p>
                    <p><strong>Subject:</strong> {sessionDetails.subject}</p>
                </div>
              )}
              <div className="flex flex-col items-center justify-center gap-4">
                 <p className="text-muted-foreground">6-Digit Code</p>
                <div className="flex items-center gap-2">
                  <p className="text-4xl font-bold tracking-widest bg-muted px-4 py-2 rounded-lg font-mono">
                    {sessionCode}
                  </p>
                  <Button variant="ghost" size="icon" onClick={copyCode}>
                    <Copy className="h-5 w-5" />
                  </Button>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center gap-2">
                 <p className="text-muted-foreground">QR Code</p>
                {qrCodeUrl && (
                  <div className="p-2 bg-white rounded-lg border">
                    <Image
                      src={qrCodeUrl}
                      alt="Session QR Code"
                      width={200}
                      height={200}
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="mx-auto max-w-2xl">
          <CardHeader>
            <CardTitle className="text-2xl">Create New Session</CardTitle>
            <CardDescription>
              Create a new session to start taking attendance. Fill out the details below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="department">Department</Label>
                <Input id="department" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Computer Science" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="semester">Semester</Label>
                <Input id="semester" value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="e.g. 5th" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Web Development" />
              </div>
              <Button onClick={handleCreateSession} size="lg">
                <Clapperboard className="mr-2 h-5 w-5" />
                Start New Session
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
