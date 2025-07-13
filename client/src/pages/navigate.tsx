import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Compass, 
  AlertTriangle, 
  Clock, 
  XCircle, 
  Zap,
  Plus,
  Search,
  Filter,
  TrendingUp,
  Users,
  Settings
} from "lucide-react";

export default function Navigate() {
  const [activeTab, setActiveTab] = useState("overview");
  const [showAddIssue, setShowAddIssue] = useState(false);

  const issueTypes = [
    { 
      type: "bottleneck", 
      icon: Clock, 
      label: "Bottleneck", 
      color: "bg-yellow-100 text-yellow-800 border-yellow-300",
      count: 3
    },
    { 
      type: "constraint", 
      icon: AlertTriangle, 
      label: "Constraint", 
      color: "bg-orange-100 text-orange-800 border-orange-300",
      count: 2
    },
    { 
      type: "blocker", 
      icon: XCircle, 
      label: "Blocker", 
      color: "bg-red-100 text-red-800 border-red-300",
      count: 1
    },
    { 
      type: "showstopper", 
      icon: Zap, 
      label: "Showstopper", 
      color: "bg-purple-100 text-purple-800 border-purple-300",
      count: 0
    }
  ];

  const sampleIssues = [
    {
      id: 1,
      title: "Data Migration Performance",
      description: "Legacy system integration causing 50% slowdown in data processing",
      type: "bottleneck",
      severity: "high",
      status: "open",
      affectedArea: "IT Infrastructure",
      assignee: "John Smith",
      createdAt: "2024-01-15",
      estimatedResolution: "2024-02-01"
    },
    {
      id: 2,
      title: "Budget Approval Delays",
      description: "Finance department approval process taking 2-3 weeks longer than expected",
      type: "constraint",
      severity: "medium",
      status: "in-progress",
      affectedArea: "Finance",
      assignee: "Sarah Johnson",
      createdAt: "2024-01-10",
      estimatedResolution: "2024-01-25"
    },
    {
      id: 3,
      title: "Vendor Security Certification",
      description: "Cloud provider missing required security certifications for compliance",
      type: "blocker",
      severity: "critical",
      status: "open",
      affectedArea: "Compliance",
      assignee: "Mike Chen",
      createdAt: "2024-01-12",
      estimatedResolution: "2024-02-15"
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500 text-white";
      case "high": return "bg-orange-500 text-white";
      case "medium": return "bg-yellow-500 text-white";
      case "low": return "bg-green-500 text-white";
      default: return "bg-gray-500 text-white";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open": return "bg-red-100 text-red-800";
      case "in-progress": return "bg-yellow-100 text-yellow-800";
      case "resolved": return "bg-green-100 text-green-800";
      case "closed": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-12 h-12 bg-warning text-white rounded-lg">
          <Compass className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Navigate Phase</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Identify and resolve constraints, bottlenecks, blockers, and showstoppers
          </p>
        </div>
      </div>

      {/* Progress Indicator */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Phase Progress</h2>
            <span className="text-sm text-gray-500">Step 5 of 6</span>
          </div>
          <Progress value={83.33} className="mb-2" />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Assess</span>
            <span>Strategize</span>
            <span>Cascade</span>
            <span>Execute</span>
            <span className="font-semibold text-warning">Navigate</span>
            <span>Deliver</span>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1 h-auto p-1">
          <TabsTrigger value="overview" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            Overview
          </TabsTrigger>
          <TabsTrigger value="issues" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            <span className="hidden sm:inline">Issues Tracker</span>
            <span className="sm:hidden">Issues</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            Analytics
          </TabsTrigger>
          <TabsTrigger value="resolution" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            Resolution
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Compass className="h-5 w-5 mr-2" />
                Navigation Dashboard
              </CardTitle>
              <CardDescription>
                Monitor and resolve project impediments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {issueTypes.map((issue) => {
                  const Icon = issue.icon;
                  return (
                    <div key={issue.type} className={`border rounded-lg p-4 ${issue.color}`}>
                      <div className="flex items-center space-x-3">
                        <Icon className="h-6 w-6" />
                        <div>
                          <div className="font-semibold">{issue.label}</div>
                          <div className="text-2xl font-bold">{issue.count}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Issues</CardTitle>
              <CardDescription>
                Latest constraints and blockers requiring attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sampleIssues.slice(0, 3).map((issue) => (
                  <div key={issue.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{issue.title}</h3>
                      <div className="flex space-x-2">
                        <Badge className={getSeverityColor(issue.severity)}>
                          {issue.severity}
                        </Badge>
                        <Badge variant="outline" className={getStatusColor(issue.status)}>
                          {issue.status}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                      {issue.description}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>Assigned to: {issue.assignee}</span>
                      <span>Est. Resolution: {issue.estimatedResolution}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="issues" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2" />
                    Issues Tracker
                  </CardTitle>
                  <CardDescription>
                    Track and manage all project impediments
                  </CardDescription>
                </div>
                <Button 
                  onClick={() => setShowAddIssue(!showAddIssue)}
                  className="bg-warning text-white hover:bg-yellow-600"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Issue
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Search and Filter */}
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input placeholder="Search issues..." className="pl-10" />
                    </div>
                  </div>
                  <Button variant="outline">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                </div>

                {/* Add Issue Form */}
                {showAddIssue && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Add New Issue</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="issue-title">Issue Title</Label>
                            <Input id="issue-title" placeholder="Enter issue title" />
                          </div>
                          <div>
                            <Label htmlFor="issue-type">Issue Type</Label>
                            <Select>
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="bottleneck">Bottleneck</SelectItem>
                                <SelectItem value="constraint">Constraint</SelectItem>
                                <SelectItem value="blocker">Blocker</SelectItem>
                                <SelectItem value="showstopper">Showstopper</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="issue-description">Description</Label>
                          <Textarea 
                            id="issue-description"
                            placeholder="Describe the issue in detail..."
                            rows={3}
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="issue-severity">Severity</Label>
                            <Select>
                              <SelectTrigger>
                                <SelectValue placeholder="Select severity" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="critical">Critical</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="affected-area">Affected Area</Label>
                            <Input id="affected-area" placeholder="e.g., IT Infrastructure" />
                          </div>
                          <div>
                            <Label htmlFor="assignee">Assignee</Label>
                            <Input id="assignee" placeholder="Assign to..." />
                          </div>
                        </div>
                        <div className="flex justify-end space-x-2">
                          <Button variant="outline" onClick={() => setShowAddIssue(false)}>
                            Cancel
                          </Button>
                          <Button className="bg-warning text-white hover:bg-yellow-600">
                            Create Issue
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Issues List */}
                <div className="space-y-4">
                  {sampleIssues.map((issue) => (
                    <Card key={issue.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <h3 className="font-semibold">{issue.title}</h3>
                            <Badge className={getSeverityColor(issue.severity)}>
                              {issue.severity}
                            </Badge>
                            <Badge variant="outline" className={getStatusColor(issue.status)}>
                              {issue.status}
                            </Badge>
                          </div>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline">Edit</Button>
                            <Button size="sm" variant="outline">Resolve</Button>
                          </div>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">{issue.description}</p>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-gray-500">Affected Area</div>
                            <div className="font-semibold">{issue.affectedArea}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Assignee</div>
                            <div className="font-semibold">{issue.assignee}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Created</div>
                            <div className="font-semibold">{issue.createdAt}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Est. Resolution</div>
                            <div className="font-semibold">{issue.estimatedResolution}</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Issue Analytics
              </CardTitle>
              <CardDescription>
                Analyze patterns and trends in project impediments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-4">Analytics dashboard coming soon</p>
                <p className="text-sm text-gray-400">
                  View trends, resolution times, and impact analysis
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resolution" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Resolution Framework
              </CardTitle>
              <CardDescription>
                Systematic approach to resolving project impediments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Resolution Process</h3>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-warning text-white rounded-full text-sm font-semibold">
                          1
                        </div>
                        <div>
                          <h4 className="font-semibold">Frame the Problem</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            Clearly define the issue and its impact
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-warning text-white rounded-full text-sm font-semibold">
                          2
                        </div>
                        <div>
                          <h4 className="font-semibold">Brainstorm Solutions</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            Generate multiple solution options
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-warning text-white rounded-full text-sm font-semibold">
                          3
                        </div>
                        <div>
                          <h4 className="font-semibold">Implement & Track</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            Execute solution and monitor progress
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Best Practices</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-warning rounded-full"></div>
                        <span className="text-sm">Escalate critical issues immediately</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-warning rounded-full"></div>
                        <span className="text-sm">Involve stakeholders in solution design</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-warning rounded-full"></div>
                        <span className="text-sm">Document lessons learned</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-warning rounded-full"></div>
                        <span className="text-sm">Regular progress reviews</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
