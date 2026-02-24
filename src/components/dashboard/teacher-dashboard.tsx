"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AttendanceTable } from "./attendance-table";
import { Clapperboard, Copy, X, PlusCircle, ChevronDown, History, Activity } from "lucide-react";
import type { User, AttendanceRecord, Session } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TeacherDashboardProps {
  user: User;
}

export function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [historySessions, setHistorySessions] = useState<Session[]>([]);
  const [attendees, setAttendees] = useState<AttendanceRecord[]>([]);
  const [selectedSessionCode, setSelectedSessionCode] = useState<string | null>(null);
  
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  
  const { toast } = useToast();
  
  const loadSessions = () => {
    const allSessionsString = localStorage.getItem("active_sessions_list");
    if (allSessionsString) {
      const allSessions: Session[] = JSON.parse(allSessionsString);
      const teacherSessions = allSessions.filter(s => s.teacherId === user.id);
      setActiveSessions(teacherSessions.filter(s => !s.isEnded));
      setHistorySessions(teacherSessions.filter(s => s.isEnded).sort((a, b) => 
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      ));
    }
  };

  useEffect(() => {
    loadSessions();
  }, [user.id]);

  useEffect(() => {
    if (!selectedSessionCode) {
        setAttendees([]);
        return;
    };

    const fetchRecords = () => {
      const recordsString = localStorage.getItem("attendance_records");
      if (recordsString) {
        const allRecords: AttendanceRecord[] = JSON.parse(recordsString);
        const sessionRecords = allRecords.filter(r => r.sessionCode === selectedSessionCode);
        setAttendees(sessionRecords.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
      }
    };

    fetchRecords();
    const interval = setInterval(fetchRecords, 3000); 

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
    const newSession: Session = { 
      code, 
      department, 
      semester, 
      subject, 
      teacherId: user.id,
      isEnded: false,
      createdAt: new Date().toISOString()
    };
    
    const allSessionsString = localStorage.getItem("active_sessions_list");
    const allSessions: Session[] = allSessionsString ? JSON.parse(allSessionsString) : [];
    const updatedAllSessions = [...allSessions, newSession];
    localStorage.setItem("active_sessions_list", JSON.stringify(updatedAllSessions));

    setDepartment("");
    setSemester("");
    setSubject("");
    loadSessions();
    setSelectedSessionCode(code);

    toast({
      title: "Session Created!",
      description: `New session for ${subject} is live.`,
    });
  };

  const endSession = (codeToEnd: string) => {
    const allSessionsString = localStorage.getItem("active_sessions_list");
    if (allSessionsString) {
      const allSessions: Session[] = JSON.parse(allSessionsString);
      const updatedSessions = allSessions.map(s => 
        s.code === codeToEnd ? { ...s, isEnded: true } : s
      );
      localStorage.setItem("active_sessions_list", JSON.stringify(updatedSessions));
    }
    
    loadSessions();
    toast({
      title: "Session Ended",
      description: "The attendance session has been moved to history.",
    });
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Copied!", description: "Session code copied to clipboard." });
  };

  const currentSession = [...activeSessions, ...historySessions].find(s => s.code === selectedSessionCode);

  return (
    <div className="container mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.name}</h1>
          <p className="text-muted-foreground">Manage and track attendance history for your classes.</p>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><PlusCircle className="h-5 w-5"/> Create Session</CardTitle>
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
                        Start Session
                    </Button>
                </CardContent>
            </Card>

            <Tabs defaultValue="active" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="active">
                        <Activity className="mr-2 h-4 w-4" /> Active
                    </TabsTrigger>
                    <TabsTrigger value="history">
                        <History className="mr-2 h-4 w-4" /> History
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="active" className="mt-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium">Ongoing Classes</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {activeSessions.length > 0 ? (
                                activeSessions.map(session => (
                                    <button
                                        key={session.code}
                                        className={`w-full text-left px-4 py-3 border-b last:border-0 hover:bg-muted/50 transition-colors ${selectedSessionCode === session.code ? "bg-muted" : ""}`}
                                        onClick={() => setSelectedSessionCode(session.code)}
                                    >
                                        <p className="font-semibold text-sm">{session.subject}</p>
                                        <p className="text-xs text-muted-foreground">{session.department} • Sem {session.semester}</p>
                                    </button>
                                ))
                            ) : (
                                <p className="text-xs text-muted-foreground text-center py-6">No active sessions.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="history" className="mt-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium">Past Classes</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0 max-h-[400px] overflow-y-auto">
                            {historySessions.length > 0 ? (
                                historySessions.map(session => (
                                    <button
                                        key={session.code}
                                        className={`w-full text-left px-4 py-3 border-b last:border-0 hover:bg-muted/50 transition-colors ${selectedSessionCode === session.code ? "bg-muted" : ""}`}
                                        onClick={() => setSelectedSessionCode(session.code)}
                                    >
                                        <p className="font-semibold text-sm">{session.subject}</p>
                                        <p className="text-xs text-muted-foreground">{new Date(session.createdAt || '').toLocaleDateString()} • {session.department}</p>
                                    </button>
                                ))
                            ) : (
                                <p className="text-xs text-muted-foreground text-center py-6">No history found.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>

        <div className="lg:col-span-2">
            {selectedSessionCode ? (
                <>
                    <Collapsible defaultOpen className="mb-6">
                        <CollapsibleTrigger asChild>
                             <Button variant="outline" className="w-full justify-between mb-2">
                                <span className="flex items-center gap-2">
                                    {currentSession?.isEnded ? <History className="h-4 w-4 text-muted-foreground"/> : <Activity className="h-4 w-4 text-green-500 animate-pulse"/>}
                                    {currentSession?.isEnded ? "Archived Session" : "Active Session"} - {currentSession?.code}
                                </span>
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                             <Card>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <div>
                                        <CardTitle>{currentSession?.subject}</CardTitle>
                                        <CardDescription>{currentSession?.department} - Semester {currentSession?.semester}</CardDescription>
                                    </div>
                                    {!currentSession?.isEnded && (
                                        <Button onClick={() => endSession(selectedSessionCode)} variant="destructive" size="sm">
                                            <X className="mr-2 h-4 w-4" /> End Session
                                        </Button>
                                    )}
                                </CardHeader>
                                <CardContent className="flex flex-col sm:flex-row items-center gap-6">
                                    <div className="flex-1 space-y-4">
                                        <div className="flex items-center gap-2">
                                            <p className="text-2xl font-bold tracking-widest bg-muted px-4 py-2 rounded-lg font-mono">
                                                {selectedSessionCode}
                                            </p>
                                            <Button variant="ghost" size="icon" onClick={() => copyCode(selectedSessionCode)}>
                                                <Copy className="h-5 w-5" />
                                            </Button>
                                        </div>
                                        {currentSession?.isEnded && (
                                             <p className="text-xs text-muted-foreground">This session ended on {new Date(currentSession.createdAt || '').toLocaleString()}</p>
                                        )}
                                    </div>
                                    {!currentSession?.isEnded && (
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="p-2 bg-white rounded-lg border">
                                                <Image
                                                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${selectedSessionCode}&qzone=1`}
                                                alt="Session QR Code"
                                                width={150}
                                                height={150}
                                                />
                                            </div>
                                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Scan to Join</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </CollapsibleContent>
                    </Collapsible>
                    <AttendanceTable attendees={attendees} />
                </>
            ) : (
                <Card className="flex flex-col items-center justify-center h-full min-h-[400px] border-dashed">
                    <div className="text-center p-6">
                        <Activity className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
                        <CardTitle className="text-muted-foreground">No Session Selected</CardTitle>
                        <CardDescription>Select an active session to track live data or view history.</CardDescription>
                    </div>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
