import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "./ThemeProvider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useInterviewStore } from "@/store/interviewStore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sun, Moon, Zap, Flame, Menu, X, LogIn, Shield } from "lucide-react";
import { useState, useEffect } from "react";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [location, setLocation] = useLocation();
  const { xp, level, streak, isOnline } = useInterviewStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authUser, setAuthUser] = useState<{ userId: string; name: string; role: string } | null>(null);

  useEffect(() => {
    const checkAuth = () => {
      const userId = localStorage.getItem("userId");
      const name = localStorage.getItem("name");
      const role = localStorage.getItem("role");
      if (userId && name && role) {
        setAuthUser({ userId, name, role });
      } else {
        setAuthUser(null);
      }
    };
    checkAuth();
    window.addEventListener("storage", checkAuth);
    window.addEventListener("auth-changed", checkAuth);
    return () => {
      window.removeEventListener("storage", checkAuth);
      window.removeEventListener("auth-changed", checkAuth);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("name");
    localStorage.removeItem("role");
    setAuthUser(null);
    window.dispatchEvent(new Event("auth-changed"));
    setLocation("/login");
  };

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/interview", label: "Practice" },
    { href: "/history", label: "History" },
  ];

  if (authUser?.role === "admin") {
    navItems.push({ href: "/admin", label: "Admin" });
  }

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-md border-b z-50">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2" data-testid="link-home">
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
            <Zap className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-xl">InterviewX</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={location === item.href ? "secondary" : "ghost"}
                size="sm"
                data-testid={`link-${item.label.toLowerCase()}`}
              >
                {item.label === "Admin" && <Shield className="w-3 h-3 mr-1" />}
                {item.label}
              </Button>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {!isOnline && (
            <Badge variant="outline" className="text-muted-foreground">
              Offline
            </Badge>
          )}
          
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-medium" data-testid="text-streak">{streak}</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-md">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium" data-testid="text-xp">{xp} XP</span>
          </div>

          <Button
            size="icon"
            variant="ghost"
            onClick={toggleTheme}
            data-testid="button-theme-toggle"
          >
            {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </Button>

          {authUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative p-0" data-testid="button-user-menu">
                  <Avatar className="w-9 h-9">
                    <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                      {authUser.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5 text-sm font-medium" data-testid="text-user-name">
                  {authUser.name}
                </div>
                <div className="px-2 pb-1.5">
                  <Badge variant="outline" className="text-xs capitalize">{authUser.role}</Badge>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem data-testid="menu-item-profile">Profile</DropdownMenuItem>
                <DropdownMenuItem data-testid="menu-item-settings">Settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} data-testid="menu-item-logout">
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button size="sm" variant="default" data-testid="button-signin">
                <LogIn className="w-4 h-4 mr-1" />
                Sign In
              </Button>
            </Link>
          )}

          <Button
            size="icon"
            variant="ghost"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-background border-b p-4">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                <Button
                  variant={location === item.href ? "secondary" : "ghost"}
                  className="w-full justify-start"
                  data-testid={`mobile-link-${item.label.toLowerCase()}`}
                >
                  {item.label}
                </Button>
              </Link>
            ))}
            {!authUser && (
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="default" className="w-full justify-start" data-testid="mobile-link-login">
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
