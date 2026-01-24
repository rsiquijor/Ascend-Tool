import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { CreateVisionDialog } from "@/components/project/create-vision-dialog";
import { MinimalChat } from "@/components/chat/minimal-chat";
import { CollaboratorsDialog } from "@/components/workspace/collaborators-dialog";
import { useAuth } from "@/hooks/useAuth";
import { Plus, LogOut, Settings, User, Menu, Home, ChevronLeft, ChevronRight, Moon, Sun, Users, Archive, Trash2, Upload } from "lucide-react";
import { useRef } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Link } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { MasterVision, VisionGoal } from "@shared/schema";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Header({ sidebarOpen, setSidebarOpen }: HeaderProps) {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const { data: projects } = useQuery<any[]>({
    queryKey: ['/api/projects'],
  });

  const selectedProjectId = projects?.[0]?.id;

  const { data: masterVisions } = useQuery<MasterVision[]>({
    queryKey: ['/api/projects', selectedProjectId, 'master-visions'],
    enabled: !!selectedProjectId,
  });

  const handleArchiveVision = async () => {
    const vision = masterVisions?.[0];
    if (!vision) {
      toast({
        title: "No Vision to Archive",
        description: "There is no Master Vision to archive.",
        variant: "destructive",
      });
      return;
    }

    if (!confirm(`Are you sure you want to archive "${vision.title}"? This will save all data to a file and create a new blank vision.`)) {
      return;
    }

    try {
      const goalsResponse = await fetch(`/api/master-visions/${vision.id}/goals`);
      const goals: VisionGoal[] = await goalsResponse.json();

      const archiveData = {
        exportDate: new Date().toISOString(),
        masterVision: vision,
        goals: goals.filter(g => g.type === 'goal'),
        objectives: goals.filter(g => g.type === 'objective'),
        successMetrics: goals.filter(g => g.type === 'metric'),
        projects: goals.filter(g => g.type === 'project'),
        metadata: {
          totalGoals: goals.filter(g => g.type === 'goal').length,
          totalObjectives: goals.filter(g => g.type === 'objective').length,
          totalMetrics: goals.filter(g => g.type === 'metric').length,
          totalProjects: goals.filter(g => g.type === 'project').length,
        }
      };

      const blob = new Blob([JSON.stringify(archiveData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vision-archive-${vision.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Vision Archived",
        description: "Archive file downloaded. Now deleting current vision and creating a new blank one...",
      });

      await apiRequest(`/api/master-visions/${vision.id}`, { method: "DELETE" });

      await apiRequest(`/api/projects/${selectedProjectId}/master-visions`, {
        method: "POST",
        body: JSON.stringify({
          title: "New Master Vision",
          description: "Define your new Master Vision here.",
          visionStatement: "",
          priority: "medium",
        }),
      });

      queryClient.invalidateQueries({ queryKey: ['/api/projects', selectedProjectId, 'master-visions'] });

      toast({
        title: "Archive Complete",
        description: "Vision archived successfully! A new blank Master Vision has been created.",
      });
    } catch (error) {
      console.error("Archive error:", error);
      toast({
        title: "Archive Failed",
        description: "Failed to archive the vision. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleClearAll = async () => {
    try {
      await apiRequest('/api/clear-all-data', { method: 'DELETE' });
      
      queryClient.invalidateQueries();
      
      toast({
        title: "All Data Cleared",
        description: "All entries have been cleared from the database. A fresh start awaits!",
      });
      
      window.location.reload();
    } catch (error) {
      console.error("Clear all error:", error);
      toast({
        title: "Clear Failed",
        description: "Failed to clear data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRetrieveVision = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const archiveData = JSON.parse(text);
      
      if (!archiveData.masterVision || !archiveData.metadata) {
        throw new Error("Invalid archive file format");
      }

      // Send to API to restore
      await apiRequest('/api/restore-archive', {
        method: 'POST',
        body: JSON.stringify(archiveData),
      });

      queryClient.invalidateQueries();
      
      toast({
        title: "Vision Restored",
        description: `Successfully restored "${archiveData.masterVision.title}" with ${archiveData.goals?.length || 0} goals.`,
      });
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error("Restore error:", error);
      toast({
        title: "Restore Failed",
        description: "Failed to restore from archive. Please check the file format.",
        variant: "destructive",
      });
    }
  };

  const getInitials = (firstName?: string, lastName?: string, email?: string) => {
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    }
    if (firstName) {
      return firstName.charAt(0).toUpperCase();
    }
    if (lastName) {
      return lastName.charAt(0).toUpperCase();
    }
    if (email) {
      return email.charAt(0).toUpperCase();
    }
    return "U";
  };

  const getDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user?.firstName) {
      return user.firstName;
    }
    if (user?.email) {
      return user.email.split('@')[0];
    }
    return "User";
  };

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="mr-2 lg:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            
            {/* AI Chat Button */}
            <MinimalChat />
            
            {/* Dark Mode Toggle */}
            <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-800 rounded-full px-3 py-1.5">
              <Sun className="h-4 w-4 text-yellow-500" />
              <Switch
                checked={isDarkMode}
                onCheckedChange={setIsDarkMode}
                className="data-[state=checked]:bg-purple-600"
              />
              <Moon className="h-4 w-4 text-purple-400" />
            </div>
            
            {/* Navigation buttons */}
            <div className="hidden sm:flex items-center space-x-1 ml-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="p-2">
                  <Home className="h-4 w-4" />
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="sm" 
                className="p-2" 
                onClick={() => window.history.back()}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="p-2" 
                onClick={() => window.history.forward()}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Spacer */}
          <div className="flex-1"></div>
          
          <div className="flex items-center space-x-2 sm:space-x-4">
            <CreateVisionDialog
              projectId={selectedProjectId}
              trigger={
                <Button className="bg-primary text-white hover:bg-blue-700" size="sm">
                  <Plus className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Create Master Vision</span>
                </Button>
              }
            />

            <Button 
              size="sm" 
              className="bg-[#b9921c] hover:bg-red-700 text-white"
              onClick={handleArchiveVision}
            >
              <Archive className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Archive Vision</span>
            </Button>

            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleRetrieveVision}
              className="hidden"
            />
            <Button 
              size="sm" 
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Retrieve</span>
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  size="sm" 
                  className="bg-red-700 hover:bg-red-800 text-white"
                >
                  <Trash2 className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Clear All</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-red-600">Clear All Data</AlertDialogTitle>
                  <AlertDialogDescription className="space-y-2">
                    <p className="font-semibold text-red-600">Warning: This action cannot be undone!</p>
                    <p>This will permanently delete all entries in the database including:</p>
                    <ul className="list-disc list-inside text-sm mt-2 space-y-1">
                      <li>Master Visions, Goals, Objectives, and Metrics</li>
                      <li>Projects and Roadmaps</li>
                      <li>Assessments and Tasks</li>
                      <li>Issues and Documents</li>
                    </ul>
                    <p className="mt-4 p-2 bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 rounded text-yellow-800 dark:text-yellow-200">
                      <strong>Recommendation:</strong> Click "Archive Vision" first to save a backup of your current vision before clearing all data.
                    </p>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    className="bg-red-600 hover:bg-red-700 text-white"
                    onClick={handleClearAll}
                  >
                    Clear All Data
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10">
                    <AvatarImage 
                      src={user?.profileImageUrl || ""} 
                      alt={getDisplayName()}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-primary text-white text-sm font-medium">
                      {getInitials(user?.firstName, user?.lastName, user?.email)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64" align="end" forceMount>
                <div className="flex items-center space-x-2 p-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage 
                      src={user?.profileImageUrl || ""} 
                      alt={getDisplayName()}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-primary text-white text-xs">
                      {getInitials(user?.firstName, user?.lastName, user?.email)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{getDisplayName()}</p>
                    {user?.email && (
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>
                <div className="border-t">
                  <DropdownMenuItem className="flex items-center">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="flex items-center">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="flex items-center text-red-600"
                    onClick={() => window.location.href = '/api/logout'}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <CollaboratorsDialog>
              <Button variant="outline" size="sm" className="border-purple-300 text-purple-700 hover:bg-purple-50 dark:border-purple-600 dark:text-purple-400 dark:hover:bg-purple-900/20">
                <Users className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Collaborators</span>
              </Button>
            </CollaboratorsDialog>
          </div>
        </div>
      </div>
    </header>
  );
}
