import { AuthCard } from "@/components/auth/auth-card";
import { Globe } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4">
       <div className="absolute top-8 left-8 flex items-center gap-2 text-xl font-bold text-primary">
          <Globe className="h-8 w-8" />
          <h1 className="font-headline">AttendEase</h1>
        </div>
      <div className="w-full max-w-md">
        <AuthCard />
      </div>
       <footer className="absolute bottom-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} AttendEase. All rights reserved.</p>
        </footer>
    </main>
  );
}
