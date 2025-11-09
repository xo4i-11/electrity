import { Home, History, Settings, LogOut } from "lucide-react";
import { NavLink } from "./NavLink";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";

const Navigation = () => {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="bg-gradient-primary rounded-lg p-2">
              <svg
                className="w-6 h-6 text-primary-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              PowerTrack
            </h1>
          </div>

          <div className="flex items-center space-x-1">
            <NavLink
              to="/"
              end
              className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 hover:bg-secondary"
              activeClassName="bg-gradient-primary text-primary-foreground hover:bg-gradient-primary"
            >
              <Home className="w-4 h-4" />
              <span className="font-medium">Dashboard</span>
            </NavLink>

            <NavLink
              to="/ai-advisor"
              className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 hover:bg-secondary"
              activeClassName="bg-gradient-primary text-primary-foreground hover:bg-gradient-primary"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
              <span className="font-medium">AI Advisor</span>
            </NavLink>

            <NavLink
              to="/history"
              className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 hover:bg-secondary"
              activeClassName="bg-gradient-primary text-primary-foreground hover:bg-gradient-primary"
            >
              <History className="w-4 h-4" />
              <span className="font-medium">History</span>
            </NavLink>

            <NavLink
              to="/settings"
              className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 hover:bg-secondary"
              activeClassName="bg-gradient-primary text-primary-foreground hover:bg-gradient-primary"
            >
              <Settings className="w-4 h-4" />
              <span className="font-medium">Settings</span>
            </NavLink>
            
            <div className="flex items-center gap-4 ml-4 pl-4 border-l border-border">
              <span className="text-sm text-muted-foreground hidden md:block">
                {user?.email}
              </span>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
