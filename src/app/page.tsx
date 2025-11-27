import Image from "next/image";
import { AuthCard } from "@/components/auth/auth-card";
import { Globe } from "lucide-react";

export default function Home() {
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center p-4">
      <Image
        src="https://picsum.photos/seed/classroom/1920/1080"
        alt="Futuristic classroom"
        fill
        className="object-cover -z-10 brightness-50"
        data-ai-hint="futuristic classroom"
      />
       <div className="absolute top-8 left-8 flex items-center gap-2 text-xl font-bold text-primary-foreground">
          <Globe className="h-8 w-8" />
          <h1 className="font-headline text-white">AttendEase</h1>
        </div>
      <div className="w-full max-w-md">
        <AuthCard />
      </div>
       <footer className="absolute bottom-4 text-center text-sm text-gray-300">
          <p>&copy; {new Date().getFullYear()} AttendEase. All rights reserved.</p>
        </footer>
    </main>
  );
}
