"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users } from "lucide-react";
import { format } from "date-fns";
import type { AttendanceRecord } from "@/lib/types";

interface AttendanceTableProps {
  attendees: AttendanceRecord[];
}

export function AttendanceTable({ attendees }: AttendanceTableProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Live Attendance</CardTitle>
          <CardDescription>Students who have marked their attendance.</CardDescription>
        </div>
        <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <span className="text-2xl font-bold">{attendees.length}</span>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student Name</TableHead>
              <TableHead>Enrollment No.</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attendees.length > 0 ? (
              attendees.map((record) => (
                <TableRow key={record.id} className="animate-in fade-in-0 slide-in-from-top-4 duration-500">
                  <TableCell className="font-medium">{record.studentName}</TableCell>
                  <TableCell>{record.enrollmentNumber || "N/A"}</TableCell>
                  <TableCell>
                    {record.timestamp?.toDate ? format(record.timestamp.toDate(), "p") : "N/A"}
                  </TableCell>
                  <TableCell className="text-xs">
                    {record.location ? (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${record.location.lat},${record.location.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        <MapPin className="h-3 w-3" />
                        <span>
                            {record.location.lat.toFixed(4)}, {record.location.lng.toFixed(4)}
                        </span>
                      </a>
                    ) : (
                      "Not available"
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="default" className="bg-green-100 text-green-800">Verified</Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No students have checked in yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
