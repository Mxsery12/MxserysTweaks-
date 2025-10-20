import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Plus, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const { user, isAuthenticated } = useAuth();

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/">
            <a className="flex items-center gap-2 font-bold text-xl" data-testid="link-home">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">M</span>
              </div>
              <span className="hidden sm:inline">Mxserys Tweaks</span>
            </a>
          </Link>

          {isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1">
              <Link href="/browse">
                <a className="no-underline">
                  <Button variant="ghost" size="sm" data-testid="link-browse">
                    Browse
                  </Button>
                </a>
              </Link>
              <Link href="/categories">
                <a className="no-underline">
                  <Button variant="ghost" size="sm" data-testid="link-categories">
                    Categories
                  </Button>
                </a>
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link href="/submit">
                <a className="hidden sm:flex no-underline">
                  <Button
                    variant="default"
                    size="sm"
                    data-testid="button-submit-tweak"
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Submit Tweak
                  </Button>
                </a>
              </Link>
              <Link href="/submit">
                <a className="sm:hidden no-underline">
                  <Button
                    variant="default"
                    size="icon"
                    data-testid="button-submit-tweak-mobile"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </a>
              </Link>

              <ThemeToggle />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full"
                    data-testid="button-user-menu"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={user?.profileImageUrl || ""}
                        alt={user?.firstName || "User"}
                        className="object-cover"
                      />
                      <AvatarFallback>
                        {getInitials(user?.firstName, user?.lastName)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="flex items-center gap-2 p-2">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={user?.profileImageUrl || ""}
                        alt={user?.firstName || "User"}
                        className="object-cover"
                      />
                      <AvatarFallback>
                        {getInitials(user?.firstName, user?.lastName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {user?.firstName && user?.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user?.email}
                      </span>
                      <span className="text-xs text-muted-foreground">{user?.email}</span>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <Link href="/profile">
                    <a className="no-underline">
                      <DropdownMenuItem data-testid="menu-profile">
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </DropdownMenuItem>
                    </a>
                  </Link>
                  <Link href="/dashboard">
                    <a className="no-underline">
                      <DropdownMenuItem data-testid="menu-dashboard">
                        <Search className="mr-2 h-4 w-4" />
                        My Dashboard
                      </DropdownMenuItem>
                    </a>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => (window.location.href = "/api/logout")}
                    data-testid="button-logout"
                  >
                    Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <ThemeToggle />
              <Button
                variant="default"
                size="sm"
                onClick={() => (window.location.href = "/api/login")}
                data-testid="button-login"
              >
                Log In
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
