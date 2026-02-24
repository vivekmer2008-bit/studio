"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KeyRound, QrCode, MapPin, CheckCircle, Loader2 } from "lucide-react";
import type { User, AttendanceRecord, Session } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

interface StudentDashboardProps {
  user: User;
}

export function StudentDashboard({ user }: StudentDashboardProps) {
  const [code, setCode] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const { toast } = useToast();

  const getLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser."));
      } else {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const newLocation = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };
            setLocation(newLocation);
            resolve(newLocation);
          },
          () => {
            reject(new Error("Unable to retrieve your location. Please enable location services."));
          }
        );
      }
    });
  };

  const findActiveSessionByCode = (sessionCode: string): Session | undefined => {
    const allSessionsString = localStorage.getItem("active_sessions_list");
    if (!allSessionsString) return undefined;
    const allSessions: Session[] = JSON.parse(allSessionsString);
    // Only allow joining sessions that are NOT ended
    return allSessions.find(s => s.code === sessionCode && !s.isEnded);
  }

  const handleMarkAttendance = async (method: "code" | "qr") => {
    let sessionCode = code;
    if (method === 'qr') {
        toast({
            title: "Simulated Scan",
            description: "QR scanning is simulated. Please enter the 6-digit code to mark attendance.",
            variant: "default",
        });
        return;
    }

    if (method === 'code' && sessionCode.length !== 6) {
        toast({
            title: "Invalid Code",
            description: "Please enter a valid 6-digit code.",
            variant: "destructive"
        });
        return;
    }

    setIsProcessing(true);
    setAttendanceMarked(false);

    try {
      const activeSession = findActiveSessionByCode(sessionCode);
      if (!activeSession) {
        throw new Error("No active session found for this code. It may have ended or is incorrect.");
      }
      
      const existingRecordsString = localStorage.getItem("attendance_records");
      const existingRecords: AttendanceRecord[] = existingRecordsString ? JSON.parse(existingRecordsString) : [];
      
      const alreadyMarked = existingRecords.some(
        (record) => record.studentName === user.name && record.sessionCode === activeSession.code
      );

      if(alreadyMarked) {
          toast({
              title: "Already Marked",
              description: "You have already marked your attendance for this session.",
              variant: "default",
          });
          setAttendanceMarked(true);
          const existingRecord = existingRecords.find(r => r.studentName === user.name && r.sessionCode === activeSession.code);
          if (existingRecord?.location) {
            setLocation(existingRecord.location);
          }
          setIsProcessing(false);
          return;
      }

      toast({ title: "Getting your location..." });
      const userLocation = await getLocation();

      const newRecord: AttendanceRecord = {
        id: `att-${Date.now()}-${user.id}`,
        studentName: user.name,
        enrollmentNumber: user.enrollmentNumber,
        timestamp: new Date(),
        location: userLocation,
        sessionCode: activeSession.code,
      };

      const updatedRecords = [...existingRecords, newRecord];
      localStorage.setItem("attendance_records", JSON.stringify(updatedRecords));

      setAttendanceMarked(true);
      toast({
        title: "Success!",
        description: "Your attendance has been marked.",
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const resetState = () => {
    setAttendanceMarked(false);
    setCode("");
  };

  if (attendanceMarked) {
    return (
        <Card className="w-full max-w-md mx-auto text-center animate-in fade-in-50">
            <CardHeader>
                <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
                <CardTitle className="mt-4 text-2xl">Attendance Marked!</CardTitle>
                <CardDescription>You're all set. Your location has been recorded.</CardDescription>
            </CardHeader>
            <CardContent>
                {location && (
                    <div className="text-sm text-muted-foreground p-3 bg-muted rounded-md mb-4">
                        <p>📍 {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>
                    </div>
                )}
                <Button onClick={resetState} variant="outline" className="w-full">
                    Mark for Another Class
                </Button>
            </CardContent>
        </Card>
    );
  }

  return (
    <div className="container mx-auto max-w-lg">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Hi, {user.name}</h1>
        <p className="text-muted-foreground">Enter the session code to mark your presence.</p>
      </div>

      <Card>
        <Tabs defaultValue="code" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="code">
              <KeyRound className="mr-2 h-4 w-4" />
              Code
            </TabsTrigger>
            <TabsTrigger value="qr">
              <QrCode className="mr-2 h-4 w-4" />
              QR Scan
            </TabsTrigger>
          </TabsList>
          <TabsContent value="code">
            <CardHeader>
              <CardTitle>Enter 6-Digit Code</CardTitle>
              <CardDescription>Get the code from your teacher's screen.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="text"
                placeholder="000000"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="text-center text-3xl h-16 font-mono tracking-widest"
                disabled={isProcessing}
              />
              <Button onClick={() => handleMarkAttendance('code')} className="w-full h-12" disabled={isProcessing || code.length !== 6}>
                {isProcessing ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <MapPin className="mr-2 h-4 w-4" />}
                Confirm Presence
              </Button>
            </CardContent>
          </TabsContent>
          <TabsContent value="qr">
             <CardHeader>
                <CardTitle>Scan QR Code</CardTitle>
                <CardDescription>Point your camera at the teacher's screen.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
                 <div className="w-full aspect-square max-w-[240px] bg-muted rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-muted-foreground">
                    {isProcessing ? 
                        <Loader2 className="h-10 w-10 animate-spin" /> : 
                        <>
                            <QrCode className="h-16 w-16 mb-2 opacity-20" />
                            <p className="text-xs">Camera interface simulated</p>
                        </>
                    }
                </div>
              <Button onClick={() => handleMarkAttendance('qr')} className="w-full" disabled={isProcessing} variant="secondary">
                Simulate QR Scan
              </Button>
            </CardContent>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
