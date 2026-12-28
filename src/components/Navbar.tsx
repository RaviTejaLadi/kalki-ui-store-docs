import { Link, useLocation } from "react-router-dom";
import { Github, Layers, Menu } from "lucide-react";
import { Badge } from "kalki-ui/badge";
import { Button, ButtonIcon, buttonVariants } from "kalki-ui/button";
import { Drawer, DrawerBody, DrawerHeader, DrawerTitle } from "kalki-ui/drawer";
import { LinkButton, LinkIcon, LinkText } from "kalki-ui/link-button";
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
    <header className="glass-bar sticky top-0 z-40 w-full border-b">
      <div className="container flex h-14 max-w-screen-2xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="md:hidden"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
          >
            <ButtonIcon>
              <Menu className="h-4 w-4" />
            </ButtonIcon>
          </Button>

          <Link to="/" className="flex items-center gap-2.5 font-semibold">
            <span className="brand-icon-tile flex h-8 w-8 items-center justify-center rounded-lg">
              <Layers className="h-4 w-4" />
            </span>
            <span className="brand-gradient-text text-base font-bold tracking-tight">
              kalki-ui-store
            </span>
          </Link>

          <Badge variant="help" pill size="sm" className="hidden sm:inline-flex font-mono">
            v1.0.0
          </Badge>

          <nav
            aria-label="Primary navigation"
            className="ml-2 hidden items-center gap-1 md:flex"
          >
            {topLinks.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={buttonVariants({
                    variant: isActive ? "primary" : "ghost",
                    size: "sm",
                    rounded: isActive,
                  })}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LinkButton
            href="https://github.com/RaviTejaLadi/kalki-ui-store"
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            size="sm"
            rounded
          >
            <LinkIcon>
              <Github className="h-4 w-4" />
            </LinkIcon>
            <LinkText className="hidden sm:inline">GitHub</LinkText>
          </LinkButton>
        </div>
      </div>

      <Drawer
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        position="left"
        width="290px"
        aria-label="Documentation navigation"
      >
        <DrawerHeader closeButton onClose={() => setMobileNavOpen(false)}>
          <DrawerTitle className="flex items-center gap-2">
            <span className="brand-icon-tile flex h-7 w-7 items-center justify-center rounded-md">
              <Layers className="h-3.5 w-3.5" />
            </span>
            <span className="brand-gradient-text font-bold">kalki-ui-store</span>
          </DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <SidebarNav onNavigate={() => setMobileNavOpen(false)} />
        </DrawerBody>
      </Drawer>
    </header>
  );
}

export default Navbar;
