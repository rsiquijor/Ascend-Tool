import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { DocumentList } from "@/components/project/document-list";
import { CreateDocumentDialog } from "@/components/project/create-document-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { BusinessCase, Project } from "@shared/schema";
import { 
  Share2, 
  Users, 
  FileText, 
  Mail, 
  MessageSquare, 
  Video, 
  Podcast,
  DollarSign,
  TrendingUp,
  Target,
  Plus,
  Download,
  Send,
  Briefcase,
  Sparkles,
  Loader2,
  Pencil
} from "lucide-react";

export default function Cascade() {
  const [activeTab, setActiveTab] = useState("overview");
  const [showTrainingDialog, setShowTrainingDialog] = useState(false);
  const [editingCase, setEditingCase] = useState<BusinessCase | null>(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    investmentRequired: '',
    expectedSavings: '',
    roi: '',
    paybackPeriod: '',
    approvalStatus: 'pending',
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch user's projects to get the current project ID
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
  });
  const projectId = projects[0]?.id || 0;
  
  // Fetch business cases from API
  const { data: businessCases = [], isLoading: loadingCases } = useQuery<BusinessCase[]>({
    queryKey: ['/api/projects', projectId, 'business-cases'],
    enabled: projectId > 0,
  });
  
  // AI Generate business cases mutation
  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(`/api/projects/${projectId}/business-cases/generate`, { method: 'POST' });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'business-cases'] });
      toast({
        title: "Business cases generated!",
        description: `Successfully created ${data.cases?.length || 0} business cases based on your project goals.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation failed",
        description: error.message || "Could not generate business cases. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  const updateMutation = useMutation({
    mutationFn: async (data: { id: number; updates: any }) => {
      const response = await apiRequest(`/api/business-cases/${data.id}`, { 
        method: 'PUT',
        body: JSON.stringify(data.updates),
        headers: { 'Content-Type': 'application/json' }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'business-cases'] });
      setEditingCase(null);
      toast({
        title: "Business case updated",
        description: "Your changes have been saved successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message || "Could not update business case.",
        variant: "destructive",
      });
    },
  });
  
  const openEditDialog = (bc: BusinessCase) => {
    setEditingCase(bc);
    setEditFormData({
      title: bc.title,
      description: bc.description || '',
      investmentRequired: bc.investmentRequired || '',
      expectedSavings: bc.expectedSavings || '',
      roi: bc.roi || '',
      paybackPeriod: bc.paybackPeriod?.toString() || '',
      approvalStatus: bc.approvalStatus || 'pending',
    });
  };
  
  const handleEditSave = () => {
    if (!editingCase) return;
    updateMutation.mutate({
      id: editingCase.id,
      updates: {
        title: editFormData.title,
        description: editFormData.description,
        investmentRequired: editFormData.investmentRequired,
        expectedSavings: editFormData.expectedSavings,
        roi: editFormData.roi,
        paybackPeriod: editFormData.paybackPeriod ? parseInt(editFormData.paybackPeriod) : null,
        approvalStatus: editFormData.approvalStatus,
      }
    });
  };
  
  const getApprovalBadgeStyle = (status: string | null) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  const formatCurrency = (value: string | null | undefined) => {
    if (!value) return '$0';
    const num = parseFloat(value);
    if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(0)}K`;
    return `$${num.toFixed(0)}`;
  };

  const communicationChannels = [
    {
      icon: Mail,
      title: "Email Campaign",
      description: "Reach all stakeholders with detailed roadmap information",
      status: "draft",
      color: "bg-blue-50 text-blue-600"
    },
    {
      icon: MessageSquare,
      title: "Newsletter",
      description: "Monthly updates on transformation progress",
      status: "scheduled",
      color: "bg-green-50 text-green-600"
    },
    {
      icon: Video,
      title: "Explainer Video",
      description: "Visual presentation of the digital evolution roadmap",
      status: "in-progress",
      color: "bg-yellow-50 text-yellow-600"
    },
    {
      icon: Podcast,
      title: "Leadership Podcast",
      description: "Executive interviews about transformation vision",
      status: "planned",
      color: "bg-purple-50 text-purple-600"
    }
  ];

  const stakeholderGroups = [
    {
      name: "Executive Leadership",
      count: 12,
      engagement: 85,
      lastUpdate: "2 days ago"
    },
    {
      name: "Department Heads",
      count: 24,
      engagement: 78,
      lastUpdate: "1 week ago"
    },
    {
      name: "Project Teams",
      count: 156,
      engagement: 92,
      lastUpdate: "Yesterday"
    },
    {
      name: "End Users",
      count: 1240,
      engagement: 65,
      lastUpdate: "3 days ago"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-12 h-12 bg-accent text-white rounded-lg">
          <Share2 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Cascade Phase</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Communicate the Digital Evolution Roadmap to all stakeholders
          </p>
        </div>
      </div>

      {/* Progress Indicator */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Phase Progress</h2>
            <span className="text-sm text-gray-500">Step 3 of 6</span>
          </div>
          <Progress value={50} className="mb-2" />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Assess</span>
            <span>Strategize</span>
            <span className="font-semibold text-accent">Cascade</span>
            <span>Execute</span>
            <span>Navigate</span>
            <span>Deliver</span>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1 h-auto p-1">
          <TabsTrigger value="overview" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            Overview
          </TabsTrigger>
          <TabsTrigger value="documents" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            Documents
          </TabsTrigger>
          <TabsTrigger value="business-cases" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            <span className="hidden sm:inline">Business Cases</span>
            <span className="sm:hidden">Business</span>
          </TabsTrigger>
          <TabsTrigger value="communication" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            <span className="hidden sm:inline">Communication</span>
            <span className="sm:hidden">Comm</span>
          </TabsTrigger>
          <TabsTrigger value="stakeholders" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            <span className="hidden sm:inline">Stakeholders</span>
            <span className="sm:hidden">Stake</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Share2 className="h-5 w-5 mr-2" />
                Cascade Strategy
              </CardTitle>
              <CardDescription>
                Develop and execute comprehensive stakeholder communication strategy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Communication Objectives</h3>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-accent text-white rounded-full text-sm font-semibold">
                        1
                      </div>
                      <div>
                        <h4 className="font-semibold">Explain the Why</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Help stakeholders understand the rationale behind the digital transformation
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-accent text-white rounded-full text-sm font-semibold">
                        2
                      </div>
                      <div>
                        <h4 className="font-semibold">Present Business Value</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Demonstrate clear TCO and ROI calculations with compelling business cases
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-accent text-white rounded-full text-sm font-semibold">
                        3
                      </div>
                      <div>
                        <h4 className="font-semibold">Enable Articulation</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Ensure everyone can understand and communicate the roadmap
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Communication Channels</h3>
                  <div className="space-y-3">
                    {communicationChannels.map((channel) => {
                      const Icon = channel.icon;
                      return (
                        <div key={channel.title} className="flex items-center space-x-3 p-3 border rounded-lg">
                          <div className={`rounded-full p-2 ${channel.color}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm">{channel.title}</h4>
                            <p className="text-xs text-gray-500">{channel.description}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {channel.status}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <FileText className="h-5 w-5 mr-2" />
                  Documentation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  Upload and manage documents for stakeholder communication
                </p>
                <Button 
                  size="sm" 
                  className="w-full"
                  onClick={() => setActiveTab("documents")}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Manage Documents
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Users className="h-5 w-5 mr-2" />
                  Training Materials
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  Develop training content for different stakeholder groups
                </p>
                <Button 
                  size="sm" 
                  className="w-full"
                  onClick={() => setShowTrainingDialog(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Training Material
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Target className="h-5 w-5 mr-2" />
                  Feedback System
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  Set up feedback collection from all stakeholder groups
                </p>
                <Button size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Setup Feedback
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <DocumentList projectId={projectId} />
        </TabsContent>

        <TabsContent value="business-cases" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center">
                    <DollarSign className="h-5 w-5 mr-2" />
                    Business Cases
                  </CardTitle>
                  <CardDescription>
                    Well-crafted business cases with clear business value
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline"
                    className="border-purple-300 text-purple-700 hover:bg-purple-50"
                    onClick={() => generateMutation.mutate()}
                    disabled={generateMutation.isPending}
                  >
                    {generateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-2" />
                    )}
                    {generateMutation.isPending ? 'Generating...' : 'Auto-generate with AI'}
                  </Button>
                  <Button className="bg-accent text-white hover:bg-orange-600">
                    <Plus className="h-4 w-4 mr-2" />
                    New Business Case
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {loadingCases ? (
                  <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                  </div>
                ) : businessCases.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed rounded-lg">
                    <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                    <p className="text-gray-500 font-medium">No business cases yet</p>
                    <p className="text-sm text-gray-400 mt-1">Create your first business case to track ROI and investment</p>
                  </div>
                ) : (
                  businessCases.map((bc) => (
                    <div key={bc.id} className="border rounded-lg p-4 hover:border-purple-300 transition-colors">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold">{bc.title}</h3>
                        <Badge className={getApprovalBadgeStyle(bc.approvalStatus)}>
                          {bc.approvalStatus === 'under_review' ? 'Under Review' : 
                           bc.approvalStatus ? bc.approvalStatus.charAt(0).toUpperCase() + bc.approvalStatus.slice(1) : 'Pending'}
                        </Badge>
                      </div>
                      {bc.description && (
                        <p className="text-sm text-gray-600 mb-4">{bc.description}</p>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="text-gray-500">Investment</div>
                          <div className="font-semibold text-lg">{formatCurrency(bc.investmentRequired)}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Annual Savings</div>
                          <div className="font-semibold text-lg text-green-600">{formatCurrency(bc.expectedSavings)}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">ROI</div>
                          <div className="font-semibold text-lg text-green-600">{bc.roi ? `${bc.roi}%` : 'N/A'}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Payback</div>
                          <div className="font-semibold text-lg">{bc.paybackPeriod ? `${bc.paybackPeriod} months` : 'N/A'}</div>
                        </div>
                      </div>
                      <div className="mt-4 flex space-x-2">
                        <Button size="sm" variant="outline" onClick={() => openEditDialog(bc)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                        <Button size="sm" variant="outline">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                        <Button size="sm" variant="outline">
                          <Send className="h-4 w-4 mr-2" />
                          Share
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communication" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageSquare className="h-5 w-5 mr-2" />
                Communication Campaign
              </CardTitle>
              <CardDescription>
                Manage multi-channel communication strategy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="campaign-title">Campaign Title</Label>
                    <Input id="campaign-title" placeholder="Enter campaign title" />
                  </div>
                  <div>
                    <Label htmlFor="campaign-audience">Target Audience</Label>
                    <Input id="campaign-audience" placeholder="Select audience groups" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="campaign-message">Key Message</Label>
                  <Textarea 
                    id="campaign-message"
                    placeholder="Craft your key message about the digital transformation..."
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="launch-date">Launch Date</Label>
                    <Input id="launch-date" type="date" />
                  </div>
                  <div>
                    <Label htmlFor="campaign-type">Campaign Type</Label>
                    <Input id="campaign-type" placeholder="Email, Newsletter, Video, etc." />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline">Save Draft</Button>
                  <Button className="bg-accent text-white hover:bg-orange-600">
                    Launch Campaign
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stakeholders" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Stakeholder Engagement
              </CardTitle>
              <CardDescription>
                Monitor and manage stakeholder communication effectiveness
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stakeholderGroups.map((group) => (
                  <div key={group.name} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">{group.name}</h3>
                      <Badge variant="outline">{group.count} members</Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500 mb-1">Engagement Rate</div>
                        <div className="flex items-center space-x-2">
                          <Progress value={group.engagement} className="flex-1" />
                          <span className="font-semibold">{group.engagement}%</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500 mb-1">Last Communication</div>
                        <div className="font-semibold">{group.lastUpdate}</div>
                      </div>
                      <div>
                        <div className="text-gray-500 mb-1">Status</div>
                        <Badge className={group.engagement > 80 ? "bg-success text-white" : "bg-warning text-white"}>
                          {group.engagement > 80 ? "Engaged" : "Needs Attention"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Training Materials Upload Dialog */}
      <CreateDocumentDialog
        open={showTrainingDialog}
        onOpenChange={setShowTrainingDialog}
        projectId={projectId}
        defaultCategory="training"
        dialogTitle="Upload Training Material"
        dialogDescription="Upload training videos, podcasts, presentations, or other materials to help stakeholders understand the digital transformation process."
      />
      
      {/* Edit Business Case Dialog */}
      <Dialog open={!!editingCase} onOpenChange={(open) => !open && setEditingCase(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Business Case</DialogTitle>
            <DialogDescription>
              Update the business case details and financial projections.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                value={editFormData.title}
                onChange={(e) => setEditFormData({...editFormData, title: e.target.value})}
                placeholder="Business case title"
              />
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editFormData.description}
                onChange={(e) => setEditFormData({...editFormData, description: e.target.value})}
                placeholder="Describe the business case..."
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-investment">Investment Required ($)</Label>
                <Input
                  id="edit-investment"
                  type="number"
                  value={editFormData.investmentRequired}
                  onChange={(e) => setEditFormData({...editFormData, investmentRequired: e.target.value})}
                  placeholder="e.g., 500000"
                />
              </div>
              <div>
                <Label htmlFor="edit-savings">Expected Annual Savings ($)</Label>
                <Input
                  id="edit-savings"
                  type="number"
                  value={editFormData.expectedSavings}
                  onChange={(e) => setEditFormData({...editFormData, expectedSavings: e.target.value})}
                  placeholder="e.g., 200000"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="edit-roi">ROI (%)</Label>
                <Input
                  id="edit-roi"
                  type="number"
                  step="0.01"
                  value={editFormData.roi}
                  onChange={(e) => setEditFormData({...editFormData, roi: e.target.value})}
                  placeholder="e.g., 125"
                />
              </div>
              <div>
                <Label htmlFor="edit-payback">Payback Period (months)</Label>
                <Input
                  id="edit-payback"
                  type="number"
                  value={editFormData.paybackPeriod}
                  onChange={(e) => setEditFormData({...editFormData, paybackPeriod: e.target.value})}
                  placeholder="e.g., 18"
                />
              </div>
              <div>
                <Label htmlFor="edit-status">Approval Status</Label>
                <Select
                  value={editFormData.approvalStatus}
                  onValueChange={(value) => setEditFormData({...editFormData, approvalStatus: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="under_review">Under Review</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingCase(null)}>
              Cancel
            </Button>
            <Button 
              onClick={handleEditSave}
              disabled={updateMutation.isPending}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
