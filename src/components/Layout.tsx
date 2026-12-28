import { ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar
        mobileNavOpen={mobileNavOpen}
        setMobileNavOpen={setMobileNavOpen}
      />
      <div className="container max-w-screen-2xl flex-1 md:flex md:gap-8">
        <Sidebar />
        <main className="flex-1 min-w-0 py-8 md:py-10">
          {children}
          <Separator className="mt-16 mb-6" />
          <footer className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground pb-4">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-[10px]">
                MIT
              </Badge>
              <span>kalki-ui-store — Zero-dependency React state management</span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="link" size="sm" asChild className="h-auto p-1 text-xs">
                <Link to="/getting-started">Get Started</Link>
              </Button>
              <Button variant="link" size="sm" asChild className="h-auto p-1 text-xs">
                <Link to="/api">API</Link>
              </Button>
              <Button variant="link" size="sm" asChild className="h-auto p-1 text-xs">
                <Link to="/examples">Examples</Link>
              </Button>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default Layout;
