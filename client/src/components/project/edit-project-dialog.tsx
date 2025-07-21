import { useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { DollarSign, Calculator, Users, Clock, Target, TrendingUp } from "lucide-react";

interface EditProjectDialogProps {
  project: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EditProjectDialog({ project, open, onOpenChange }: EditProjectDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: project?.name || "",
    description: project?.description || "",
    
    // Financial Metrics
    initialInvestment: project?.initialInvestment || 0,
    operationalCostMonthly: project?.operationalCostMonthly || 0,
    maintenanceCostAnnual: project?.maintenanceCostAnnual || 0,
    trainingCost: project?.trainingCost || 0,
    
    // Business Impact Metrics
    expectedRevenueLift: project?.expectedRevenueLift || 0,
    costSavingsAnnual: project?.costSavingsAnnual || 0,
    efficiencyGainPercent: project?.efficiencyGainPercent || 0,
    timeToBreakeven: project?.timeToBreakeven || 12,
    
    // Customer & Market Metrics
    customerSatisfactionTarget: project?.customerSatisfactionTarget || 80,
    npsBaselineScore: project?.npsBaselineScore || 0,
    npsTargetScore: project?.npsTargetScore || 50,
    marketShareGrowthTarget: project?.marketShareGrowthTarget || 0,
    
    // Operational Metrics
    processTimeReductionPercent: project?.processTimeReductionPercent || 0,
    errorReductionPercent: project?.errorReductionPercent || 0,
    employeeProductivityGain: project?.employeeProductivityGain || 0,
    
    // Risk & Timeline
    riskLevel: project?.riskLevel || "medium",
    implementationTimeMonths: project?.implementationTimeMonths || 12,
    confidenceLevel: project?.confidenceLevel || 75,
  });

  const mutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return await apiRequest(`/api/projects/${project.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", project.id] });
      toast({
        title: "Success",
        description: "Project business metrics updated successfully",
      });
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update project metrics",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: typeof value === "string" && field !== "name" && field !== "description" && field !== "riskLevel" 
        ? parseFloat(value) || 0 
        : value
    }));
  };

  // Calculate estimated TCO
  const estimatedTCO = formData.initialInvestment + 
    (formData.operationalCostMonthly * formData.implementationTimeMonths) + 
    formData.maintenanceCostAnnual + 
    formData.trainingCost;

  // Calculate estimated ROI
  const totalBenefits = formData.expectedRevenueLift + formData.costSavingsAnnual;
  const estimatedROI = estimatedTCO > 0 ? ((totalBenefits - estimatedTCO) / estimatedTCO) * 100 : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Calculator className="h-5 w-5 mr-2" />
            Edit Project Business Metrics
          </DialogTitle>
          <DialogDescription>
            Configure financial and operational metrics to enable comprehensive ROI analysis
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Project Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="riskLevel">Risk Level</Label>
                <Select value={formData.riskLevel} onValueChange={(value) => handleChange("riskLevel", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low Risk</SelectItem>
                    <SelectItem value="medium">Medium Risk</SelectItem>
                    <SelectItem value="high">High Risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* Financial Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <DollarSign className="h-4 w-4 mr-2" />
                Financial Metrics (USD)
              </CardTitle>
              <CardDescription>Investment costs and expected financial returns</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="initialInvestment">Initial Investment</Label>
                <Input
                  id="initialInvestment"
                  type="number"
                  value={formData.initialInvestment}
                  onChange={(e) => handleChange("initialInvestment", e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="operationalCostMonthly">Operational Cost (Monthly)</Label>
                <Input
                  id="operationalCostMonthly"
                  type="number"
                  value={formData.operationalCostMonthly}
                  onChange={(e) => handleChange("operationalCostMonthly", e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="maintenanceCostAnnual">Maintenance Cost (Annual)</Label>
                <Input
                  id="maintenanceCostAnnual"
                  type="number"
                  value={formData.maintenanceCostAnnual}
                  onChange={(e) => handleChange("maintenanceCostAnnual", e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="trainingCost">Training Cost</Label>
                <Input
                  id="trainingCost"
                  type="number"
                  value={formData.trainingCost}
                  onChange={(e) => handleChange("trainingCost", e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="expectedRevenueLift">Expected Revenue Lift (Annual)</Label>
                <Input
                  id="expectedRevenueLift"
                  type="number"
                  value={formData.expectedRevenueLift}
                  onChange={(e) => handleChange("expectedRevenueLift", e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="costSavingsAnnual">Cost Savings (Annual)</Label>
                <Input
                  id="costSavingsAnnual"
                  type="number"
                  value={formData.costSavingsAnnual}
                  onChange={(e) => handleChange("costSavingsAnnual", e.target.value)}
                  placeholder="0"
                />
              </div>
            </CardContent>
          </Card>

          {/* Business Impact Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                Business Impact Metrics
              </CardTitle>
              <CardDescription>Operational improvements and business outcomes</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="efficiencyGainPercent">Efficiency Gain (%)</Label>
                <Input
                  id="efficiencyGainPercent"
                  type="number"
                  value={formData.efficiencyGainPercent}
                  onChange={(e) => handleChange("efficiencyGainPercent", e.target.value)}
                  placeholder="0"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <Label htmlFor="processTimeReductionPercent">Process Time Reduction (%)</Label>
                <Input
                  id="processTimeReductionPercent"
                  type="number"
                  value={formData.processTimeReductionPercent}
                  onChange={(e) => handleChange("processTimeReductionPercent", e.target.value)}
                  placeholder="0"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <Label htmlFor="errorReductionPercent">Error Reduction (%)</Label>
                <Input
                  id="errorReductionPercent"
                  type="number"
                  value={formData.errorReductionPercent}
                  onChange={(e) => handleChange("errorReductionPercent", e.target.value)}
                  placeholder="0"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <Label htmlFor="employeeProductivityGain">Employee Productivity Gain (%)</Label>
                <Input
                  id="employeeProductivityGain"
                  type="number"
                  value={formData.employeeProductivityGain}
                  onChange={(e) => handleChange("employeeProductivityGain", e.target.value)}
                  placeholder="0"
                  min="0"
                  max="100"
                />
              </div>
            </CardContent>
          </Card>

          {/* Customer & Market Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Users className="h-4 w-4 mr-2" />
                Customer & Market Metrics
              </CardTitle>
              <CardDescription>Customer satisfaction and market impact targets</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="customerSatisfactionTarget">Customer Satisfaction Target (%)</Label>
                <Input
                  id="customerSatisfactionTarget"
                  type="number"
                  value={formData.customerSatisfactionTarget}
                  onChange={(e) => handleChange("customerSatisfactionTarget", e.target.value)}
                  placeholder="80"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <Label htmlFor="marketShareGrowthTarget">Market Share Growth Target (%)</Label>
                <Input
                  id="marketShareGrowthTarget"
                  type="number"
                  value={formData.marketShareGrowthTarget}
                  onChange={(e) => handleChange("marketShareGrowthTarget", e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="npsBaselineScore">NPS Baseline Score</Label>
                <Input
                  id="npsBaselineScore"
                  type="number"
                  value={formData.npsBaselineScore}
                  onChange={(e) => handleChange("npsBaselineScore", e.target.value)}
                  placeholder="0"
                  min="-100"
                  max="100"
                />
              </div>
              <div>
                <Label htmlFor="npsTargetScore">NPS Target Score</Label>
                <Input
                  id="npsTargetScore"
                  type="number"
                  value={formData.npsTargetScore}
                  onChange={(e) => handleChange("npsTargetScore", e.target.value)}
                  placeholder="50"
                  min="-100"
                  max="100"
                />
              </div>
            </CardContent>
          </Card>

          {/* Timeline & Risk */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                Timeline & Risk Assessment
              </CardTitle>
              <CardDescription>Implementation timeline and confidence metrics</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="implementationTimeMonths">Implementation Time (Months)</Label>
                <Input
                  id="implementationTimeMonths"
                  type="number"
                  value={formData.implementationTimeMonths}
                  onChange={(e) => handleChange("implementationTimeMonths", e.target.value)}
                  placeholder="12"
                  min="1"
                />
              </div>
              <div>
                <Label htmlFor="timeToBreakeven">Time to Breakeven (Months)</Label>
                <Input
                  id="timeToBreakeven"
                  type="number"
                  value={formData.timeToBreakeven}
                  onChange={(e) => handleChange("timeToBreakeven", e.target.value)}
                  placeholder="12"
                  min="1"
                />
              </div>
              <div>
                <Label htmlFor="confidenceLevel">Confidence Level (%)</Label>
                <Input
                  id="confidenceLevel"
                  type="number"
                  value={formData.confidenceLevel}
                  onChange={(e) => handleChange("confidenceLevel", e.target.value)}
                  placeholder="75"
                  min="0"
                  max="100"
                />
              </div>
            </CardContent>
          </Card>

          {/* Calculated Metrics Preview */}
          <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Target className="h-4 w-4 mr-2" />
                Calculated Business Metrics Preview
              </CardTitle>
              <CardDescription>Real-time calculations based on your inputs</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border">
                <div className="text-sm text-gray-600 dark:text-gray-400">Estimated Total Cost of Ownership (TCO)</div>
                <div className="text-2xl font-bold text-red-600">
                  ${estimatedTCO.toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border">
                <div className="text-sm text-gray-600 dark:text-gray-400">Estimated Return on Investment (ROI)</div>
                <div className={`text-2xl font-bold ${estimatedROI >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {estimatedROI.toFixed(1)}%
                </div>
              </div>
            </CardContent>
          </Card>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save Business Metrics"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}