import React, { useState } from "react";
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
  X,
  Crown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import jsPDF from "jspdf";
import type { Project, MasterVision, VisionGoal } from "@shared/schema";
import ExecutiveSummary from "@/components/dashboard/executive-summary";

const navigationItems = [
  { name: "Home", href: "/", icon: Home },
  { name: "Assess", href: "/assess", icon: CheckCircle2, phase: 1, description: "Digital Maturity Index" },
  { name: "Strategize", href: "/strategize", icon: Target, phase: 2, description: "Evolution Roadmap" },
  { name: "Cascade", href: "/cascade", icon: Share2, phase: 3, description: "Stakeholder Communication" },
  { name: "Execute", href: "/execute", icon: Play, phase: 4, description: "Project Implementation" },
  { name: "Navigate", href: "/navigate", icon: Compass, phase: 5, description: "Issue Resolution" },
  { name: "Deliver", href: "/deliver", icon: Trophy, phase: 6, description: "Value Dashboard" },
];

const quickActions = [
  { name: "Executive Summary", icon: Crown },
  { name: "View Progress", icon: ChartLine },
  { name: "Export Report", icon: FileText },
  { name: "Manage Settings", icon: Settings },
];

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const [location] = useLocation();
  const [showExecutiveSummary, setShowExecutiveSummary] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  // Get projects data for report generation
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const handleExportReport = async () => {
    try {
      const pdf = new jsPDF();
      const pageHeight = pdf.internal.pageSize.height;
      let yPosition = 20;

      // Add title
      pdf.setFontSize(20);
      pdf.text("ASCEND Digital Transformation Report", 20, yPosition);
      yPosition += 15;

      pdf.setFontSize(12);
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, yPosition);
      yPosition += 20;

      // Executive Summary
      pdf.setFontSize(16);
      pdf.text("Executive Summary", 20, yPosition);
      yPosition += 10;
      
      pdf.setFontSize(10);
      const summaryText = "This report provides a comprehensive overview of your digital transformation journey using the ASCEND framework. The ASCEND methodology guides organizations through six structured phases: Assess, Strategize, Cascade, Execute, Navigate, and Deliver.";
      const summaryLines = pdf.splitTextToSize(summaryText, 170);
      pdf.text(summaryLines, 20, yPosition);
      yPosition += summaryLines.length * 5 + 10;

      // Projects Overview
      pdf.setFontSize(16);
      pdf.text("Active Projects", 20, yPosition);
      yPosition += 10;

      if (projects.length > 0) {
        projects.forEach((project, index) => {
          if (yPosition > pageHeight - 30) {
            pdf.addPage();
            yPosition = 20;
          }
          
          pdf.setFontSize(12);
          pdf.text(`${index + 1}. ${project.name}`, 25, yPosition);
          yPosition += 7;
          
          pdf.setFontSize(10);
          if (project.description) {
            const descLines = pdf.splitTextToSize(project.description, 160);
            pdf.text(descLines, 30, yPosition);
            yPosition += descLines.length * 5;
          }
          
          pdf.text(`Current Phase: ${project.currentPhase || 'Not started'}`, 30, yPosition);
          yPosition += 7;
          pdf.text(`Status: ${project.status || 'Active'}`, 30, yPosition);
          yPosition += 12;
        });
      } else {
        pdf.setFontSize(10);
        pdf.text("No active projects found.", 25, yPosition);
        yPosition += 15;
      }

      // ASCEND Framework Steps
      if (yPosition > pageHeight - 100) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(16);
      pdf.text("ASCEND Framework Overview", 20, yPosition);
      yPosition += 15;

      const steps = [
        {
          phase: "1. ASSESS",
          title: "Digital Maturity Assessment",
          description: "Evaluate current digital capabilities across People, Process, and Technology dimensions to establish baseline maturity levels."
        },
        {
          phase: "2. STRATEGIZE", 
          title: "Strategic Planning",
          description: "Define digital transformation vision, goals, and create comprehensive roadmap with timelines and resource allocation."
        },
        {
          phase: "3. CASCADE",
          title: "Stakeholder Communication", 
          description: "Communicate transformation strategy across the organization and ensure stakeholder alignment and buy-in."
        },
        {
          phase: "4. EXECUTE",
          title: "Implementation",
          description: "Execute transformation initiatives, manage projects, and implement solutions according to the strategic roadmap."
        },
        {
          phase: "5. NAVIGATE",
          title: "Issue Management",
          description: "Identify, track, and resolve issues that arise during transformation to maintain momentum and progress."
        },
        {
          phase: "6. DELIVER", 
          title: "Value Realization",
          description: "Track progress, measure value delivered, and demonstrate ROI of digital transformation initiatives."
        }
      ];

      steps.forEach((step) => {
        if (yPosition > pageHeight - 40) {
          pdf.addPage();
          yPosition = 20;
        }

        pdf.setFontSize(12);
        pdf.text(step.phase, 20, yPosition);
        yPosition += 7;
        
        pdf.setFontSize(11);
        pdf.text(step.title, 25, yPosition);
        yPosition += 7;
        
        pdf.setFontSize(9);
        const descLines = pdf.splitTextToSize(step.description, 165);
        pdf.text(descLines, 25, yPosition);
        yPosition += descLines.length * 4 + 8;
      });

      // Add footer
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.text(`Page ${i} of ${totalPages}`, 180, pageHeight - 10);
        pdf.text("ASCEND Digital Transformation Platform", 20, pageHeight - 10);
      }

      // Save the PDF
      pdf.save(`ASCEND_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      
    } catch (error) {
      console.error("Error generating PDF report:", error);
      alert("Failed to generate report. Please try again.");
    }
  };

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
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 hidden lg:block">Steps</h2>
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
              
              if (action.name === "Manage Settings") {
                return (
                  <Link key={action.name} href="/settings">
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
                  onClick={() => {
                    if (action.name === "Export Report") {
                      handleExportReport();
                    } else if (action.name === "Executive Summary") {
                      setShowExecutiveSummary(true);
                    }
                  }}
                >
                  <Icon className="h-4 w-4 mr-2 inline flex-shrink-0" />
                  <span className="truncate">{action.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Executive Summary Dialog */}
      <Dialog open={showExecutiveSummary} onOpenChange={setShowExecutiveSummary}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto" aria-describedby="executive-summary-description">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Crown className="h-5 w-5 mr-2 text-purple-600" />
              Executive Summary
            </DialogTitle>
            <div id="executive-summary-description" className="sr-only">
              Comprehensive business impact analysis combining momentum tracking and ROI dashboard insights for your digital transformation project.
            </div>
            <div className="flex items-center space-x-4 mt-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">
                  Select Project for Executive Summary
                </label>
                <Select 
                  value={selectedProjectId?.toString() || ""} 
                  onValueChange={(value) => setSelectedProjectId(Number(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose project to analyze" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(projects) && projects.map((project: any) => (
                      <SelectItem key={project.id} value={project.id.toString()}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </DialogHeader>
          
          <div className="mt-6">
            <ExecutiveSummary 
              projectId={selectedProjectId || undefined} 
              onClose={() => setShowExecutiveSummary(false)}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
