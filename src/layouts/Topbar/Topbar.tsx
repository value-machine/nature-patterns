import { Link, NavLink } from "react-router-dom";
import { cn } from "@/shared/utils/cn";
import { ColorModeToggle } from "@/layouts/ColorModeToggle";

const NAV_LINKS = [
  { to: "/", label: "Patterns" },
  { to: "/toolbox", label: "Toolbox" },
] as const;

/**
 * Topbar component that is always visible.
 * This component is designed to be reusable across all apps.
 */
export const Topbar = () => {
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-card text-foreground elevation-md">
      <div className="flex h-toolbar items-center px-4 sm:px-6">
        <div className="min-w-0 flex-1 truncate font-heading text-base font-bold sm:text-xl">
          <Link to="/" className="text-primary no-underline">
            Nature patterns
          </Link>
        </div>

        <nav aria-label="Views" className="mr-2 flex items-center gap-1 sm:mr-4 sm:gap-2">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                cn(
                  "rounded-md px-2 py-2 text-sm font-medium no-underline outline-none focus-visible:ring-[3px] focus-visible:ring-ring sm:px-3",
                  isActive
                    ? "text-primary underline underline-offset-4"
                    : "text-foreground hover:text-primary"
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ColorModeToggle />
        </div>
      </div>
    </header>
  );
};
