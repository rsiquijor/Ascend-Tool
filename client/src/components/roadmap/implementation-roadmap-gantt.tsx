import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar, 
  Download, 
  TrendingUp, 
  Target, 
  Clock, 
  Users, 
  Settings, 
  Monitor,
  CheckCircle2,
  AlertTriangle,
  Star,
  BarChart3,
  FileText,
  MapPin
} from "lucide-react";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface AssessmentScores {
  people: number;
  processes: number;
  technology: number;
  overall: number;
}

interface RoadmapMilestone {
  id: string;
  title: string;
  description: string;
  category: 'people' | 'processes' | 'technology' | 'strategic';
  priority: 'high' | 'medium' | 'low';
  startDate: string;
  endDate: string;
  duration: number; // in months
  effort: 'low' | 'medium' | 'high';
  cost: string;
  benefits: string[];
  deliverables: string[];
  prerequisites: string[];
  keyStakeholders: string[];
  riskLevel: 'low' | 'medium' | 'high';
  expectedROI: string;
  successMetrics: string[];
}

interface ImplementationRoadmapGanttProps {
  scores: AssessmentScores;
  isOpen: boolean;
  onClose: () => void;
}

export function ImplementationRoadmapGantt({ scores, isOpen, onClose }: ImplementationRoadmapGanttProps) {
  const [activeTab, setActiveTab] = useState("gantt");

  // Generate roadmap based on assessment scores
  const generateRoadmapMilestones = (scores: AssessmentScores): RoadmapMilestone[] => {
    const milestones: RoadmapMilestone[] = [];
    const currentDate = new Date();
    
    // Define priority milestones based on scores
    const priorityMilestones = [
      {
        id: "foundation",
        title: "Digital Foundation Assessment & Planning",
        description: "Comprehensive evaluation of current digital maturity and strategic planning for transformation",
        category: "strategic" as const,
        priority: "high" as const,
        duration: 2,
        effort: "medium" as const,
        cost: "$25,000 - $50,000",
        benefits: [
          "Clear understanding of current digital maturity",
          "Structured transformation roadmap",
          "Stakeholder alignment and buy-in",
          "Risk identification and mitigation planning"
        ],
        deliverables: [
          "Digital Maturity Assessment Report",
          "Transformation Strategy Document",
          "Stakeholder Engagement Plan",
          "Risk Register and Mitigation Strategies"
        ],
        prerequisites: ["Executive sponsorship", "Cross-functional team formation"],
        keyStakeholders: ["C-Suite", "IT Leadership", "Business Unit Heads"],
        riskLevel: "low" as const,
        expectedROI: "Foundation for 15-25% efficiency gains",
        successMetrics: ["100% stakeholder engagement", "Approved transformation budget", "Clear KPI framework"]
      }
    ];

    // Add specific milestones based on low scoring areas
    if (scores.people < 50) {
      priorityMilestones.push({
        id: "digital-skills",
        title: "Digital Skills Development Program",
        description: "Comprehensive training and upskilling initiative to build digital capabilities across the organization",
        category: "people" as const,
        priority: "high" as const,
        duration: 6,
        effort: "high" as const,
        cost: "$100,000 - $250,000",
        benefits: [
          "40% improvement in digital literacy",
          "Reduced resistance to digital transformation",
          "Enhanced productivity and efficiency",
          "Better adoption of new technologies"
        ],
        deliverables: [
          "Digital Competency Framework",
          "Training Curriculum and Materials",
          "Certification Program",
          "Skills Assessment Dashboard"
        ],
        prerequisites: ["Skills gap analysis", "Learning management system setup"],
        keyStakeholders: ["HR Leadership", "Learning & Development", "Department Managers"],
        riskLevel: "medium" as const,
        expectedROI: "25-40% productivity increase",
        successMetrics: ["90% training completion rate", "25% skill improvement scores", "Reduced support tickets"]
      });
    }

    if (scores.processes < 50) {
      priorityMilestones.push({
        id: "process-automation",
        title: "Core Process Automation Initiative",
        description: "Automate key business processes to improve efficiency and reduce manual work",
        category: "processes" as const,
        priority: "high" as const,
        duration: 8,
        effort: "high" as const,
        cost: "$150,000 - $400,000",
        benefits: [
          "50-70% reduction in processing time",
          "Eliminated manual errors",
          "Improved compliance and auditability",
          "24/7 process availability"
        ],
        deliverables: [
          "Process Automation Platform",
          "Automated Workflow Designs",
          "Integration Framework",
          "Monitoring and Analytics Dashboard"
        ],
        prerequisites: ["Process mapping", "Technology platform selection"],
        keyStakeholders: ["Operations Teams", "IT Development", "Compliance Officers"],
        riskLevel: "medium" as const,
        expectedROI: "200-300% within 18 months",
        successMetrics: ["70% process automation rate", "50% time reduction", "Zero processing errors"]
      });
    }

    if (scores.technology < 50) {
      priorityMilestones.push({
        id: "cloud-migration",
        title: "Cloud Infrastructure Migration",
        description: "Migrate legacy systems to cloud infrastructure for improved scalability and performance",
        category: "technology" as const,
        priority: "high" as const,
        duration: 10,
        effort: "high" as const,
        cost: "$200,000 - $500,000",
        benefits: [
          "99.9% system uptime and reliability",
          "50% reduction in infrastructure costs",
          "Enhanced security and compliance",
          "Improved scalability and flexibility"
        ],
        deliverables: [
          "Cloud Architecture Design",
          "Migration Strategy and Timeline",
          "Security and Compliance Framework",
          "Disaster Recovery Plan"
        ],
        prerequisites: ["Cloud provider selection", "Security assessment"],
        keyStakeholders: ["IT Infrastructure", "Security Team", "Vendor Management"],
        riskLevel: "high" as const,
        expectedROI: "30-50% cost savings annually",
        successMetrics: ["100% system migration", "99.9% uptime", "50% cost reduction"]
      });
    }

    // Add strategic milestones
    priorityMilestones.push(
      {
        id: "data-analytics",
        title: "Advanced Analytics & AI Implementation",
        description: "Implement advanced analytics and AI capabilities to drive data-driven decision making",
        category: "technology" as const,
        priority: "medium" as const,
        duration: 12,
        effort: "high" as const,
        cost: "$300,000 - $750,000",
        benefits: [
          "Predictive insights for better decision making",
          "Automated anomaly detection",
          "Personalized customer experiences",
          "Optimized operational efficiency"
        ],
        deliverables: [
          "Data Lake and Analytics Platform",
          "AI/ML Model Library",
          "Business Intelligence Dashboards",
          "Predictive Analytics Framework"
        ],
        prerequisites: ["Data governance framework", "Analytics team formation"],
        keyStakeholders: ["Data Scientists", "Business Analysts", "Product Teams"],
        riskLevel: "medium" as const,
        expectedROI: "15-25% revenue increase",
        successMetrics: ["10+ AI models deployed", "80% data accuracy", "25% faster insights"]
      },
      {
        id: "digital-customer",
        title: "Digital Customer Experience Platform",
        description: "Create seamless digital touchpoints and personalized customer experiences across all channels",
        category: "strategic" as const,
        priority: "medium" as const,
        duration: 9,
        effort: "high" as const,
        cost: "$250,000 - $600,000",
        benefits: [
          "30% improvement in customer satisfaction",
          "Omnichannel customer experience",
          "Reduced customer service costs",
          "Increased customer lifetime value"
        ],
        deliverables: [
          "Customer Experience Platform",
          "Omnichannel Integration",
          "Personalization Engine",
          "Customer Journey Analytics"
        ],
        prerequisites: ["Customer journey mapping", "Technology platform selection"],
        keyStakeholders: ["Marketing Teams", "Customer Service", "UX/UI Designers"],
        riskLevel: "medium" as const,
        expectedROI: "20-35% customer retention increase",
        successMetrics: ["90% customer satisfaction", "50% faster resolution", "25% revenue growth"]
      }
    );

    // Calculate dates and assign to milestones
    let startDate = new Date(currentDate);
    
    priorityMilestones.forEach((milestone, index) => {
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + milestone.duration);
      
      milestones.push({
        ...milestone,
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0]
      });
      
      // Next milestone starts 1 month after this one begins (allowing overlap)
      startDate = new Date(startDate);
      startDate.setMonth(startDate.getMonth() + 1);
    });

    return milestones;
  };

  const milestones = generateRoadmapMilestones(scores);

  // Calculate GANTT chart dimensions and positioning
  const totalMonths = 24;
  const monthWidth = 40;
  const milestoneHeight = 40;
  const chartWidth = totalMonths * monthWidth;

  const generateMonthHeaders = () => {
    const headers = [];
    const currentDate = new Date();
    for (let i = 0; i < totalMonths; i++) {
      const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
      headers.push({
        month: monthDate.toLocaleDateString('en-US', { month: 'short' }),
        year: monthDate.getFullYear(),
        index: i
      });
    }
    return headers;
  };

  const calculateBarPosition = (startDate: string, endDate: string) => {
    const currentDate = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const startMonthDiff = (start.getFullYear() - currentDate.getFullYear()) * 12 + 
                          (start.getMonth() - currentDate.getMonth());
    const duration = (end.getFullYear() - start.getFullYear()) * 12 + 
                    (end.getMonth() - start.getMonth());
    
    return {
      left: Math.max(0, startMonthDiff * monthWidth),
      width: Math.max(monthWidth, duration * monthWidth)
    };
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'people': return Users;
      case 'processes': return Settings;
      case 'technology': return Monitor;
      case 'strategic': return Target;
      default: return Target;
    }
  };

  const exportToPDF = async () => {
    try {
      const element = document.getElementById('roadmap-content');
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4');
      
      // Add title page
      pdf.setFontSize(20);
      pdf.text('Implementation Roadmap GANTT Chart', 20, 30);
      pdf.setFontSize(12);
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 45);
      pdf.text(`Based on Digital Maturity Assessment Scores:`, 20, 60);
      pdf.text(`• People: ${scores.people}%`, 30, 75);
      pdf.text(`• Processes: ${scores.processes}%`, 30, 85);
      pdf.text(`• Technology: ${scores.technology}%`, 30, 95);
      pdf.text(`• Overall: ${scores.overall}%`, 30, 105);

      // Add chart
      pdf.addPage();
      const imgWidth = 277; // A4 landscape width in mm minus margins
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);

      // Add milestones details
      milestones.forEach((milestone, index) => {
        pdf.addPage();
        pdf.setFontSize(16);
        pdf.text(`${index + 1}. ${milestone.title}`, 20, 30);
        
        pdf.setFontSize(12);
        let yPos = 45;
        
        pdf.text(`Description: ${milestone.description}`, 20, yPos);
        yPos += 15;
        
        pdf.text(`Duration: ${milestone.duration} months`, 20, yPos);
        pdf.text(`Priority: ${milestone.priority}`, 120, yPos);
        yPos += 10;
        
        pdf.text(`Expected Cost: ${milestone.cost}`, 20, yPos);
        pdf.text(`Expected ROI: ${milestone.expectedROI}`, 120, yPos);
        yPos += 15;
        
        pdf.text('Key Benefits:', 20, yPos);
        yPos += 10;
        milestone.benefits.forEach(benefit => {
          pdf.text(`• ${benefit}`, 25, yPos);
          yPos += 8;
        });
        
        yPos += 5;
        pdf.text('Deliverables:', 20, yPos);
        yPos += 10;
        milestone.deliverables.forEach(deliverable => {
          pdf.text(`• ${deliverable}`, 25, yPos);
          yPos += 8;
        });
        
        if (milestone.prerequisites.length > 0) {
          yPos += 5;
          pdf.text('Prerequisites:', 20, yPos);
          yPos += 10;
          milestone.prerequisites.forEach(prereq => {
            pdf.text(`• ${prereq}`, 25, yPos);
            yPos += 8;
          });
        }
      });

      pdf.save(`implementation-roadmap-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Calendar className="h-6 w-6 mr-2" />
            Implementation Roadmap GANTT Chart
          </DialogTitle>
          <DialogDescription>
            Strategic roadmap with milestones, deliverables, and expected benefits based on your digital maturity assessment
          </DialogDescription>
        </DialogHeader>

        <div id="roadmap-content" className="overflow-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex justify-between items-center mb-4">
              <TabsList className="grid w-auto grid-cols-3">
                <TabsTrigger value="gantt">GANTT View</TabsTrigger>
                <TabsTrigger value="milestones">Milestones</TabsTrigger>
                <TabsTrigger value="benefits">Benefits Analysis</TabsTrigger>
              </TabsList>
              
              <Button onClick={exportToPDF} className="ml-auto">
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>

            <TabsContent value="gantt" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Project Timeline Overview</CardTitle>
                  <CardDescription>
                    24-month implementation roadmap with overlapping initiatives
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <div className="min-w-max">
                      {/* Month Headers */}
                      <div className="flex mb-4">
                        <div className="w-64 flex-shrink-0"></div>
                        <div className="flex">
                          {generateMonthHeaders().map((header, index) => (
                            <div 
                              key={index} 
                              className="text-xs text-center border-r border-gray-200 dark:border-gray-700"
                              style={{ width: monthWidth }}
                            >
                              <div className="font-semibold">{header.month}</div>
                              <div className="text-gray-500">{header.year}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* GANTT Bars */}
                      <div className="space-y-3">
                        {milestones.map((milestone, index) => {
                          const position = calculateBarPosition(milestone.startDate, milestone.endDate);
                          const Icon = getCategoryIcon(milestone.category);
                          
                          return (
                            <div key={milestone.id} className="flex items-center">
                              <div className="w-64 flex-shrink-0 pr-4">
                                <div className="flex items-center space-x-2">
                                  <Icon className="h-4 w-4 text-gray-600" />
                                  <div>
                                    <div className="font-medium text-sm">{milestone.title}</div>
                                    <div className="flex items-center space-x-2 mt-1">
                                      <Badge variant="secondary" className="text-xs">
                                        {milestone.category}
                                      </Badge>
                                      <Badge 
                                        variant={milestone.priority === 'high' ? 'destructive' : 
                                               milestone.priority === 'medium' ? 'default' : 'secondary'}
                                        className="text-xs"
                                      >
                                        {milestone.priority}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="relative flex-1" style={{ height: milestoneHeight }}>
                                <div 
                                  className={`absolute top-2 rounded-lg ${getPriorityColor(milestone.priority)} opacity-80 flex items-center justify-center text-white text-xs font-medium`}
                                  style={{
                                    left: position.left,
                                    width: position.width,
                                    height: milestoneHeight - 16
                                  }}
                                >
                                  {milestone.duration}mo
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Legend */}
                      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <h4 className="font-semibold mb-2">Legend</h4>
                        <div className="flex flex-wrap gap-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-red-500 rounded"></div>
                            <span className="text-sm">High Priority</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                            <span className="text-sm">Medium Priority</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-green-500 rounded"></div>
                            <span className="text-sm">Low Priority</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="milestones" className="space-y-4">
              {milestones.map((milestone, index) => {
                const Icon = getCategoryIcon(milestone.category);
                return (
                  <Card key={milestone.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Icon className="h-5 w-5" />
                          <span>{index + 1}. {milestone.title}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={milestone.priority === 'high' ? 'destructive' : 
                                       milestone.priority === 'medium' ? 'default' : 'secondary'}>
                            {milestone.priority} priority
                          </Badge>
                          <Badge variant="outline">{milestone.duration} months</Badge>
                        </div>
                      </CardTitle>
                      <CardDescription>{milestone.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-semibold mb-2 flex items-center">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            Key Benefits
                          </h4>
                          <ul className="space-y-1">
                            {milestone.benefits.map((benefit, idx) => (
                              <li key={idx} className="text-sm text-green-600 dark:text-green-400">
                                • {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2 flex items-center">
                            <FileText className="h-4 w-4 mr-1" />
                            Deliverables
                          </h4>
                          <ul className="space-y-1">
                            {milestone.deliverables.map((deliverable, idx) => (
                              <li key={idx} className="text-sm text-blue-600 dark:text-blue-400">
                                • {deliverable}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div>
                          <span className="font-medium text-sm">Expected Cost:</span>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{milestone.cost}</p>
                        </div>
                        <div>
                          <span className="font-medium text-sm">Expected ROI:</span>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{milestone.expectedROI}</p>
                        </div>
                        <div>
                          <span className="font-medium text-sm">Risk Level:</span>
                          <Badge variant={milestone.riskLevel === 'high' ? 'destructive' : 
                                       milestone.riskLevel === 'medium' ? 'default' : 'secondary'}>
                            {milestone.riskLevel}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </TabsContent>

            <TabsContent value="benefits" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Transformation Benefits Analysis
                  </CardTitle>
                  <CardDescription>
                    Expected outcomes and value creation from implementing the roadmap
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="p-4 text-center">
                        <TrendingUp className="h-8 w-8 text-green-500 mx-auto mb-2" />
                        <h3 className="font-semibold">Expected ROI</h3>
                        <p className="text-2xl font-bold text-green-600">200-300%</p>
                        <p className="text-sm text-gray-600">Within 18 months</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <Clock className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                        <h3 className="font-semibold">Time Savings</h3>
                        <p className="text-2xl font-bold text-blue-600">50-70%</p>
                        <p className="text-sm text-gray-600">Process efficiency</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <Users className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                        <h3 className="font-semibold">Staff Productivity</h3>
                        <p className="text-2xl font-bold text-purple-600">25-40%</p>
                        <p className="text-sm text-gray-600">Improvement</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                        <h3 className="font-semibold">Customer Satisfaction</h3>
                        <p className="text-2xl font-bold text-yellow-600">30%</p>
                        <p className="text-sm text-gray-600">Increase</p>
                      </CardContent>
                    </Card>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-4">Why Execute Each Initiative?</h3>
                    <div className="space-y-4">
                      {milestones.map((milestone, index) => (
                        <div key={milestone.id} className="border rounded-lg p-4">
                          <h4 className="font-medium mb-2">{milestone.title}</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h5 className="font-medium text-sm mb-1">Strategic Value:</h5>
                              <p className="text-sm text-gray-600 dark:text-gray-300">
                                {milestone.benefits[0]}
                              </p>
                            </div>
                            <div>
                              <h5 className="font-medium text-sm mb-1">Business Impact:</h5>
                              <p className="text-sm text-gray-600 dark:text-gray-300">
                                {milestone.expectedROI}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}