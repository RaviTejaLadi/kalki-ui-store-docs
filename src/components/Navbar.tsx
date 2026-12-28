import { Link, useLocation } from "react-router-dom";
import { Github, Layers, Menu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SidebarNav } from "./Sidebar";
import { ThemeToggle } from "./ThemeToggle";

interface NavbarProps {
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
}

const topLinks = [
  { label: "Docs", href: "/getting-started" },
  { label: "Concepts", href: "/core-concepts" },
  { label: "Comparison", href: "/comparison" },
  { label: "API", href: "/api" },
  { label: "Examples", href: "/examples" },
];

function Navbar({ mobileNavOpen, setMobileNavOpen }: NavbarProps) {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-14 max-w-screen-2xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="md:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5" />
                kalki-ui-store
              </SheetTitle>
              <SheetDescription className="mt-1">
                React state management documentation
              </SheetDescription>
              <Separator className="my-4" />
              <SidebarNav onNavigate={() => setMobileNavOpen(false)} />
            </SheetContent>
          </Sheet>

          <Link to="/" className="flex items-center gap-2 font-semibold">
            <Layers className="h-5 w-5" />
            <span className="tracking-tight">kalki-ui-store</span>
          </Link>
          <Badge variant="secondary" className="hidden sm:inline-flex font-mono text-[11px]">
            v1.0.0
          </Badge>

          <Separator orientation="vertical" className="mx-1 hidden h-5 md:block" />

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {topLinks.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Button
                  key={item.href}
                  variant={isActive ? "secondary" : "ghost"}
                  size="sm"
                  asChild
                >
                  <Link to={item.href}>{item.label}</Link>
                </Button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" size="sm" asChild className="gap-2">
            <a
              href="https://github.com/RaviTejaLadi/kalki-ui-store"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="h-4 w-4" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
