"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KeyRound, QrCode, MapPin, CheckCircle, Loader2 } from "lucide-react";
import type { User } from "@/lib/types";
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

  const handleMarkAttendance = async (method: "code" | "qr") => {
    if (method === 'code' && code.length !== 6) {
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
      toast({ title: "Getting your location..." });
      const userLocation = await getLocation();

      // Simulate API call
      await new Promise(res => setTimeout(res, 1500));

      console.log(`Attendance marked for ${user.name} via ${method} from`, userLocation);
      setAttendanceMarked(true);
      toast({
        title: "Success!",
        description: "Your attendance has been marked.",
        variant: "default",
        className: "bg-green-500 text-white"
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
                    <div className="text-sm text-muted-foreground">
                        <p>Latitude: {location.lat.toFixed(4)}</p>
                        <p>Longitude: {location.lng.toFixed(4)}</p>
                    </div>
                )}
                <Button onClick={resetState} className="mt-6">
                    Mark Again
                </Button>
            </CardContent>
        </Card>
    );
  }

  return (
    <div className="container mx-auto max-w-lg">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Hi, {user.name}</h1>
        <p className="text-muted-foreground">Ready to mark your attendance?</p>
      </div>

      <Card>
        <Tabs defaultValue="code" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="code">
              <KeyRound className="mr-2 h-4 w-4" />
              Enter Code
            </TabsTrigger>
            <TabsTrigger value="qr">
              <QrCode className="mr-2 h-4 w-4" />
              Scan QR
            </TabsTrigger>
          </TabsList>
          <TabsContent value="code">
            <CardHeader>
              <CardTitle>Join with Code</CardTitle>
              <CardDescription>Enter the 6-digit code provided by your teacher.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="text"
                placeholder="123456"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="text-center text-2xl h-14 font-mono tracking-[0.5em]"
                disabled={isProcessing}
              />
              <Button onClick={() => handleMarkAttendance('code')} className="w-full" disabled={isProcessing || code.length !== 6}>
                {isProcessing ? <Loader2 className="animate-spin" /> : <MapPin className="mr-2 h-4 w-4" />}
                Mark Attendance
              </Button>
            </CardContent>
          </TabsContent>
          <TabsContent value="qr">
             <CardHeader>
                <CardTitle>Join with QR Code</CardTitle>
                <CardDescription>Scan the QR code displayed by your teacher.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
                 <div className="w-full h-48 bg-muted rounded-lg flex items-center justify-center">
                    {isProcessing ? 
                        <Loader2 className="h-12 w-12 text-primary animate-spin" /> : 
                        <QrCode className="h-16 w-16 text-muted-foreground" />
                    }
                </div>
              <Button onClick={() => handleMarkAttendance('qr')} className="w-full" disabled={isProcessing}>
                {isProcessing ? <Loader2 className="animate-spin" /> : <QrCode className="mr-2 h-4 w-4" />}
                {isProcessing ? 'Processing...' : 'Simulate Scan & Mark Attendance'}
              </Button>
            </CardContent>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
