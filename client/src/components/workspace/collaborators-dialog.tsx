import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Users, Mail, Trash2, Check, X, UserPlus, Clock, Shield } from "lucide-react";
import type { Project, WorkspaceCollaborator } from "@shared/schema";

interface CollaboratorsDialogProps {
  children: React.ReactNode;
}

export function CollaboratorsDialog({ children }: CollaboratorsDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("contributor");
  const { toast } = useToast();

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: collaborators = [], isLoading: loadingCollaborators } = useQuery<WorkspaceCollaborator[]>({
    queryKey: ["/api/projects", selectedProjectId, "collaborators"],
    enabled: !!selectedProjectId,
  });

  const { data: pendingInvitations = [] } = useQuery<(WorkspaceCollaborator & { project?: Project })[]>({
    queryKey: ["/api/my-pending-invitations"],
  });

  const addCollaboratorMutation = useMutation({
    mutationFn: async ({ projectId, email, role }: { projectId: number; email: string; role: string }) => {
      return apiRequest(`/api/projects/${projectId}/collaborators`, {
        method: "POST",
        body: JSON.stringify({ email, role }),
      });
    },
    onSuccess: () => {
      toast({ title: "Invitation sent", description: "Collaborator has been invited to the project" });
      setEmail("");
      queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId, "collaborators"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to invite collaborator", variant: "destructive" });
    },
  });

  const removeCollaboratorMutation = useMutation({
    mutationFn: async (collaboratorId: number) => {
      return apiRequest(`/api/collaborators/${collaboratorId}`, { method: "DELETE" });
    },
    onSuccess: () => {
      toast({ title: "Removed", description: "Collaborator has been removed from the project" });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId, "collaborators"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to remove collaborator", variant: "destructive" });
    },
  });

  const acceptInvitationMutation = useMutation({
    mutationFn: async (collaboratorId: number) => {
      return apiRequest(`/api/collaborators/${collaboratorId}/accept`, { method: "POST" });
    },
    onSuccess: () => {
      toast({ title: "Accepted", description: "You have joined the project" });
      queryClient.invalidateQueries({ queryKey: ["/api/my-pending-invitations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to accept invitation", variant: "destructive" });
    },
  });

  const declineInvitationMutation = useMutation({
    mutationFn: async (collaboratorId: number) => {
      return apiRequest(`/api/collaborators/${collaboratorId}/decline`, { method: "POST" });
    },
    onSuccess: () => {
      toast({ title: "Declined", description: "Invitation has been declined" });
      queryClient.invalidateQueries({ queryKey: ["/api/my-pending-invitations"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to decline invitation", variant: "destructive" });
    },
  });

  const handleInvite = () => {
    if (!selectedProjectId || !email) return;
    addCollaboratorMutation.mutate({ projectId: selectedProjectId, email, role });
  };

  const getRoleBadgeColor = (role: string | null) => {
    switch (role) {
      case "owner": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "admin": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "contributor": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "viewer": return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
    }
  };

  const getStatusBadgeColor = (status: string | null) => {
    switch (status) {
      case "accepted": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "pending": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "declined": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-600" />
            Workspace Collaborators
          </DialogTitle>
          <DialogDescription>
            Invite team members to collaborate on your projects or manage pending invitations.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="manage" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manage">Manage Team</TabsTrigger>
            <TabsTrigger value="invitations" className="relative">
              My Invitations
              {pendingInvitations.length > 0 && (
                <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center bg-red-500 text-white">
                  {pendingInvitations.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="manage" className="space-y-4">
            <div className="space-y-3">
              <Label>Select Project</Label>
              <Select
                value={selectedProjectId?.toString() || ""}
                onValueChange={(val) => setSelectedProjectId(parseInt(val))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a project to manage" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id.toString()}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedProjectId && (
              <>
                <div className="border rounded-lg p-4 space-y-3 bg-purple-50 dark:bg-purple-950/20">
                  <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                    <UserPlus className="h-4 w-4" />
                    <span className="font-medium">Invite New Collaborator</span>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Input
                        type="email"
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <Select value={role} onValueChange={setRole}>
                      <SelectTrigger className="w-[130px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="contributor">Contributor</SelectItem>
                        <SelectItem value="viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={handleInvite}
                      disabled={!email || addCollaboratorMutation.isPending}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Mail className="h-4 w-4 mr-1" />
                      Invite
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <Shield className="h-4 w-4" />
                    Current Collaborators
                  </div>
                  {loadingCollaborators ? (
                    <div className="text-sm text-gray-500">Loading...</div>
                  ) : collaborators.length === 0 ? (
                    <div className="text-sm text-gray-500 py-4 text-center border rounded-lg">
                      No collaborators yet. Invite team members to get started.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[200px] overflow-y-auto">
                      {collaborators.map((collab) => (
                        <div
                          key={collab.id}
                          className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                              <span className="text-xs font-medium text-purple-700 dark:text-purple-300">
                                {collab.email.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="text-sm font-medium">{collab.email}</div>
                              <div className="flex gap-2 mt-1">
                                <Badge className={getRoleBadgeColor(collab.role)}>
                                  {collab.role}
                                </Badge>
                                <Badge className={getStatusBadgeColor(collab.inviteStatus)}>
                                  {collab.inviteStatus === "pending" && <Clock className="h-3 w-3 mr-1" />}
                                  {collab.inviteStatus}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeCollaboratorMutation.mutate(collab.id)}
                            disabled={removeCollaboratorMutation.isPending}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="invitations" className="space-y-4">
            {pendingInvitations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Mail className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No pending invitations</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingInvitations.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50 dark:bg-yellow-900/20"
                  >
                    <div>
                      <div className="font-medium">
                        Project Invitation
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        You've been invited as a <Badge className={getRoleBadgeColor(invite.role)}>{invite.role}</Badge>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => acceptInvitationMutation.mutate(invite.id)}
                        disabled={acceptInvitationMutation.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => declineInvitationMutation.mutate(invite.id)}
                        disabled={declineInvitationMutation.isPending}
                        className="text-red-600 border-red-300 hover:bg-red-50"
                      >
                        <X className="h-4 w-4 mr-1" />
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
