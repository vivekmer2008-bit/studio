"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AttendanceTable } from "./attendance-table";
import { Clapperboard, Copy, QrCode, X } from "lucide-react";
import type { User, AttendanceRecord } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const mockStudentNames = ["Alice Johnson", "Bob Williams", "Charlie Brown", "Diana Miller", "Ethan Davis", "Fiona Garcia"];

interface TeacherDashboardProps {
  user: User;
}

interface SessionDetails {
  department: string;
  semester: string;
  subject: string;
}

export function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionCode, setSessionCode] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [showSessionDialog, setShowSessionDialog] = useState(false);
  const [attendees, setAttendees] = useState<AttendanceRecord[]>([]);
  const [sessionDetails, setSessionDetails] = useState<SessionDetails | null>(null);
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  const [showCreateSessionDialog, setShowCreateSessionDialog] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (sessionActive) {
      // Simulate students joining every few seconds
      interval = setInterval(() => {
        setAttendees((prev) => {
          if (prev.length >= mockStudentNames.length) {
            clearInterval(interval);
            return prev;
          }
          const newStudentName = mockStudentNames[prev.length];
          const newAttendee: AttendanceRecord = {
            id: `att-${Date.now()}`,
            studentName: newStudentName,
            timestamp: new Date(),
            location: {
              lat: 40.7128 + (Math.random() - 0.5) * 0.01,
              lng: -74.0060 + (Math.random() - 0.5) * 0.01,
            },
          };
          return [newAttendee, ...prev];
        });
      }, 5000);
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

    setSessionCode(code);
    setQrCodeUrl(url);
    setSessionDetails({ department, semester, subject });
    setSessionActive(true);
    setShowCreateSessionDialog(false); // Close the form dialog
    setShowSessionDialog(true); // Show the QR code dialog
    setAttendees([]);
  };

  const endSession = () => {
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
        {!sessionActive ? (
            <Dialog open={showCreateSessionDialog} onOpenChange={setShowCreateSessionDialog}>
              <DialogTrigger asChild>
                <Button size="lg">
                  <Clapperboard className="mr-2 h-5 w-5" />
                  Create New Session
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Create New Session</DialogTitle>
                  <DialogDescription>
                    Enter the details for your attendance session.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="department" className="text-right">
                      Department
                    </Label>
                    <Input id="department" value={department} onChange={(e) => setDepartment(e.target.value)} className="col-span-3" placeholder="e.g. Computer Science" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="semester" className="text-right">
                      Semester
                    </Label>
                    <Input id="semester" value={semester} onChange={(e) => setSemester(e.target.value)} className="col-span-3" placeholder="e.g. 5th" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="subject" className="text-right">
                      Subject
                    </Label>
                    <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="col-span-3" placeholder="e.g. Web Development" />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreateSession}>Create Session</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
        ) : (
          <Button onClick={endSession} variant="destructive" size="lg">
            <X className="mr-2 h-5 w-5" />
            End Session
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
                <div className="text-center text-sm w-full space-y-2">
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
        <Card className="text-center py-20">
          <CardHeader>
            <CardTitle className="text-2xl">No Active Session</CardTitle>
            <CardDescription>Create a new session to start taking attendance.</CardDescription>
          </CardHeader>
          <CardContent>
             <Dialog open={showCreateSessionDialog} onOpenChange={setShowCreateSessionDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Clapperboard className="mr-2 h-4 w-4" />
                  Start a Session
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Create New Session</DialogTitle>
                  <DialogDescription>
                    Enter the details for your attendance session.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="department-modal" className="text-right">
                      Department
                    </Label>
                    <Input id="department-modal" value={department} onChange={(e) => setDepartment(e.target.value)} className="col-span-3" placeholder="e.g. Computer Science" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="semester-modal" className="text-right">
                      Semester
                    </Label>
                    <Input id="semester-modal" value={semester} onChange={(e) => setSemester(e.target.value)} className="col-span-3" placeholder="e.g. 5th" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="subject-modal" className="text-right">
                      Subject
                    </Label>
                    <Input id="subject-modal" value={subject} onChange={(e) => setSubject(e.target.value)} className="col-span-3" placeholder="e.g. Web Development" />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreateSession}>Create Session</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}

      <Dialog open={showSessionDialog} onOpenChange={setShowSessionDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Session Created!</DialogTitle>
            <DialogDescription>
              Share this code or QR with your students for them to mark their attendance.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center gap-4 py-4">
            <p className="text-sm text-muted-foreground">6-Digit Code</p>
            <p className="text-5xl font-bold tracking-widest font-mono">{sessionCode}</p>
            <Button variant="outline" size="sm" onClick={copyCode}>
              <Copy className="mr-2 h-4 w-4" />
              Copy Code
            </Button>
            <div className="mt-4 p-4 bg-white rounded-lg border">
              {qrCodeUrl && <Image src={qrCodeUrl} alt="Session QR Code" width={256} height={256} />}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
