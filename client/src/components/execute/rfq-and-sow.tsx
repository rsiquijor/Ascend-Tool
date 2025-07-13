import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Save, FileText, Download, Edit } from "lucide-react";

interface RFQData {
  id?: number;
  projectTitle: string;
  requestedBy: string;
  department: string;
  dateRequested: string;
  responseDeadline: string;
  
  // Project Overview
  projectDescription: string;
  businessObjectives: string;
  expectedOutcomes: string;
  
  // Technical Requirements
  functionalRequirements: string;
  technicalRequirements: string;
  integrationRequirements: string;
  securityRequirements: string;
  performanceRequirements: string;
  
  // Scope of Work
  deliverables: string;
  timeline: string;
  assumptions: string;
  constraints: string;
  exclusions: string;
  
  // Vendor Requirements
  vendorQualifications: string;
  experienceRequirements: string;
  certificationRequirements: string;
  
  // Commercial Terms
  budgetRange: string;
  paymentTerms: string;
  contractDuration: string;
  supportRequirements: string;
  
  // Evaluation Criteria
  technicalWeight: number;
  commercialWeight: number;
  experienceWeight: number;
  
  status: 'draft' | 'published' | 'closed';
}

export default function RFQAndSoW() {
  const { toast } = useToast();
  const [rfqData, setRFQData] = useState<RFQData>({
    projectTitle: '',
    requestedBy: '',
    department: '',
    dateRequested: new Date().toISOString().split('T')[0],
    responseDeadline: '',
    projectDescription: '',
    businessObjectives: '',
    expectedOutcomes: '',
    functionalRequirements: '',
    technicalRequirements: '',
    integrationRequirements: '',
    securityRequirements: '',
    performanceRequirements: '',
    deliverables: '',
    timeline: '',
    assumptions: '',
    constraints: '',
    exclusions: '',
    vendorQualifications: '',
    experienceRequirements: '',
    certificationRequirements: '',
    budgetRange: '',
    paymentTerms: '',
    contractDuration: '',
    supportRequirements: '',
    technicalWeight: 40,
    commercialWeight: 35,
    experienceWeight: 25,
    status: 'draft'
  });

  const [savedRFQs, setSavedRFQs] = useState<RFQData[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedRFQ, setSelectedRFQ] = useState<number | null>(null);

  const handleInputChange = (field: keyof RFQData, value: string | number) => {
    setRFQData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!rfqData.projectTitle || !rfqData.projectDescription) {
      toast({
        title: "Missing Information",
        description: "Please fill in the project title and description.",
        variant: "destructive"
      });
      return;
    }

    const newRFQ = {
      ...rfqData,
      id: selectedRFQ || Date.now()
    };

    if (selectedRFQ) {
      setSavedRFQs(prev => prev.map(rfq => rfq.id === selectedRFQ ? newRFQ : rfq));
      toast({
        title: "RFQ Updated",
        description: "Your Request for Quote has been updated successfully."
      });
    } else {
      setSavedRFQs(prev => [...prev, newRFQ]);
      toast({
        title: "RFQ Saved",
        description: "Your Request for Quote has been saved successfully."
      });
    }

    setIsEditing(false);
    setSelectedRFQ(null);
  };

  const handleEdit = (rfq: RFQData) => {
    setRFQData(rfq);
    setSelectedRFQ(rfq.id!);
    setIsEditing(true);
  };

  const handleNewRFQ = () => {
    setRFQData({
      projectTitle: '',
      requestedBy: '',
      department: '',
      dateRequested: new Date().toISOString().split('T')[0],
      responseDeadline: '',
      projectDescription: '',
      businessObjectives: '',
      expectedOutcomes: '',
      functionalRequirements: '',
      technicalRequirements: '',
      integrationRequirements: '',
      securityRequirements: '',
      performanceRequirements: '',
      deliverables: '',
      timeline: '',
      assumptions: '',
      constraints: '',
      exclusions: '',
      vendorQualifications: '',
      experienceRequirements: '',
      certificationRequirements: '',
      budgetRange: '',
      paymentTerms: '',
      contractDuration: '',
      supportRequirements: '',
      technicalWeight: 40,
      commercialWeight: 35,
      experienceWeight: 25,
      status: 'draft'
    });
    setSelectedRFQ(null);
    setIsEditing(true);
  };

  const exportRFQ = () => {
    const content = `
REQUEST FOR QUOTE (RFQ) AND STATEMENT OF WORK (SOW)

PROJECT INFORMATION
==================
Project Title: ${rfqData.projectTitle}
Requested By: ${rfqData.requestedBy}
Department: ${rfqData.department}
Date Requested: ${rfqData.dateRequested}
Response Deadline: ${rfqData.responseDeadline}

PROJECT OVERVIEW
===============
Description: ${rfqData.projectDescription}
Business Objectives: ${rfqData.businessObjectives}
Expected Outcomes: ${rfqData.expectedOutcomes}

TECHNICAL REQUIREMENTS
=====================
Functional Requirements: ${rfqData.functionalRequirements}
Technical Requirements: ${rfqData.technicalRequirements}
Integration Requirements: ${rfqData.integrationRequirements}
Security Requirements: ${rfqData.securityRequirements}
Performance Requirements: ${rfqData.performanceRequirements}

SCOPE OF WORK
============
Deliverables: ${rfqData.deliverables}
Timeline: ${rfqData.timeline}
Assumptions: ${rfqData.assumptions}
Constraints: ${rfqData.constraints}
Exclusions: ${rfqData.exclusions}

VENDOR REQUIREMENTS
==================
Qualifications: ${rfqData.vendorQualifications}
Experience: ${rfqData.experienceRequirements}
Certifications: ${rfqData.certificationRequirements}

COMMERCIAL TERMS
===============
Budget Range: ${rfqData.budgetRange}
Payment Terms: ${rfqData.paymentTerms}
Contract Duration: ${rfqData.contractDuration}
Support Requirements: ${rfqData.supportRequirements}

EVALUATION CRITERIA
==================
Technical (${rfqData.technicalWeight}%)
Commercial (${rfqData.commercialWeight}%)
Experience (${rfqData.experienceWeight}%)
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RFQ_${rfqData.projectTitle.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "RFQ Exported",
      description: "Your RFQ document has been downloaded."
    });
  };

  if (!isEditing && savedRFQs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            RFQ and Statement of Work
          </CardTitle>
          <CardDescription>
            Create structured Request for Quote documents with detailed Statement of Work templates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No RFQ Documents</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Create your first Request for Quote with comprehensive Statement of Work
            </p>
            <Button onClick={handleNewRFQ} className="bg-primary text-white hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Create New RFQ
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!isEditing) {
    return (
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                RFQ and Statement of Work
              </CardTitle>
              <CardDescription>Saved RFQ documents</CardDescription>
            </div>
            <Button onClick={handleNewRFQ}>
              <Plus className="h-4 w-4 mr-2" />
              New RFQ
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {savedRFQs.map((rfq) => (
              <div key={rfq.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{rfq.projectTitle}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                      {rfq.department} • {rfq.dateRequested}
                    </p>
                    <p className="text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                      {rfq.projectDescription}
                    </p>
                    <div className="flex items-center space-x-2">
                      <Badge variant={rfq.status === 'draft' ? 'secondary' : rfq.status === 'published' ? 'default' : 'outline'}>
                        {rfq.status}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        Budget: {rfq.budgetRange || 'Not specified'}
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(rfq)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => {
                      setRFQData(rfq);
                      exportRFQ();
                    }}>
                      <Download className="h-4 w-4 mr-1" />
                      Export
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              {selectedRFQ ? 'Edit RFQ' : 'Create New RFQ'}
            </CardTitle>
            <CardDescription>
              Request for Quote and Statement of Work Template
            </CardDescription>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Save RFQ
            </Button>
            {rfqData.projectTitle && (
              <Button variant="outline" onClick={exportRFQ}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1 h-auto p-1">
            <TabsTrigger value="overview" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
              Overview
            </TabsTrigger>
            <TabsTrigger value="requirements" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
              <span className="hidden sm:inline">Requirements</span>
              <span className="sm:hidden">Req</span>
            </TabsTrigger>
            <TabsTrigger value="scope" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
              Scope
            </TabsTrigger>
            <TabsTrigger value="vendor" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
              Vendor
            </TabsTrigger>
            <TabsTrigger value="commercial" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
              <span className="hidden sm:inline">Commercial</span>
              <span className="sm:hidden">Terms</span>
            </TabsTrigger>
            <TabsTrigger value="evaluation" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
              <span className="hidden sm:inline">Evaluation</span>
              <span className="sm:hidden">Eval</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="projectTitle">Project Title *</Label>
                <Input
                  id="projectTitle"
                  value={rfqData.projectTitle}
                  onChange={(e) => handleInputChange('projectTitle', e.target.value)}
                  placeholder="Enter project title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="requestedBy">Requested By *</Label>
                <Input
                  id="requestedBy"
                  value={rfqData.requestedBy}
                  onChange={(e) => handleInputChange('requestedBy', e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  value={rfqData.department}
                  onChange={(e) => handleInputChange('department', e.target.value)}
                  placeholder="Department name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="responseDeadline">Response Deadline</Label>
                <Input
                  id="responseDeadline"
                  type="date"
                  value={rfqData.responseDeadline}
                  onChange={(e) => handleInputChange('responseDeadline', e.target.value)}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="projectDescription">Project Description *</Label>
                <Textarea
                  id="projectDescription"
                  value={rfqData.projectDescription}
                  onChange={(e) => handleInputChange('projectDescription', e.target.value)}
                  placeholder="Provide a detailed description of the project..."
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="businessObjectives">Business Objectives</Label>
                <Textarea
                  id="businessObjectives"
                  value={rfqData.businessObjectives}
                  onChange={(e) => handleInputChange('businessObjectives', e.target.value)}
                  placeholder="What are the key business objectives this project aims to achieve?"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expectedOutcomes">Expected Outcomes</Label>
                <Textarea
                  id="expectedOutcomes"
                  value={rfqData.expectedOutcomes}
                  onChange={(e) => handleInputChange('expectedOutcomes', e.target.value)}
                  placeholder="What specific outcomes and benefits are expected?"
                  rows={3}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="requirements" className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="functionalRequirements">Functional Requirements</Label>
                <Textarea
                  id="functionalRequirements"
                  value={rfqData.functionalRequirements}
                  onChange={(e) => handleInputChange('functionalRequirements', e.target.value)}
                  placeholder="List the functional requirements..."
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="technicalRequirements">Technical Requirements</Label>
                <Textarea
                  id="technicalRequirements"
                  value={rfqData.technicalRequirements}
                  onChange={(e) => handleInputChange('technicalRequirements', e.target.value)}
                  placeholder="Specify technical requirements, platforms, technologies..."
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="integrationRequirements">Integration Requirements</Label>
                <Textarea
                  id="integrationRequirements"
                  value={rfqData.integrationRequirements}
                  onChange={(e) => handleInputChange('integrationRequirements', e.target.value)}
                  placeholder="List systems that need to be integrated..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="securityRequirements">Security Requirements</Label>
                <Textarea
                  id="securityRequirements"
                  value={rfqData.securityRequirements}
                  onChange={(e) => handleInputChange('securityRequirements', e.target.value)}
                  placeholder="Specify security, compliance, and data protection requirements..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="performanceRequirements">Performance Requirements</Label>
                <Textarea
                  id="performanceRequirements"
                  value={rfqData.performanceRequirements}
                  onChange={(e) => handleInputChange('performanceRequirements', e.target.value)}
                  placeholder="Define performance benchmarks, SLAs, availability requirements..."
                  rows={3}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="scope" className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="deliverables">Deliverables</Label>
                <Textarea
                  id="deliverables"
                  value={rfqData.deliverables}
                  onChange={(e) => handleInputChange('deliverables', e.target.value)}
                  placeholder="List all expected deliverables..."
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeline">Timeline</Label>
                <Textarea
                  id="timeline"
                  value={rfqData.timeline}
                  onChange={(e) => handleInputChange('timeline', e.target.value)}
                  placeholder="Specify project timeline and key milestones..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assumptions">Assumptions</Label>
                <Textarea
                  id="assumptions"
                  value={rfqData.assumptions}
                  onChange={(e) => handleInputChange('assumptions', e.target.value)}
                  placeholder="List project assumptions..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="constraints">Constraints</Label>
                <Textarea
                  id="constraints"
                  value={rfqData.constraints}
                  onChange={(e) => handleInputChange('constraints', e.target.value)}
                  placeholder="Specify any constraints or limitations..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="exclusions">Exclusions</Label>
                <Textarea
                  id="exclusions"
                  value={rfqData.exclusions}
                  onChange={(e) => handleInputChange('exclusions', e.target.value)}
                  placeholder="What is explicitly excluded from the scope..."
                  rows={3}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="vendor" className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vendorQualifications">Vendor Qualifications</Label>
                <Textarea
                  id="vendorQualifications"
                  value={rfqData.vendorQualifications}
                  onChange={(e) => handleInputChange('vendorQualifications', e.target.value)}
                  placeholder="Specify required vendor qualifications..."
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="experienceRequirements">Experience Requirements</Label>
                <Textarea
                  id="experienceRequirements"
                  value={rfqData.experienceRequirements}
                  onChange={(e) => handleInputChange('experienceRequirements', e.target.value)}
                  placeholder="Minimum experience requirements..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="certificationRequirements">Certification Requirements</Label>
                <Textarea
                  id="certificationRequirements"
                  value={rfqData.certificationRequirements}
                  onChange={(e) => handleInputChange('certificationRequirements', e.target.value)}
                  placeholder="Required certifications and compliance standards..."
                  rows={3}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="commercial" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budgetRange">Budget Range</Label>
                <Input
                  id="budgetRange"
                  value={rfqData.budgetRange}
                  onChange={(e) => handleInputChange('budgetRange', e.target.value)}
                  placeholder="e.g., $50,000 - $100,000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contractDuration">Contract Duration</Label>
                <Input
                  id="contractDuration"
                  value={rfqData.contractDuration}
                  onChange={(e) => handleInputChange('contractDuration', e.target.value)}
                  placeholder="e.g., 12 months"
                />
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="paymentTerms">Payment Terms</Label>
                <Textarea
                  id="paymentTerms"
                  value={rfqData.paymentTerms}
                  onChange={(e) => handleInputChange('paymentTerms', e.target.value)}
                  placeholder="Specify payment terms and schedule..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supportRequirements">Support Requirements</Label>
                <Textarea
                  id="supportRequirements"
                  value={rfqData.supportRequirements}
                  onChange={(e) => handleInputChange('supportRequirements', e.target.value)}
                  placeholder="Post-implementation support and maintenance requirements..."
                  rows={3}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="evaluation" className="space-y-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Evaluation Criteria Weights</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="technicalWeight">Technical ({rfqData.technicalWeight}%)</Label>
                    <Input
                      id="technicalWeight"
                      type="number"
                      min="0"
                      max="100"
                      value={rfqData.technicalWeight}
                      onChange={(e) => handleInputChange('technicalWeight', parseInt(e.target.value) || 0)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="commercialWeight">Commercial ({rfqData.commercialWeight}%)</Label>
                    <Input
                      id="commercialWeight"
                      type="number"
                      min="0"
                      max="100"
                      value={rfqData.commercialWeight}
                      onChange={(e) => handleInputChange('commercialWeight', parseInt(e.target.value) || 0)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="experienceWeight">Experience ({rfqData.experienceWeight}%)</Label>
                    <Input
                      id="experienceWeight"
                      type="number"
                      min="0"
                      max="100"
                      value={rfqData.experienceWeight}
                      onChange={(e) => handleInputChange('experienceWeight', parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Total: {rfqData.technicalWeight + rfqData.commercialWeight + rfqData.experienceWeight}%
                    {rfqData.technicalWeight + rfqData.commercialWeight + rfqData.experienceWeight !== 100 && (
                      <span className="text-red-500 ml-2">⚠ Should total 100%</span>
                    )}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="status">RFQ Status</Label>
                <Select
                  value={rfqData.status}
                  onValueChange={(value: 'draft' | 'published' | 'closed') => handleInputChange('status', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}