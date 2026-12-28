import { ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "kalki-ui/badge";
import { buttonVariants } from "kalki-ui/button";
import { DotSeparator } from "kalki-ui/dot-separator";
import { ScrollToTop } from "kalki-ui/scroll-to-top";
import { Text } from "kalki-ui/text";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        mobileNavOpen={mobileNavOpen}
        setMobileNavOpen={setMobileNavOpen}
      />
      <div className="container max-w-screen-2xl flex-1 md:flex md:gap-8">
        <Sidebar />
        <main className="min-w-0 flex-1 py-8 md:py-10">
          {children}
          <hr className="k-divider mt-16 mb-6" />
          <footer className="flex flex-col gap-3 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success" pill size="sm">
                MIT
              </Badge>
              <Text size="xs" variant="secondary">
                kalki-ui-store
              </Text>
              <DotSeparator />
              <Text size="xs" variant="secondary">
                Built with kalki-ui
              </Text>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <Link
                to="/getting-started"
                className={buttonVariants({ variant: "link", size: "xs" })}
              >
                Get Started
              </Link>
              <Link
                to="/comparison"
                className={buttonVariants({ variant: "link", size: "xs" })}
              >
                Comparison
              </Link>
              <Link
                to="/api"
                className={buttonVariants({ variant: "link", size: "xs" })}
              >
                API
              </Link>
              <Link
                to="/examples"
                className={buttonVariants({ variant: "link", size: "xs" })}
              >
                Examples
              </Link>
            </div>
          </footer>
        </main>
      </div>
      <ScrollToTop threshold={320} position="right" variant="primary" size="md" />
    </div>
  );
}

export default Layout;
