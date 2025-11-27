"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AttendanceTable } from "./attendance-table";
import { Clapperboard, Copy, X, PlusCircle,ChevronDown, ChevronUp } from "lucide-react";
import type { User, AttendanceRecord, Session } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";


interface TeacherDashboardProps {
  user: User;
}

export function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [attendees, setAttendees] = useState<AttendanceRecord[]>([]);
  const [selectedSessionCode, setSelectedSessionCode] = useState<string | null>(null);
  
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  
  const { toast } = useToast();
  
  // Load sessions for the current teacher on mount
  useEffect(() => {
    const allSessionsString = localStorage.getItem("active_sessions_list");
    if (allSessionsString) {
      const allSessions: Session[] = JSON.parse(allSessionsString);
      const teacherSessions = allSessions.filter(s => s.teacherId === user.id);
      setActiveSessions(teacherSessions);
    }
  }, [user.id]);

  // Fetch attendees for the selected session
  useEffect(() => {
    if (!selectedSessionCode) {
        setAttendees([]);
        return;
    };

    const interval = setInterval(() => {
      const recordsString = localStorage.getItem("attendance_records");
      if (recordsString) {
        const allRecords: AttendanceRecord[] = JSON.parse(recordsString).map((r: any) => ({...r, timestamp: new Date(r.timestamp)}));
        const sessionRecords = allRecords.filter(r => r.sessionCode === selectedSessionCode);
        setAttendees(sessionRecords.sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()));
      }
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [selectedSessionCode]);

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
    const newSession: Session = { code, department, semester, subject, teacherId: user.id };
    
    const updatedSessions = [...activeSessions, newSession];
    setActiveSessions(updatedSessions);

    // Save all sessions to localStorage
    const allSessionsString = localStorage.getItem("active_sessions_list");
    const allSessions: Session[] = allSessionsString ? JSON.parse(allSessionsString) : [];
    const otherTeacherSessions = allSessions.filter(s => s.teacherId !== user.id);
    localStorage.setItem("active_sessions_list", JSON.stringify([...otherTeacherSessions, ...updatedSessions]));

    // Reset form
    setDepartment("");
    setSemester("");
    setSubject("");

    toast({
      title: "Session Created!",
      description: `New session for ${subject} is live.`,
    });
  };

  const endSession = (codeToEnd: string) => {
    const updatedSessions = activeSessions.filter(s => s.code !== codeToEnd);
    setActiveSessions(updatedSessions);

    if (selectedSessionCode === codeToEnd) {
        setSelectedSessionCode(null);
    }

    // Update localStorage for all sessions
    const allSessionsString = localStorage.getItem("active_sessions_list");
    if (allSessionsString) {
      const allSessions: Session[] = JSON.parse(allSessionsString);
      const remainingSessions = allSessions.filter(s => s.code !== codeToEnd);
      localStorage.setItem("active_sessions_list", JSON.stringify(remainingSessions));
    }
    
    toast({
      title: "Session Ended",
      description: "The attendance session has been closed.",
    });
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Copied!", description: "Session code copied to clipboard." });
  };

  return (
    <div className="container mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.name}</h1>
          <p className="text-muted-foreground">Manage your attendance sessions below.</p>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column for creating and listing sessions */}
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><PlusCircle/> Create New Session</CardTitle>
                    <CardDescription>Fill out the details to start a new session.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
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
                    <Button onClick={handleCreateSession} className="w-full">
                        <Clapperboard className="mr-2 h-5 w-5" />
                        Start New Session
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Active Sessions ({activeSessions.length})</CardTitle>
                    <CardDescription>Click a session to view details and attendees.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    {activeSessions.length > 0 ? (
                        activeSessions.map(session => (
                            <Button
                                key={session.code}
                                variant={selectedSessionCode === session.code ? "secondary" : "ghost"}
                                className="w-full justify-start h-auto py-2 text-left"
                                onClick={() => setSelectedSessionCode(session.code)}
                            >
                                <div>
                                    <p className="font-bold">{session.subject}</p>
                                    <p className="text-sm text-muted-foreground">{session.department} - Sem {session.semester}</p>
                                </div>
                            </Button>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No active sessions.</p>
                    )}
                </CardContent>
            </Card>
        </div>

        {/* Right column for attendance table and details */}
        <div className="lg:col-span-2">
            {selectedSessionCode ? (
                <>
                    <Collapsible defaultOpen className="mb-6">
                        <CollapsibleTrigger asChild>
                            <Button variant="outline" className="w-full justify-between mb-2">
                               <span>Session Details & QR Code</span>
                               <ChevronDown className="h-4 w-4" />
                           </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                             <Card className="mb-6">
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Session Details</CardTitle>
                                     <Button onClick={() => endSession(selectedSessionCode)} variant="destructive">
                                        <X className="mr-2 h-4 w-4" /> End Session
                                    </Button>
                                </CardHeader>
                                <CardContent className="flex flex-col sm:flex-row items-center gap-6">
                                    <div className="flex-1 space-y-4">
                                        <div className="text-sm w-full space-y-2 rounded-lg bg-muted p-4">
                                            <p><strong>Department:</strong> {activeSessions.find(s => s.code === selectedSessionCode)?.department}</p>
                                            <p><strong>Semester:</strong> {activeSessions.find(s => s.code === selectedSessionCode)?.semester}</p>
                                            <p><strong>Subject:</strong> {activeSessions.find(s => s.code === selectedSessionCode)?.subject}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-2xl font-bold tracking-widest bg-muted px-4 py-2 rounded-lg font-mono">
                                                {selectedSessionCode}
                                            </p>
                                            <Button variant="ghost" size="icon" onClick={() => copyCode(selectedSessionCode)}>
                                                <Copy className="h-5 w-5" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <p className="text-muted-foreground">QR Code</p>
                                        <div className="p-2 bg-white rounded-lg border">
                                            <Image
                                            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${selectedSessionCode}&qzone=1`}
                                            alt="Session QR Code"
                                            width={200}
                                            height={200}
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </CollapsibleContent>
                    </Collapsible>
                    <AttendanceTable attendees={attendees} />
                </>
            ) : (
                <Card className="flex flex-col items-center justify-center h-full min-h-[400px]">
                    <CardHeader>
                        <CardTitle>No Session Selected</CardTitle>
                        <CardDescription>Create or select a session to view live attendance.</CardDescription>
                    </CardHeader>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
