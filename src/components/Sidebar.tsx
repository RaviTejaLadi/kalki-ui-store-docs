import { Link, useLocation } from "react-router-dom";
import {
  BookOpen,
  FileCode,
  Home,
  Lightbulb,
  Play,
  Rocket,
  Scale,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const navGroups = [
  {
    title: "Guide",
    items: [
      { name: "Overview", href: "/", icon: Home },
      { name: "Getting Started", href: "/getting-started", icon: Rocket },
      { name: "Core Concepts", href: "/core-concepts", icon: Lightbulb },
    ],
  },
  {
    title: "Patterns & Reference",
    items: [
      { name: "Real-World Use Cases", href: "/use-cases", icon: FileCode },
      { name: "Comparison", href: "/comparison", icon: Scale },
      { name: "API Reference", href: "/api", icon: BookOpen },
      { name: "Live Examples", href: "/examples", icon: Play },
    ],
  },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();

  return (
    <nav aria-label="Documentation sidebar" className="space-y-6">
      {navGroups.map((group, idx) => (
        <div key={group.title} className="space-y-2">
          {idx > 0 && <Separator className="mb-4" />}
          <h4 className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {group.title}
          </h4>
          <div className="flex flex-col gap-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Button
                  key={item.href}
                  variant={isActive ? "secondary" : "ghost"}
                  size="sm"
                  asChild
                  className="w-full justify-start gap-2"
                >
                  <Link to={item.href} onClick={onNavigate}>
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.name}
                  </Link>
                </Button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Sidebar() {
  return (
    <aside className="hidden md:block shrink-0 w-60">
      <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto border-r py-6 pr-4">
        <SidebarNav />
      </div>
    </aside>
  );
}

export default Sidebar;
