import betterAuthLogo from "@/assets/better_auth_logo.png";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

const TECH_STACK = [
  "Next.js 16",
  "React 19",
  "Better Auth",
  "Drizzle ORM",
  "PostgreSQL",
  "Tailwind CSS v4",
  "shadcn/ui",
  "TanStack Table",
  "nuqs",
];

export default function Home() {
  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-8 flex items-center justify-center gap-4">
          <div className="bg-muted/50 flex size-20 items-center justify-center rounded-2xl border p-3 shadow-xs">
            <Image
              src={betterAuthLogo}
              alt="Auth Starter Logo"
              width={56}
              height={56}
              className="object-contain dark:invert"
              priority
            />
          </div>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Next.js Auth Starter Template
        </h1>
        <p className="text-muted-foreground mt-3 text-base text-balance sm:text-lg">
          Full-stack authentication &amp; dashboard starter template built with
          modern TypeScript tooling,{" "}
          <Link
            href="https://www.better-auth.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary font-medium hover:underline"
          >
            Better Auth
          </Link>
          , and Drizzle ORM.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {TECH_STACK.map((tech) => (
            <Badge key={tech} variant="secondary">
              {tech}
            </Badge>
          ))}
        </div>

        <div className="mx-auto mt-8 flex max-w-sm flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/sign-in">Sign In</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
