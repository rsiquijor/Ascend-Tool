import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  CheckCircle2, 
  Target, 
  Share2, 
  Play, 
  Compass, 
  Trophy,
  Home,
  ChartLine,
  FileText,
  Settings,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navigationItems = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Assess", href: "/assess", icon: CheckCircle2, phase: 1, description: "Digital Maturity Index" },
  { name: "Strategize", href: "/strategize", icon: Target, phase: 2, description: "Evolution Roadmap" },
  { name: "Cascade", href: "/cascade", icon: Share2, phase: 3, description: "Stakeholder Communication" },
  { name: "Execute", href: "/execute", icon: Play, phase: 4, description: "Project Implementation" },
  { name: "Navigate", href: "/navigate", icon: Compass, phase: 5, description: "Issue Resolution" },
  { name: "Deliver", href: "/deliver", icon: Trophy, phase: 6, description: "Value Dashboard" },
];

const quickActions = [
  { name: "View Progress", icon: ChartLine },
  { name: "Export Report", icon: FileText },
  { name: "Settings", icon: Settings },
];

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const [location] = useLocation();

  const getPhaseColor = (phase?: number) => {
    switch (phase) {
      case 1: return "text-primary";
      case 2: return "text-secondary";
      case 3: return "text-accent";
      case 4: return "text-primary";
      case 5: return "text-warning";
      case 6: return "text-success";
      default: return "text-gray-500";
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 overflow-y-auto transition-transform duration-300 ease-in-out lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Mobile close button */}
        <div className="flex items-center justify-between p-4 lg:hidden border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Menu</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="p-4 lg:p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 hidden lg:block">Framework</h2>
          <nav className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all group cursor-pointer",
                      isActive
                        ? "bg-primary text-white"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon 
                      className={cn(
                        "mr-3 h-5 w-5 flex-shrink-0",
                        isActive ? "text-white" : getPhaseColor(item.phase)
                      )} 
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">
                        {item.phase ? `${item.phase}. ${item.name}` : item.name}
                      </div>
                      {item.description && (
                        <div className={cn(
                          "text-xs truncate",
                          isActive ? "text-blue-100" : "text-gray-500 dark:text-gray-400"
                        )}>
                          {item.description}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="p-4 lg:p-6 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h3>
          <div className="space-y-2">
            {quickActions.map((action) => {
              const Icon = action.icon;
              const href = action.name === "View Progress" ? "/deliver" : "#";
              
              if (action.name === "View Progress") {
                return (
                  <Link key={action.name} href={href}>
                    <button
                      className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-all"
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon className="h-4 w-4 mr-2 inline flex-shrink-0" />
                      <span className="truncate">{action.name}</span>
                    </button>
                  </Link>
                );
              }
              
              return (
                <button
                  key={action.name}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-all"
                >
                  <Icon className="h-4 w-4 mr-2 inline flex-shrink-0" />
                  <span className="truncate">{action.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}
