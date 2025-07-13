import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Plus, Edit, Trash2, Clock, DollarSign, Users } from "lucide-react";
import type { MasterVision, VisionGoal } from "@shared/schema";

interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: "high" | "medium" | "low";
  startDate: string;
  endDate: string;
  status: "planned" | "in-progress" | "completed";
  assignee: string;
  estimatedCost: number;
}

interface RoadmapBuilderProps {
  projectId: number;
}

export default function RoadmapBuilder({ projectId }: RoadmapBuilderProps) {
  const { toast } = useToast();
  
  // Fetch master visions for the project
  const { data: masterVisions = [] } = useQuery<MasterVision[]>({
    queryKey: [`/api/projects/${projectId}/master-visions`],
  });

  // Fetch all goals for the first master vision (if exists)
  const { data: allGoals = [] } = useQuery<VisionGoal[]>({
    queryKey: [`/api/master-visions/${masterVisions[0]?.id}/goals`],
    enabled: masterVisions.length > 0,
  });

  const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>([
    {
      id: "1",
      title: "Digital Skills Assessment",
      description: "Evaluate current digital capabilities across all departments",
      category: "People",
      priority: "high",
      startDate: "2024-02-01",
      endDate: "2024-02-28",
      status: "planned",
      assignee: "HR Team",
      estimatedCost: 15000
    },
    {
      id: "2",
      title: "Process Automation Platform",
      description: "Implement workflow automation for key business processes",
      category: "Technology",
      priority: "high",
      startDate: "2024-03-01",
      endDate: "2024-06-30",
      status: "planned",
      assignee: "IT Team",
      estimatedCost: 250000
    },
    {
      id: "3",
      title: "Change Management Training",
      description: "Prepare organization for digital transformation changes",
      category: "People",
      priority: "medium",
      startDate: "2024-04-01",
      endDate: "2024-05-31",
      status: "planned",
      assignee: "L&D Team",
      estimatedCost: 30000
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<RoadmapItem | null>(null);

  const categories = ["People", "Process", "Technology", "Strategy", "Culture"];
  const priorities = ["high", "medium", "low"];
  const statuses = ["planned", "in-progress", "completed"];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planned": return "bg-blue-100 text-blue-800";
      case "in-progress": return "bg-orange-100 text-orange-800";
      case "completed": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleAddItem = () => {
    const newItem: RoadmapItem = {
      id: Date.now().toString(),
      title: "",
      description: "",
      category: "",
      priority: "medium",
      startDate: "",
      endDate: "",
      status: "planned",
      assignee: "",
      estimatedCost: 0
    };
    setEditingItem(newItem);
    setShowAddForm(true);
  };

  const handleSaveItem = (item: RoadmapItem) => {
    if (roadmapItems.find(i => i.id === item.id)) {
      setRoadmapItems(items => items.map(i => i.id === item.id ? item : i));
    } else {
      setRoadmapItems(items => [...items, item]);
    }
    setShowAddForm(false);
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string) => {
    setRoadmapItems(items => items.filter(i => i.id !== id));
  };

  const handleBuildRoadmap = () => {
    if (allGoals.length === 0) {
      toast({
        title: "No Goals Found",
        description: "Please create goals in the Strategize section first to build a roadmap.",
        variant: "destructive",
      });
      return;
    }

    // Create roadmap items from goals and objectives, sorted by priority
    const goalsByPriority = allGoals
      .filter(goal => goal.type === 'goal')
      .sort((a, b) => {
        const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
        return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
      });

    const objectivesByPriority = allGoals
      .filter(goal => goal.type === 'objective')
      .sort((a, b) => {
        const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
        return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
      });

    const newRoadmapItems: RoadmapItem[] = [];
    let currentDate = new Date();
    let itemCounter = 1;

    // Add goals as major initiatives
    goalsByPriority.forEach((goal, index) => {
      const startDate = new Date(currentDate);
      const endDate = new Date(currentDate);
      endDate.setMonth(endDate.getMonth() + (goal.priority === 'high' ? 6 : goal.priority === 'medium' ? 8 : 12));

      const estimatedCost = goal.priority === 'high' ? 150000 : goal.priority === 'medium' ? 100000 : 75000;

      newRoadmapItems.push({
        id: `goal-${goal.id}`,
        title: goal.title,
        description: goal.description || `Strategic goal: ${goal.title}`,
        category: "Strategy",
        priority: goal.priority as "high" | "medium" | "low",
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        status: "planned",
        assignee: "Strategy Team",
        estimatedCost: estimatedCost
      });

      currentDate.setMonth(currentDate.getMonth() + 1); // Stagger start dates
    });

    // Add objectives as sub-initiatives
    objectivesByPriority.forEach((objective, index) => {
      const startDate = new Date(currentDate);
      const endDate = new Date(currentDate);
      endDate.setMonth(endDate.getMonth() + (objective.priority === 'high' ? 3 : objective.priority === 'medium' ? 4 : 6));

      const estimatedCost = objective.priority === 'high' ? 75000 : objective.priority === 'medium' ? 50000 : 35000;

      newRoadmapItems.push({
        id: `objective-${objective.id}`,
        title: objective.title,
        description: objective.description || `Implementation objective: ${objective.title}`,
        category: "Process",
        priority: objective.priority as "high" | "medium" | "low",
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        status: "planned",
        assignee: "Implementation Team",
        estimatedCost: estimatedCost
      });

      currentDate.setMonth(currentDate.getMonth() + 0.5); // Shorter stagger for objectives
    });

    // Clear existing items and add new ones
    setRoadmapItems(newRoadmapItems);

    toast({
      title: "Roadmap Generated",
      description: `Successfully created roadmap with ${newRoadmapItems.length} initiatives organized by priority.`,
    });
  };

  const totalCost = roadmapItems.reduce((sum, item) => sum + item.estimatedCost, 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Interactive Digital Evolution Roadmap
              </CardTitle>
              <CardDescription>
                Plan and track your digital transformation initiatives
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleBuildRoadmap} variant="outline" className="border-blue-500 text-blue-600 hover:bg-blue-50">
                <Calendar className="h-4 w-4 mr-2" />
                Build Roadmap
              </Button>
              <Button onClick={handleAddItem} className="bg-secondary text-white hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Add Initiative
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{roadmapItems.length}</div>
              <div className="text-sm text-gray-600">Total Initiatives</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {roadmapItems.filter(i => i.status === "completed").length}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {roadmapItems.filter(i => i.status === "in-progress").length}
              </div>
              <div className="text-sm text-gray-600">In Progress</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                ${totalCost.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Budget</div>
            </div>
          </div>

          {showAddForm && editingItem && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Add New Initiative</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveItem(editingItem);
                }} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Initiative Title</Label>
                      <Input
                        id="title"
                        value={editingItem.title}
                        onChange={(e) => setEditingItem({...editingItem, title: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={editingItem.category} onValueChange={(value) => setEditingItem({...editingItem, category: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={editingItem.description}
                      onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={editingItem.priority} onValueChange={(value: any) => setEditingItem({...editingItem, priority: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {priorities.map(priority => (
                            <SelectItem key={priority} value={priority}>
                              {priority.charAt(0).toUpperCase() + priority.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="startDate">Start Date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={editingItem.startDate}
                        onChange={(e) => setEditingItem({...editingItem, startDate: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endDate">End Date</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={editingItem.endDate}
                        onChange={(e) => setEditingItem({...editingItem, endDate: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cost">Estimated Cost</Label>
                      <Input
                        id="cost"
                        type="number"
                        value={editingItem.estimatedCost}
                        onChange={(e) => setEditingItem({...editingItem, estimatedCost: parseFloat(e.target.value) || 0})}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="assignee">Assignee</Label>
                    <Input
                      id="assignee"
                      value={editingItem.assignee}
                      onChange={(e) => setEditingItem({...editingItem, assignee: e.target.value})}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-secondary text-white hover:bg-green-700">
                      Save Initiative
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {roadmapItems.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-semibold text-lg">{item.title}</h3>
                      <Badge className={getPriorityColor(item.priority)}>
                        {item.priority}
                      </Badge>
                      <Badge className={getStatusColor(item.status)}>
                        {item.status}
                      </Badge>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingItem(item);
                          setShowAddForm(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">{item.description}</p>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>{item.startDate} - {item.endDate}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-gray-500" />
                      <span>${item.estimatedCost.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span>{item.assignee}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{item.category}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
