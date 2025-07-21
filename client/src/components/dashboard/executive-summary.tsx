import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import jsPDF from "jspdf";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ChevronDown,
  ChevronRight,
  Crown,
  Target,
  TrendingUp,
  DollarSign,
  Users,
  Zap,
  Award,
  Activity,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

interface ExecutiveSummaryProps {
  projectId?: number;
  onClose?: () => void;
}

export default function ExecutiveSummary({ projectId, onClose }: ExecutiveSummaryProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(true);

  const { data: masterVisions } = useQuery({
    queryKey: ["/api/master-visions", projectId, "goals"],
    enabled: !!projectId,
    retry: false,
  });

  const { data: projects } = useQuery({
    queryKey: ["/api/projects"],
    enabled: !!user,
    retry: false,
  });

  // Mock data combining Momentum Tracker and ROI Dashboard insights
  const executiveSummary = {
    visionTitle: "Digital Transformation Initiative 2025",
    overallHealth: "Good",
    healthScore: 76,
    keyHighlights: [
      "On track to achieve 120% ROI by Year 3",
      "User adoption at 78% and growing",
      "Cost savings of $1.25M already realized",
      "Customer satisfaction improved by 22%"
    ],
    criticalIssues: [
      "Innovation success rate below target (24% vs 30%)",
      "Idea-to-implementation speed needs improvement (45 days vs 30 target)"
    ],
    businessImpact: {
      financial: {
        totalInvestment: 1500000,
        projectedROI: 120,
        costSavingsRealized: 1250000,
        revenueGrowth: 18
      },
      operational: {
        processEfficiency: 35,
        cycleTimeReduction: 40,
        automationLevel: 62
      },
      customer: {
        satisfactionScore: 8.1,
        npsImprovement: 22,
        retentionRate: 91
      },
      innovation: {
        experimentsLaunched: 12,
        successRate: 24,
        timeToMarket: 45
      }
    },
    momentum: {
      initiativesOnTrack: 78,
      milestoneCompletion: 92,
      teamEngagement: 85,
      changeReadiness: 7.2
    },
    nextSteps: [
      "Focus innovation pipeline to improve success rates",
      "Accelerate idea-to-implementation processes",
      "Expand user adoption training programs",
      "Continue momentum on process optimization"
    ]
  };

  const selectedProject = Array.isArray(projects) 
    ? projects.find((p: any) => p.id === projectId)
    : null;

  const exportExecutiveSummaryToPDF = async () => {
    if (!selectedProject || !projectId) {
      console.error('No project selected for export');
      return;
    }

    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.width;
      const pageHeight = pdf.internal.pageSize.height;
      let yPosition = 20;

      // Header
      pdf.setFillColor(139, 92, 246); // Purple color
      pdf.rect(0, 0, pageWidth, 30, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.text('EXECUTIVE SUMMARY', 20, 18);
      pdf.setFontSize(12);
      pdf.text(`${selectedProject.name} - Digital Transformation Report`, 20, 25);
      
      yPosition = 45;
      pdf.setTextColor(0, 0, 0);

      // Date and overall health
      pdf.setFontSize(10);
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, yPosition);
      pdf.text(`Overall Health Score: ${executiveSummary.healthScore}% (${executiveSummary.overallHealth})`, pageWidth - 80, yPosition);
      yPosition += 15;

      // Key Achievements Section
      pdf.setFontSize(14);
      pdf.setTextColor(34, 197, 94); // Green
      pdf.text('KEY ACHIEVEMENTS', 20, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      executiveSummary.keyHighlights.forEach((achievement, index) => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = 20;
        }
        pdf.text(`✓ ${achievement}`, 25, yPosition);
        yPosition += 6;
      });
      yPosition += 10;

      // Critical Issues Section
      if (executiveSummary.criticalIssues.length > 0) {
        pdf.setFontSize(14);
        pdf.setTextColor(239, 68, 68); // Red
        pdf.text('AREAS REQUIRING ATTENTION', 20, yPosition);
        yPosition += 8;

        pdf.setFontSize(10);
        pdf.setTextColor(0, 0, 0);
        executiveSummary.criticalIssues.forEach((issue, index) => {
          if (yPosition > pageHeight - 30) {
            pdf.addPage();
            yPosition = 20;
          }
          pdf.text(`⚠ ${issue}`, 25, yPosition);
          yPosition += 6;
        });
        yPosition += 10;
      }

      // Business Impact Overview
      if (yPosition > pageHeight - 80) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(14);
      pdf.setTextColor(59, 130, 246); // Blue
      pdf.text('BUSINESS IMPACT OVERVIEW', 20, yPosition);
      yPosition += 10;

      // Financial Performance
      pdf.setFontSize(12);
      pdf.setTextColor(34, 197, 94); // Green
      pdf.text('Financial Performance', 20, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`3-Year ROI: ${executiveSummary.businessImpact.financial.projectedROI}%`, 25, yPosition);
      yPosition += 5;
      pdf.text(`Cost Savings Achieved: ${formatCurrency(executiveSummary.businessImpact.financial.costSavingsRealized)}`, 25, yPosition);
      yPosition += 5;
      pdf.text(`Revenue Growth: ${executiveSummary.businessImpact.financial.revenueGrowth}%`, 25, yPosition);
      yPosition += 5;
      pdf.text(`Investment Recovery: 83%`, 25, yPosition);
      yPosition += 12;

      // Operational Excellence
      pdf.setFontSize(12);
      pdf.setTextColor(251, 146, 60); // Orange
      pdf.text('Operational Excellence', 20, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Process Efficiency Gain: ${executiveSummary.businessImpact.operational.processEfficiency}%`, 25, yPosition);
      yPosition += 5;
      pdf.text(`Cycle Time Reduction: ${executiveSummary.businessImpact.operational.cycleTimeReduction}%`, 25, yPosition);
      yPosition += 5;
      pdf.text(`Automation Level: ${executiveSummary.businessImpact.operational.automationLevel}%`, 25, yPosition);
      yPosition += 12;

      // Customer Impact
      pdf.setFontSize(12);
      pdf.setTextColor(59, 130, 246); // Blue
      pdf.text('Customer Impact', 20, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Customer Satisfaction: ${executiveSummary.businessImpact.customer.satisfactionScore}/10`, 25, yPosition);
      yPosition += 5;
      pdf.text(`NPS Improvement: +${executiveSummary.businessImpact.customer.npsImprovement} points`, 25, yPosition);
      yPosition += 5;
      pdf.text(`Customer Retention: ${executiveSummary.businessImpact.customer.retentionRate}%`, 25, yPosition);
      yPosition += 12;

      // Momentum & Innovation
      pdf.setFontSize(12);
      pdf.setTextColor(139, 92, 246); // Purple
      pdf.text('Momentum & Innovation', 20, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Initiatives On Track: ${executiveSummary.momentum.initiativesOnTrack}%`, 25, yPosition);
      yPosition += 5;
      pdf.text(`Team Engagement: ${executiveSummary.momentum.teamEngagement}%`, 25, yPosition);
      yPosition += 5;
      pdf.text(`Change Readiness: ${executiveSummary.momentum.changeReadiness}/10`, 25, yPosition);
      yPosition += 5;
      pdf.text(`Experiments Launched: ${executiveSummary.businessImpact.innovation.experimentsLaunched} per quarter`, 25, yPosition);
      yPosition += 15;

      // Strategic Next Steps
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(14);
      pdf.setTextColor(139, 92, 246); // Purple
      pdf.text('STRATEGIC NEXT STEPS', 20, yPosition);
      yPosition += 10;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      executiveSummary.nextSteps.forEach((step, index) => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = 20;
        }
        pdf.text(`${index + 1}. ${step}`, 25, yPosition);
        yPosition += 6;
      });

      // Footer
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(128, 128, 128);
        pdf.text(`Page ${i} of ${totalPages}`, pageWidth - 30, pageHeight - 10);
        pdf.text(`Executive Summary - ${selectedProject.name}`, 20, pageHeight - 10);
      }

      // Save the PDF
      pdf.save(`Executive_Summary_${selectedProject.name}_${new Date().toISOString().split('T')[0]}.pdf`);
      
    } catch (error) {
      console.error("Error generating executive summary PDF:", error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getHealthColor = (score: number) => {
    if (score >= 85) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 70) return "text-blue-600 bg-blue-50 border-blue-200";
    if (score >= 55) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getHealthIcon = (score: number) => {
    if (score >= 85) return <CheckCircle className="h-5 w-5 text-green-600" />;
    if (score >= 70) return <Activity className="h-5 w-5 text-blue-600" />;
    return <AlertCircle className="h-5 w-5 text-yellow-600" />;
  };

  if (!projectId || !selectedProject) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="text-center">
            <Crown className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">Select a Project</h3>
            <p className="text-sm text-gray-400">
              Choose a project to view the executive summary
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-purple-100/50 dark:hover:bg-purple-900/30 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-purple-600" />
                <div>
                  <CardTitle className="text-xl text-purple-800 dark:text-purple-200">
                    Executive Summary - {selectedProject.name}
                  </CardTitle>
                  <CardDescription className="text-purple-600 dark:text-purple-300">
                    Master Vision Business Impact Analysis
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${getHealthColor(executiveSummary.healthScore)}`}>
                  {getHealthIcon(executiveSummary.healthScore)}
                  <span className="text-sm font-medium">
                    {executiveSummary.overallHealth} ({executiveSummary.healthScore}%)
                  </span>
                </div>
                {isOpen ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-6">
            {/* Key Highlights */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <Award className="h-5 w-5 mr-2 text-gold-600" />
                Key Achievements
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {executiveSummary.keyHighlights.map((highlight, index) => (
                  <div key={index} className="flex items-center space-x-2 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span className="text-sm text-green-800 dark:text-green-200">{highlight}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Critical Issues */}
            {executiveSummary.criticalIssues.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center">
                  <AlertCircle className="h-5 w-5 mr-2 text-red-600" />
                  Areas Requiring Attention
                </h3>
                <div className="space-y-2">
                  {executiveSummary.criticalIssues.map((issue, index) => (
                    <div key={index} className="flex items-center space-x-2 p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                      <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                      <span className="text-sm text-red-800 dark:text-red-200">{issue}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Business Impact Dashboard */}
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
                Business Impact Overview
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Financial Impact */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center">
                      <DollarSign className="h-4 w-4 mr-2 text-green-600" />
                      Financial Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {executiveSummary.businessImpact.financial.projectedROI}%
                        </div>
                        <div className="text-xs text-gray-600">3-Year ROI</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {formatCurrency(executiveSummary.businessImpact.financial.costSavingsRealized)}
                        </div>
                        <div className="text-xs text-gray-600">Cost Savings</div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Investment Recovery</span>
                        <span>83%</span>
                      </div>
                      <Progress value={83} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Revenue Growth</span>
                        <span>{executiveSummary.businessImpact.financial.revenueGrowth}%</span>
                      </div>
                      <Progress value={executiveSummary.businessImpact.financial.revenueGrowth} className="h-2" />
                    </div>
                  </CardContent>
                </Card>

                {/* Operational Excellence */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center">
                      <Zap className="h-4 w-4 mr-2 text-orange-600" />
                      Operational Excellence
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">
                          {executiveSummary.businessImpact.operational.processEfficiency}%
                        </div>
                        <div className="text-xs text-gray-600">Efficiency Gain</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {executiveSummary.businessImpact.operational.cycleTimeReduction}%
                        </div>
                        <div className="text-xs text-gray-600">Cycle Reduction</div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Automation Level</span>
                        <span>{executiveSummary.businessImpact.operational.automationLevel}%</span>
                      </div>
                      <Progress value={executiveSummary.businessImpact.operational.automationLevel} className="h-2" />
                    </div>
                  </CardContent>
                </Card>

                {/* Customer Impact */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center">
                      <Users className="h-4 w-4 mr-2 text-blue-600" />
                      Customer Impact
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {executiveSummary.businessImpact.customer.satisfactionScore}/10
                        </div>
                        <div className="text-xs text-gray-600">Satisfaction</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          +{executiveSummary.businessImpact.customer.npsImprovement}
                        </div>
                        <div className="text-xs text-gray-600">NPS Points</div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Customer Retention</span>
                        <span>{executiveSummary.businessImpact.customer.retentionRate}%</span>
                      </div>
                      <Progress value={executiveSummary.businessImpact.customer.retentionRate} className="h-2" />
                    </div>
                  </CardContent>
                </Card>

                {/* Momentum & Innovation */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center">
                      <Activity className="h-4 w-4 mr-2 text-purple-600" />
                      Momentum & Innovation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {executiveSummary.momentum.initiativesOnTrack}%
                        </div>
                        <div className="text-xs text-gray-600">On Track</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-600">
                          {executiveSummary.businessImpact.innovation.experimentsLaunched}
                        </div>
                        <div className="text-xs text-gray-600">Experiments</div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Team Engagement</span>
                        <span>{executiveSummary.momentum.teamEngagement}%</span>
                      </div>
                      <Progress value={executiveSummary.momentum.teamEngagement} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Change Readiness</span>
                        <span>{executiveSummary.momentum.changeReadiness}/10</span>
                      </div>
                      <Progress value={executiveSummary.momentum.changeReadiness * 10} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Next Steps */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <Target className="h-5 w-5 mr-2 text-purple-600" />
                Strategic Next Steps
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {executiveSummary.nextSteps.map((step, index) => (
                  <div key={index} className="flex items-center space-x-2 p-3 bg-purple-50 dark:bg-purple-950 rounded-lg">
                    <div className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </div>
                    <span className="text-sm text-purple-800 dark:text-purple-200">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  onClose?.();
                  // Set project context in localStorage for the deliver page to pick up
                  if (projectId) {
                    localStorage.setItem('selectedProjectId', projectId.toString());
                  }
                  // Navigate to deliver page with ROI tab parameter
                  window.location.href = '/deliver?tab=roi';
                }}
              >
                <DollarSign className="h-4 w-4 mr-2" />
                View Full ROI Analysis
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  onClose?.();
                  // Set project context in localStorage for the deliver page to pick up
                  if (projectId) {
                    localStorage.setItem('selectedProjectId', projectId.toString());
                  }
                  // Navigate to deliver page with momentum tab parameter
                  window.location.href = '/deliver?tab=momentum';
                }}
              >
                <Activity className="h-4 w-4 mr-2" />
                View Momentum Details
              </Button>
              <Button 
                className="bg-purple-600 hover:bg-purple-700" 
                size="sm"
                onClick={exportExecutiveSummaryToPDF}
                disabled={!selectedProject || !projectId}
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Export Executive Report
              </Button>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}