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
import { Badge } from "kalki-ui/badge";
import { buttonVariants } from "kalki-ui/button";
import { Text } from "kalki-ui/text";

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
      { name: "Live Examples", href: "/examples", icon: Play, badge: "16" },
    ],
  },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();

  return (
    <nav aria-label="Documentation sidebar" className="space-y-6">
      {navGroups.map((group, idx) => (
        <div key={group.title} className="space-y-2">
          {idx > 0 && <hr className="k-divider my-4" />}
          <Text
            size="xs"
            variant="secondary"
            className="px-2.5 font-semibold uppercase tracking-wider"
          >
            {group.title}
          </Text>
          <div className="flex flex-col gap-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={onNavigate}
                  className={`${buttonVariants({
                    variant: isActive ? "primary" : "ghost",
                    size: "sm",
                    block: true,
                  })} justify-between`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.name}</span>
                  </span>
                  {item.badge && (
                    <Badge
                      variant={isActive ? "light" : "info"}
                      size="sm"
                      pill
                    >
                      {item.badge}
                    </Badge>
                  )}
                </Link>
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
    <aside className="hidden w-64 shrink-0 md:block">
      <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto border-r py-6 pr-4">
        <SidebarNav />
      </div>
    </aside>
  );
}

export default Sidebar;
