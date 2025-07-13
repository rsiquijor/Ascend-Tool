import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Settings, 
  Shield, 
  Users, 
  Mail, 
  Plus, 
  Trash2, 
  Copy,
  Eye,
  EyeOff
} from "lucide-react";
import type { Project } from "@shared/schema";

export default function SettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);

  // Get projects data
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Get project sharing settings
  const { data: sharingSettings = [] } = useQuery({
    queryKey: ["/api/sharing-settings"],
  });

  const updatePrivacyMutation = useMutation({
    mutationFn: async ({ projectId, isPublic }: { projectId: number; isPublic: boolean }) => {
      return apiRequest(`/api/projects/${projectId}/privacy`, {
        method: "PATCH",
        body: JSON.stringify({ isPublic })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Privacy Updated",
        description: "Project privacy settings have been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update privacy settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const inviteStakeholderMutation = useMutation({
    mutationFn: async ({ projectId, email }: { projectId: number; email: string }) => {
      return apiRequest(`/api/projects/${projectId}/invite`, {
        method: "POST",
        body: JSON.stringify({ email })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sharing-settings"] });
      setInviteEmail("");
      toast({
        title: "Invitation Sent",
        description: "Stakeholder invitation has been sent successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Invitation Failed",
        description: "Failed to send invitation. Please check the email address and try again.",
        variant: "destructive",
      });
    },
  });

  const removeAccessMutation = useMutation({
    mutationFn: async ({ projectId, email }: { projectId: number; email: string }) => {
      return apiRequest(`/api/projects/${projectId}/access`, {
        method: "DELETE",
        body: JSON.stringify({ email })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sharing-settings"] });
      toast({
        title: "Access Removed",
        description: "Stakeholder access has been removed successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Remove Failed",
        description: "Failed to remove access. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePrivacyToggle = (projectId: number, isPublic: boolean) => {
    updatePrivacyMutation.mutate({ projectId, isPublic });
  };

  const handleInviteStakeholder = (projectId: number) => {
    if (!inviteEmail.trim()) return;
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    inviteStakeholderMutation.mutate({ projectId, email: inviteEmail });
  };

  const handleCopyLink = (projectId: number) => {
    const projectUrl = `${window.location.origin}/project/${projectId}`;
    navigator.clipboard.writeText(projectUrl);
    toast({
      title: "Link Copied",
      description: "Project link has been copied to your clipboard.",
    });
  };

  const getProjectInvites = (projectId: number) => {
    return sharingSettings.filter((setting: any) => setting.projectId === projectId);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-3 mb-8">
          <Settings className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Project Settings</h1>
            <p className="text-gray-600 dark:text-gray-300">Manage privacy and stakeholder access for your transformation projects</p>
          </div>
        </div>

        {/* Project Settings Cards */}
        {projects.map((project) => {
          const invites = getProjectInvites(project.id);
          
          return (
            <Card key={project.id} className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span>{project.name}</span>
                    <Badge variant={project.isPublic ? "default" : "secondary"}>
                      {project.isPublic ? "Public" : "Private"}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyLink(project.id)}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Link
                    </Button>
                  </div>
                </CardTitle>
                <CardDescription>
                  {project.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Privacy Settings */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <Shield className="h-4 w-4 text-gray-500" />
                        <Label className="text-sm font-medium">Privacy Settings</Label>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Control who can access this project's information
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        <EyeOff className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">Private</span>
                      </div>
                      <Switch
                        checked={project.isPublic || false}
                        onCheckedChange={(checked) => handlePrivacyToggle(project.id, checked)}
                        disabled={updatePrivacyMutation.isPending}
                      />
                      <div className="flex items-center space-x-2">
                        <Eye className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">Public</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                    {project.isPublic 
                      ? "This project is public. Anyone with the link can view the transformation progress and framework information."
                      : "This project is private. Only invited stakeholders can access the information."
                    }
                  </div>
                </div>

                <Separator />

                {/* Stakeholder Management */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <Label className="text-sm font-medium">Stakeholder Access</Label>
                  </div>
                  
                  {/* Invite New Stakeholder */}
                  <div className="flex space-x-2">
                    <div className="flex-1">
                      <Input
                        type="email"
                        placeholder="Enter stakeholder email address"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleInviteStakeholder(project.id)}
                      />
                    </div>
                    <Button
                      onClick={() => handleInviteStakeholder(project.id)}
                      disabled={!inviteEmail.trim() || inviteStakeholderMutation.isPending}
                      size="sm"
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Send Invite
                    </Button>
                  </div>

                  {/* Current Stakeholders */}
                  {invites.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-xs text-gray-600 dark:text-gray-400">Current Stakeholders</Label>
                      <div className="space-y-2">
                        {invites.map((invite: any) => (
                          <div key={invite.id} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                            <div className="flex items-center space-x-3">
                              <Mail className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{invite.email}</span>
                              <Badge variant="outline" className="text-xs">
                                {invite.status || 'Pending'}
                              </Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAccessMutation.mutate({ projectId: project.id, email: invite.email })}
                              disabled={removeAccessMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {invites.length === 0 && (
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                      <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No stakeholders invited yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {projects.length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <Settings className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Projects Found</h3>
              <p className="text-gray-600 dark:text-gray-400">Create a project first to manage its settings and stakeholder access.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}