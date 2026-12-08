import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * Navy band at the top of every page (design system §5, "App header").
 * The "API logs" link moves to the page footer on phones.
 */
export function AppHeader() {
  return (
    <header className="on-dark bg-dots bg-navy-900 text-white">
      <div className="mx-auto flex h-16 max-w-[720px] items-center justify-between gap-4 px-4 md:max-w-[784px] md:px-8">
        <Link href="/" className="text-title text-[22px] text-white no-underline">
          Doers
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4">
          <Link
            href="/logs"
            className="hidden text-sm font-medium text-white decoration-orange-500 decoration-2 underline-offset-4 hover:underline sm:inline"
          >
            API logs
          </Link>
          <Button asChild variant="accent">
            <Link href="/tasks/new">New task</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}

export function AppFooter() {
  return (
    <footer className="text-caption mx-auto max-w-[720px] px-4 pb-10 text-muted-foreground md:max-w-[784px] md:px-8">
      <Link
        href="/logs"
        className="font-medium text-foreground decoration-orange-500 decoration-2 underline-offset-4 hover:underline sm:hidden"
      >
        API logs
      </Link>
      <p className="mt-2">All data in this app is fictitious and kept in memory.</p>
    </footer>
  );
}
