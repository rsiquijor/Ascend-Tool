import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { FileText, Download, Edit, Save, X, DollarSign, Calendar, Users } from "lucide-react";
import type { Project, InsertProject } from "@shared/schema";

export default function ProjectCharter() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  const { data: selectedProject, isLoading: projectLoading } = useQuery({
    queryKey: ["/api/projects", selectedProjectId],
    enabled: !!selectedProjectId,
    retry: false,
  });

  const updateProjectMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<InsertProject> }) => {
      await apiRequest("PUT", `/api/projects/${data.id}`, data.updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId] });
      setIsEditing(false);
      toast({
        title: "Success",
        description: "Project charter updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update project charter",
        variant: "destructive",
      });
    },
  });

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    objective: "",
    startDate: "",
    endDate: "",
    budget: "",
    expectedRoi: "",
    teamSize: "",
  });

  const handleEdit = () => {
    if (selectedProject) {
      setFormData({
        name: selectedProject.name || "",
        description: selectedProject.description || "",
        objective: selectedProject.objective || "",
        startDate: selectedProject.startDate ? new Date(selectedProject.startDate).toISOString().split('T')[0] : "",
        endDate: selectedProject.endDate ? new Date(selectedProject.endDate).toISOString().split('T')[0] : "",
        budget: selectedProject.budget?.toString() || "",
        expectedRoi: selectedProject.expectedRoi?.toString() || "",
        teamSize: selectedProject.teamSize?.toString() || "",
      });
      setIsEditing(true);
    }
  };

  const handleSave = () => {
    if (!selectedProjectId) return;

    const updates: Partial<InsertProject> = {
      name: formData.name,
      description: formData.description,
      objective: formData.objective,
      startDate: formData.startDate ? new Date(formData.startDate) : null,
      endDate: formData.endDate ? new Date(formData.endDate) : null,
      budget: formData.budget ? parseFloat(formData.budget) : null,
      expectedRoi: formData.expectedRoi ? parseFloat(formData.expectedRoi) : null,
      teamSize: formData.teamSize ? parseInt(formData.teamSize) : null,
    };

    updateProjectMutation.mutate({ id: selectedProjectId, updates });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      name: "",
      description: "",
      objective: "",
      startDate: "",
      endDate: "",
      budget: "",
      expectedRoi: "",
      teamSize: "",
    });
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (!amount) return "$0";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString();
  };

  if (projectsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Project Charter & Planning
              </CardTitle>
              <CardDescription>
                Create and manage project charters with clear objectives and metrics
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              {selectedProject && !isEditing && (
                <Button onClick={handleEdit} variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Charter
                </Button>
              )}
              {selectedProject && (
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export Charter
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!projects || projects.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500 mb-4">No projects found</p>
              <p className="text-sm text-gray-400">
                Create a project first to build a project charter
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Project Selection */}
              <div>
                <Label htmlFor="project-select">Select Project</Label>
                <select
                  id="project-select"
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  value={selectedProjectId || ""}
                  onChange={(e) => setSelectedProjectId(e.target.value ? parseInt(e.target.value) : null)}
                >
                  <option value="">Choose a project...</option>
                  {projects.map((project: Project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedProject && (
                <div className="space-y-6">
                  {/* Project Overview */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Project Overview</h3>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="project-name">Project Name</Label>
                          {isEditing ? (
                            <Input
                              id="project-name"
                              value={formData.name}
                              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Enter project name"
                            />
                          ) : (
                            <div className="mt-1 p-2 bg-gray-50 rounded border">
                              {selectedProject.name || "Not specified"}
                            </div>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="project-description">Description</Label>
                          {isEditing ? (
                            <Textarea
                              id="project-description"
                              value={formData.description}
                              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                              placeholder="Enter project description"
                              rows={3}
                            />
                          ) : (
                            <div className="mt-1 p-2 bg-gray-50 rounded border min-h-[80px]">
                              {selectedProject.description || "Not specified"}
                            </div>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="project-objective">Objective</Label>
                          {isEditing ? (
                            <Textarea
                              id="project-objective"
                              value={formData.objective}
                              onChange={(e) => setFormData(prev => ({ ...prev, objective: e.target.value }))}
                              placeholder="Enter project objective"
                              rows={3}
                            />
                          ) : (
                            <div className="mt-1 p-2 bg-gray-50 rounded border min-h-[80px]">
                              {selectedProject.objective || "Not specified"}
                            </div>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="start-date">Start Date</Label>
                            {isEditing ? (
                              <Input
                                id="start-date"
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                              />
                            ) : (
                              <div className="mt-1 p-2 bg-gray-50 rounded border">
                                {formatDate(selectedProject.startDate)}
                              </div>
                            )}
                          </div>
                          <div>
                            <Label htmlFor="end-date">End Date</Label>
                            {isEditing ? (
                              <Input
                                id="end-date"
                                type="date"
                                value={formData.endDate}
                                onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                              />
                            ) : (
                              <div className="mt-1 p-2 bg-gray-50 rounded border">
                                {formatDate(selectedProject.endDate)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Key Metrics */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Key Metrics</h3>
                      <div className="space-y-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <DollarSign className="h-5 w-5 text-blue-600" />
                            <Label>Budget</Label>
                          </div>
                          {isEditing ? (
                            <Input
                              type="number"
                              value={formData.budget}
                              onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
                              placeholder="0"
                            />
                          ) : (
                            <div className="text-2xl font-bold text-blue-600">
                              {formatCurrency(selectedProject.budget)}
                            </div>
                          )}
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="w-5 h-5 bg-green-600 rounded"></div>
                            <Label>Expected ROI</Label>
                          </div>
                          {isEditing ? (
                            <Input
                              type="number"
                              value={formData.expectedRoi}
                              onChange={(e) => setFormData(prev => ({ ...prev, expectedRoi: e.target.value }))}
                              placeholder="0"
                            />
                          ) : (
                            <div className="text-2xl font-bold text-green-600">
                              {selectedProject.expectedRoi ? `${selectedProject.expectedRoi}%` : "Not set"}
                            </div>
                          )}
                        </div>
                        <div className="bg-orange-50 p-4 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <Users className="h-5 w-5 text-orange-600" />
                            <Label>Team Size</Label>
                          </div>
                          {isEditing ? (
                            <Input
                              type="number"
                              value={formData.teamSize}
                              onChange={(e) => setFormData(prev => ({ ...prev, teamSize: e.target.value }))}
                              placeholder="0"
                            />
                          ) : (
                            <div className="text-2xl font-bold text-orange-600">
                              {selectedProject.teamSize || "Not set"}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {isEditing && (
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={handleCancel}>
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleSave}
                        disabled={updateProjectMutation.isPending}
                        className="bg-secondary text-white hover:bg-green-700"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {updateProjectMutation.isPending ? "Saving..." : "Save Charter"}
                      </Button>
                    </div>
                  )}

                  {/* Project Status */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Project Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center">
                          <div className="text-sm text-gray-500 mb-1">Current Phase</div>
                          <Badge className="bg-primary text-white">
                            {selectedProject.currentPhase || "assess"}
                          </Badge>
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-gray-500 mb-1">Status</div>
                          <Badge variant="outline" className="bg-green-100 text-green-800">
                            {selectedProject.status || "active"}
                          </Badge>
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-gray-500 mb-1">Created</div>
                          <div className="font-semibold">
                            {formatDate(selectedProject.createdAt)}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
