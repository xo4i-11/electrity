import { Home, History, Settings } from "lucide-react";
import { NavLink } from "./NavLink";

const Navigation = () => {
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
              to="/history"
              className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 hover:bg-secondary"
              activeClassName="bg-gradient-primary text-primary-foreground hover:bg-gradient-primary"
            >
              <History className="w-4 h-4" />
              <span className="font-medium">Usage History</span>
            </NavLink>

            <NavLink
              to="/settings"
              className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 hover:bg-secondary"
              activeClassName="bg-gradient-primary text-primary-foreground hover:bg-gradient-primary"
            >
              <Settings className="w-4 h-4" />
              <span className="font-medium">Settings</span>
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
