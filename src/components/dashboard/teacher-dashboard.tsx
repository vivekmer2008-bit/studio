"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AttendanceTable } from "./attendance-table";
import { 
  Clapperboard, 
  Copy, 
  X, 
  PlusCircle, 
  ChevronDown, 
  History, 
  Activity, 
  Clock, 
  Calendar as CalendarIcon,
  Trash2
} from "lucide-react";
import type { User, AttendanceRecord, Session, TimetableEntry } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface TeacherDashboardProps {
  user: User;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const HOURS = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
const MINUTES = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];
const PERIODS = ["AM", "PM"];

export function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [selectedSessionCode, setSelectedSessionCode] = useState<string | null>(null);
  
  // Create Session State
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  const [duration, setDuration] = useState("15");

  // Timetable Form State
  const [ttSubject, setTtSubject] = useState("");
  const [ttDay, setTtDay] = useState("");
  const [ttRoom, setTtRoom] = useState("");
  
  const [ttStartH, setTtStartH] = useState("09");
  const [ttStartM, setTtStartM] = useState("00");
  const [ttStartP, setTtStartP] = useState("AM");
  
  const [ttEndH, setTtEndH] = useState("10");
  const [ttEndM, setTtEndM] = useState("00");
  const [ttEndP, setTtEndP] = useState("AM");

  const { toast } = useToast();
  const [timeLeft, setTimeLeft] = useState<string | null>(null);

  useEffect(() => {
    const loadData = () => {
      const storedSessions = localStorage.getItem("app_sessions");
      const storedAttendance = localStorage.getItem("app_attendance");
      const storedTimetable = localStorage.getItem("app_timetable");
      
      const parsedSessions: Session[] = storedSessions ? JSON.parse(storedSessions) : [];
      const parsedTimetable: TimetableEntry[] = storedTimetable ? JSON.parse(storedTimetable) : [];
      
      const now = new Date();
      let updated = false;
      const checkedSessions = parsedSessions.map(s => {
        if (!s.isEnded && s.expiresAt && new Date(s.expiresAt) < now) {
          updated = true;
          return { ...s, isEnded: true };
        }
        return s;
      });

      if (updated) {
        localStorage.setItem("app_sessions", JSON.stringify(checkedSessions));
        setSessions(checkedSessions);
      } else {
        setSessions(parsedSessions);
      }
      
      if (storedAttendance) setAttendance(JSON.parse(storedAttendance));
      setTimetable(parsedTimetable.filter(t => t.teacherId === user.id));
    };

    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [user.id]);

  useEffect(() => {
    if (!selectedSessionCode) {
      setTimeLeft(null);
      return;
    }

    const timer = setInterval(() => {
      const session = sessions.find(s => s.code === selectedSessionCode);
      if (session && !session.isEnded && session.expiresAt) {
        const now = new Date().getTime();
        const expiry = new Date(session.expiresAt).getTime();
        const diff = expiry - now;

        if (diff <= 0) {
          setTimeLeft("Ended");
          clearInterval(timer);
        } else {
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diff % (1000 * 60)) / 1000);
          setTimeLeft(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
        }
      } else {
        setTimeLeft(null);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedSessionCode, sessions]);

  const allTeacherSessions = sessions.filter(s => s.teacherId === user.id);
  const activeSessions = allTeacherSessions.filter(s => !s.isEnded);
  const historySessions = allTeacherSessions.filter(s => s.isEnded);
  const attendees = attendance.filter(a => a.sessionCode === selectedSessionCode);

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
    const durationMinutes = parseInt(duration);
    const expiresAt = new Date(new Date().getTime() + durationMinutes * 60000).toISOString();
    
    const newSession: Session = {
      id: Math.random().toString(36).substring(2, 9),
      code,
      department,
      semester,
      subject,
      teacherId: user.id,
      isEnded: false,
      createdAt: { toDate: () => new Date() },
      expiresAt,
      durationMinutes,
    };

    const updatedSessions = [newSession, ...sessions];
    localStorage.setItem("app_sessions", JSON.stringify(updatedSessions));
    setSessions(updatedSessions);

    setDepartment("");
    setSemester("");
    setSubject("");
    setSelectedSessionCode(code);

    toast({
      title: "Session Created!",
      description: `New session for ${subject} is live for ${durationMinutes} minutes.`,
    });
  };

  const endSession = (sessionCode: string) => {
    const updatedSessions = sessions.map(s => 
      s.code === sessionCode ? { ...s, isEnded: true } : s
    );
    localStorage.setItem("app_sessions", JSON.stringify(updatedSessions));
    setSessions(updatedSessions);
    toast({
      title: "Session Ended",
      description: "The attendance session has been moved to history.",
    });
  };

  const handleAddTimetableEntry = () => {
    if (!ttSubject || !ttDay) {
      toast({
        title: "Missing Information",
        description: "Please fill out subject and day for the timetable.",
        variant: "destructive",
      });
      return;
    }

    const startTime = `${ttStartH}:${ttStartM} ${ttStartP}`;
    const endTime = `${ttEndH}:${ttEndM} ${ttEndP}`;

    const newEntry: TimetableEntry = {
      id: Math.random().toString(36).substring(2, 9),
      subject: ttSubject,
      day: ttDay,
      startTime,
      endTime,
      room: ttRoom,
      teacherId: user.id,
    };

    const updatedTimetable = [...timetable, newEntry];
    localStorage.setItem("app_timetable", JSON.stringify(updatedTimetable));
    setTimetable(updatedTimetable);

    setTtSubject("");
    setTtDay("");
    setTtRoom("");

    toast({ title: "Timetable Updated", description: "Class added to your schedule." });
  };

  const removeTimetableEntry = (id: string) => {
    const updated = timetable.filter(t => t.id !== id);
    localStorage.setItem("app_timetable", JSON.stringify(updated));
    setTimetable(updated);
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Copied!", description: "Session code copied to clipboard." });
  };

  const currentSession = sessions.find(s => s.code === selectedSessionCode);

  return (
    <div className="container mx-auto">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome, {user.name}</h1>
            <p className="text-slate-500">Manage your classes and track attendance history.</p>
          </div>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
            <Card className="border-slate-200">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-800"><PlusCircle className="h-5 w-5 text-indigo-500"/> Create Session</CardTitle>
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
                    <div className="grid gap-2">
                        <Label>Duration (Minutes)</Label>
                        <Select value={duration} onValueChange={setDuration}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select duration" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5">5 Minutes</SelectItem>
                            <SelectItem value="10">10 Minutes</SelectItem>
                            <SelectItem value="15">15 Minutes</SelectItem>
                            <SelectItem value="30">30 Minutes</SelectItem>
                            <SelectItem value="60">1 Hour</SelectItem>
                          </SelectContent>
                        </Select>
                    </div>
                    <Button onClick={handleCreateSession} className="w-full bg-indigo-600 hover:bg-indigo-700">
                        <Clapperboard className="mr-2 h-5 w-5" />
                        Start Session
                    </Button>
                </CardContent>
            </Card>

            <Tabs defaultValue="active" className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-slate-100 p-1">
                    <TabsTrigger value="active" className="data-[state=active]:bg-white">
                        <Activity className="mr-2 h-4 w-4" /> Active
                    </TabsTrigger>
                    <TabsTrigger value="history" className="data-[state=active]:bg-white">
                        <History className="mr-2 h-4 w-4" /> History
                    </TabsTrigger>
                    <TabsTrigger value="timetable" className="data-[state=active]:bg-white">
                        <CalendarIcon className="mr-2 h-4 w-4" /> Schedule
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="active" className="mt-4">
                    <Card className="border-slate-200">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium">Ongoing Classes</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {activeSessions.length > 0 ? (
                                activeSessions.map(session => (
                                    <button
                                        key={session.id}
                                        className={`w-full text-left px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors ${selectedSessionCode === session.code ? "bg-indigo-50" : ""}`}
                                        onClick={() => setSelectedSessionCode(session.code)}
                                    >
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <p className="font-semibold text-sm text-slate-900">{session.subject}</p>
                                            <p className="text-xs text-slate-500">{session.department} • Sem {session.semester}</p>
                                          </div>
                                          <div className="text-[10px] font-mono bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                                            Live
                                          </div>
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400 text-center py-6 italic">No active sessions.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="history" className="mt-4">
                    <Card className="border-slate-200">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium">Past Classes</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0 max-h-[400px] overflow-y-auto">
                            {historySessions.length > 0 ? (
                                historySessions.map(session => (
                                    <button
                                        key={session.id}
                                        className={`w-full text-left px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors ${selectedSessionCode === session.code ? "bg-slate-100" : ""}`}
                                        onClick={() => setSelectedSessionCode(session.code)}
                                    >
                                        <p className="font-semibold text-sm text-slate-900">{session.subject}</p>
                                        <p className="text-xs text-slate-500">
                                          {session.createdAt?.toDate ? session.createdAt.toDate().toLocaleDateString() : 'N/A'} • {session.department}
                                        </p>
                                    </button>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400 text-center py-6 italic">No history found.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="timetable" className="mt-4">
                    <Card className="border-slate-200">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium">Add to Timetable</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Subject Name</Label>
                                <Input placeholder="e.g. Physics" value={ttSubject} onChange={e => setTtSubject(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Day of Week</Label>
                                <Select value={ttDay} onValueChange={setTtDay}>
                                    <SelectTrigger><SelectValue placeholder="Select Day" /></SelectTrigger>
                                    <SelectContent>
                                        {DAYS.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div className="grid gap-3">
                                <Label>Start Time</Label>
                                <div className="flex gap-2">
                                    <Select value={ttStartH} onValueChange={setTtStartH}>
                                        <SelectTrigger className="w-[70px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{HOURS.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                                    </Select>
                                    <Select value={ttStartM} onValueChange={setTtStartM}>
                                        <SelectTrigger className="w-[70px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{MINUTES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                                    </Select>
                                    <Select value={ttStartP} onValueChange={setTtStartP}>
                                        <SelectTrigger className="w-[80px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{PERIODS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid gap-3">
                                <Label>End Time</Label>
                                <div className="flex gap-2">
                                    <Select value={ttEndH} onValueChange={setTtEndH}>
                                        <SelectTrigger className="w-[70px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{HOURS.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                                    </Select>
                                    <Select value={ttEndM} onValueChange={setTtEndM}>
                                        <SelectTrigger className="w-[70px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{MINUTES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                                    </Select>
                                    <Select value={ttEndP} onValueChange={setTtEndP}>
                                        <SelectTrigger className="w-[80px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{PERIODS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Room / Location</Label>
                                <Input placeholder="Room 402 (Optional)" value={ttRoom} onChange={e => setTtRoom(e.target.value)} />
                            </div>
                            <Button size="sm" className="w-full bg-slate-800 hover:bg-slate-900" onClick={handleAddTimetableEntry}>Add Entry</Button>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>

        <div className="lg:col-span-2">
            <Tabs defaultValue="session" className="w-full">
                <TabsList className="mb-4 bg-slate-100 p-1">
                    <TabsTrigger value="session" className="data-[state=active]:bg-white">Session View</TabsTrigger>
                    <TabsTrigger value="full-timetable" className="data-[state=active]:bg-white">Full Timetable</TabsTrigger>
                </TabsList>
                
                <TabsContent value="session">
                    {selectedSessionCode ? (
                        <>
                            <Collapsible defaultOpen className="mb-6">
                                <CollapsibleTrigger asChild>
                                     <Button variant="outline" className="w-full justify-between mb-2 border-slate-200">
                                        <span className="flex items-center gap-2">
                                            {currentSession?.isEnded ? <History className="h-4 w-4 text-slate-400"/> : <Activity className="h-4 w-4 text-green-500 animate-pulse"/>}
                                            {currentSession?.isEnded ? "Archived Session" : "Active Session"} - {currentSession?.code}
                                        </span>
                                        <ChevronDown className="h-4 w-4" />
                                    </Button>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                     <Card className="border-indigo-100 bg-indigo-50/30">
                                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                                            <div>
                                                <CardTitle className="text-slate-900">{currentSession?.subject}</CardTitle>
                                                <CardDescription className="text-slate-500">{currentSession?.department} - Semester {currentSession?.semester}</CardDescription>
                                            </div>
                                            {!currentSession?.isEnded && (
                                                <div className="flex items-center gap-2">
                                                    {timeLeft && (
                                                      <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-mono font-bold">
                                                        <Clock className="h-3 w-3" />
                                                        {timeLeft}
                                                      </div>
                                                    )}
                                                    <Button onClick={() => endSession(selectedSessionCode)} variant="destructive" size="sm">
                                                        <X className="mr-2 h-4 w-4" /> End Session
                                                    </Button>
                                                </div>
                                            )}
                                        </CardHeader>
                                        <CardContent className="flex flex-col sm:flex-row items-center gap-6">
                                            <div className="flex-1 space-y-4">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-2xl font-bold tracking-widest bg-white border border-slate-200 px-4 py-2 rounded-lg font-mono text-slate-800 shadow-sm">
                                                        {selectedSessionCode}
                                                    </p>
                                                    <Button variant="ghost" size="icon" onClick={() => copyCode(selectedSessionCode)}>
                                                        <Copy className="h-5 w-5 text-indigo-500" />
                                                    </Button>
                                                </div>
                                                <div className="space-y-1">
                                                  <p className="text-xs text-slate-500">
                                                    Created: {currentSession?.createdAt?.toDate ? currentSession.createdAt.toDate().toLocaleString() : 'N/A'}
                                                  </p>
                                                  {currentSession?.expiresAt && (
                                                    <p className="text-xs text-slate-500">
                                                      Ends at: {new Date(currentSession.expiresAt).toLocaleTimeString()}
                                                    </p>
                                                  )}
                                                </div>
                                            </div>
                                            {!currentSession?.isEnded && (
                                                <div className="flex flex-col items-center justify-center gap-2">
                                                    <div className="p-2 bg-white rounded-xl border border-indigo-100 shadow-sm">
                                                        <Image
                                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${selectedSessionCode}&qzone=1`}
                                                        alt="Session QR Code"
                                                        width={140}
                                                        height={140}
                                                        unoptimized
                                                        className="rounded-lg"
                                                        />
                                                    </div>
                                                    <p className="text-[10px] text-indigo-400 font-semibold uppercase tracking-widest">Scan to Join</p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                </CollapsibleContent>
                            </Collapsible>
                            <AttendanceTable attendees={attendees || []} />
                        </>
                    ) : (
                        <Card className="flex flex-col items-center justify-center h-full min-h-[400px] border-dashed border-slate-300 bg-slate-50/50">
                            <div className="text-center p-6">
                                <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Activity className="h-8 w-8 text-slate-300" />
                                </div>
                                <CardTitle className="text-slate-400 font-medium">No Session Selected</CardTitle>
                                <CardDescription className="text-slate-400">Select an active session to track live data or view history.</CardDescription>
                            </div>
                        </Card>
                    )}
                </TabsContent>

                <TabsContent value="full-timetable">
                    <Card className="border-slate-200">
                        <CardHeader>
                            <CardTitle className="text-slate-800">Weekly Schedule</CardTitle>
                            <CardDescription>Your planned classes for the week.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {timetable.length > 0 ? (
                                <Table>
                                    <TableHeader className="bg-slate-50">
                                        <TableRow>
                                            <TableHead className="font-bold text-slate-700">Day</TableHead>
                                            <TableHead className="font-bold text-slate-700">Subject</TableHead>
                                            <TableHead className="font-bold text-slate-700">Time</TableHead>
                                            <TableHead className="font-bold text-slate-700">Room</TableHead>
                                            <TableHead className="text-right font-bold text-slate-700">Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {timetable
                                            .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day))
                                            .map((entry) => (
                                            <TableRow key={entry.id} className="hover:bg-slate-50 transition-colors">
                                                <TableCell className="font-semibold text-slate-700">{entry.day}</TableCell>
                                                <TableCell className="text-indigo-600 font-medium">{entry.subject}</TableCell>
                                                <TableCell className="font-mono text-xs">{entry.startTime} - {entry.endTime}</TableCell>
                                                <TableCell className="text-slate-500">{entry.room || "N/A"}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="icon" onClick={() => removeTimetableEntry(entry.id)}>
                                                        <Trash2 className="h-4 w-4 text-red-400" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className="text-center py-12">
                                    <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CalendarIcon className="h-10 w-10 text-slate-200" />
                                    </div>
                                    <p className="text-slate-400 italic">Your timetable is empty. Add entries from the Schedule tab.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
      </div>
    </div>
  );
}
