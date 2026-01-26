import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertProjectSchema,
  insertMasterVisionSchema,
  insertVisionGoalSchema,
  insertAssessmentSchema,
  insertRoadmapItemSchema,
  insertBusinessCaseSchema,
  insertSolutionOptionSchema,
  insertOKRSchema,
  insertTaskSchema,
  insertIssueSchema,
  insertProcessMapSchema,
  insertValueMetricSchema,
  insertDocumentSchema,
  insertKPISchema,
  insertWorkspaceCollaboratorSchema,
} from "@shared/schema";
import { getChatResponse, generateStrategyHierarchy, generateBusinessCases } from "./openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("Fetching user with ID:", userId);
      console.log("User claims:", req.user.claims);
      
      const user = await storage.getUser(userId);
      console.log("Retrieved user from storage:", user);
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Project routes
  app.post('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("Creating project with data:", req.body);
      console.log("User ID:", userId);
      
      const projectData = insertProjectSchema.parse({ ...req.body, ownerId: userId });
      console.log("Parsed project data:", projectData);
      
      const project = await storage.createProject(projectData);
      console.log("Created project:", project);
      
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      if (error instanceof Error) {
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      }
      res.status(400).json({ 
        message: "Failed to create project", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  app.get('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get projects the user owns
      const ownedProjects = await storage.getUserProjects(userId);
      
      // Get projects where user is a collaborator
      const collaborations = await storage.getUserCollaborations(userId);
      const collaboratorProjectIds = collaborations
        .filter(c => c.inviteStatus === 'accepted')
        .map(c => c.projectId);
      
      // Fetch collaborated projects that aren't already owned
      const ownedIds = new Set(ownedProjects.map(p => p.id));
      const collaboratedProjects = [];
      for (const projectId of collaboratorProjectIds) {
        if (!ownedIds.has(projectId)) {
          const project = await storage.getProject(projectId);
          if (project) {
            collaboratedProjects.push(project);
          }
        }
      }
      
      // Combine owned and collaborated projects
      const allProjects = [...ownedProjects, ...collaboratedProjects];
      res.json(allProjects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const project = await storage.getProject(projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      // Use hasProjectAccess for consistency
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.put('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getProject(projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      // Check if user owns the project
      if (project.ownerId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertProjectSchema.partial().parse(req.body);
      const updatedProject = await storage.updateProject(projectId, updates);
      res.json(updatedProject);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(400).json({ message: "Failed to update project" });
    }
  });

  // Master Vision routes
  app.post('/api/master-visions', isAuthenticated, async (req: any, res) => {
    try {
      console.log("Creating master vision with request body:", req.body);
      const userId = req.user.claims.sub;
      console.log("User ID:", userId);
      
      // Verify user has access to the project
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const visionData = insertMasterVisionSchema.parse({ ...req.body, createdBy: userId });
      console.log("Parsed vision data:", visionData);
      const vision = await storage.createMasterVision(visionData);
      console.log("Created vision:", vision);
      res.status(201).json(vision);
    } catch (error: any) {
      console.error("Error creating master vision:", error);
      console.error("Error details:", error?.message);
      res.status(400).json({ message: "Failed to create master vision", error: error?.message });
    }
  });

  app.get('/api/projects/:projectId/master-visions', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const userId = req.user.claims.sub;
      
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const visions = await storage.getProjectMasterVisions(projectId);
      res.json(visions);
    } catch (error) {
      console.error("Error fetching master visions:", error);
      res.status(500).json({ message: "Failed to fetch master visions" });
    }
  });

  app.get('/api/master-visions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const visionId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const vision = await storage.getMasterVision(visionId);
      if (!vision) {
        return res.status(404).json({ message: "Master vision not found" });
      }
      if (vision.projectId && !await hasProjectAccess(userId, vision.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      res.json(vision);
    } catch (error) {
      console.error("Error fetching master vision:", error);
      res.status(500).json({ message: "Failed to fetch master vision" });
    }
  });

  app.put('/api/master-visions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const visionId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const vision = await storage.getMasterVision(visionId);
      if (!vision) {
        return res.status(404).json({ message: "Master vision not found" });
      }
      if (vision.projectId && !await hasProjectAccess(userId, vision.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertMasterVisionSchema.partial().parse(req.body);
      const updatedVision = await storage.updateMasterVision(visionId, updates);
      res.json(updatedVision);
    } catch (error) {
      console.error("Error updating master vision:", error);
      res.status(400).json({ message: "Failed to update master vision" });
    }
  });

  app.patch('/api/master-visions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const visionId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const vision = await storage.getMasterVision(visionId);
      if (!vision) {
        return res.status(404).json({ message: "Master vision not found" });
      }
      if (vision.projectId && !await hasProjectAccess(userId, vision.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertMasterVisionSchema.partial().parse(req.body);
      const updatedVision = await storage.updateMasterVision(visionId, updates);
      res.json(updatedVision);
    } catch (error) {
      console.error("Error updating master vision:", error);
      res.status(400).json({ message: "Failed to update master vision" });
    }
  });

  app.delete('/api/master-visions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const visionId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const vision = await storage.getMasterVision(visionId);
      if (!vision) {
        return res.status(404).json({ message: "Master vision not found" });
      }
      if (vision.projectId && !await hasProjectAccess(userId, vision.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteMasterVision(visionId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting master vision:", error);
      res.status(500).json({ message: "Failed to delete master vision" });
    }
  });

  // Vision Goal routes
  app.post('/api/vision-goals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { masterVisionId } = req.body;
      
      // Verify access via master vision
      if (masterVisionId) {
        const masterVision = await storage.getMasterVision(masterVisionId);
        if (!masterVision || (masterVision.projectId && !await hasProjectAccess(userId, masterVision.projectId))) {
          return res.status(403).json({ message: "Access denied" });
        }
      }
      
      const requestBody = { ...req.body, createdBy: userId };
      
      // Convert ISO string to Date object if present
      if (requestBody.dueDate && typeof requestBody.dueDate === 'string') {
        requestBody.dueDate = new Date(requestBody.dueDate);
      }
      
      const goalData = insertVisionGoalSchema.parse(requestBody);
      const goal = await storage.createVisionGoal(goalData);
      res.status(201).json(goal);
    } catch (error) {
      console.error("Error creating vision goal:", error);
      res.status(400).json({ message: "Failed to create vision goal" });
    }
  });

  app.get('/api/master-visions/:masterVisionId/goals', isAuthenticated, async (req: any, res) => {
    try {
      const masterVisionId = parseInt(req.params.masterVisionId);
      const userId = req.user.claims.sub;
      
      const masterVision = await storage.getMasterVision(masterVisionId);
      if (!masterVision || (masterVision.projectId && !await hasProjectAccess(userId, masterVision.projectId))) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const goals = await storage.getMasterVisionGoals(masterVisionId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching vision goals:", error);
      res.status(500).json({ message: "Failed to fetch vision goals" });
    }
  });

  // Auto-fill strategy with AI
  app.post('/api/master-visions/:masterVisionId/auto-fill', isAuthenticated, async (req: any, res) => {
    try {
      const masterVisionId = parseInt(req.params.masterVisionId);
      const userId = req.user.claims.sub;
      
      const masterVision = await storage.getMasterVision(masterVisionId);
      if (!masterVision || (masterVision.projectId && !await hasProjectAccess(userId, masterVision.projectId))) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Generate strategy hierarchy using AI
      const hierarchy = await generateStrategyHierarchy(masterVision.title, masterVision.description || '');
      
      const createdItems: any[] = [];
      
      // Create goals, objectives, metrics, and projects with proper parent-child relationships
      for (const goal of hierarchy.goals) {
        const createdGoal = await storage.createVisionGoal({
          masterVisionId,
          title: goal.title,
          description: goal.description,
          type: 'goal',
          priority: goal.priority,
          status: 'not_started',
          createdBy: userId,
        });
        createdItems.push(createdGoal);
        
        for (const objective of goal.objectives) {
          const createdObjective = await storage.createVisionGoal({
            masterVisionId,
            title: objective.title,
            description: objective.description,
            type: 'objective',
            priority: objective.priority,
            status: 'not_started',
            parentGoalId: createdGoal.id,
            createdBy: userId,
          });
          createdItems.push(createdObjective);
          
          // Create success metrics linked to objective
          for (const metric of objective.metrics) {
            const createdMetric = await storage.createVisionGoal({
              masterVisionId,
              title: metric.title,
              description: metric.description,
              type: 'metric',
              priority: metric.priority,
              status: 'not_started',
              parentGoalId: createdObjective.id,
              createdBy: userId,
            });
            createdItems.push(createdMetric);
          }
          
          // Create projects linked to objective
          for (const project of objective.projects) {
            const createdProject = await storage.createVisionGoal({
              masterVisionId,
              title: project.title,
              description: project.description,
              type: 'project',
              priority: project.priority,
              status: 'not_started',
              parentGoalId: createdObjective.id,
              createdBy: userId,
            });
            createdItems.push(createdProject);
          }
        }
      }
      
      res.status(201).json({ 
        message: 'Strategy auto-filled successfully',
        itemsCreated: createdItems.length,
        items: createdItems 
      });
    } catch (error) {
      console.error("Error auto-filling strategy:", error);
      res.status(500).json({ message: "Failed to auto-fill strategy" });
    }
  });

  app.get('/api/vision-goals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const goalId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const goal = await storage.getVisionGoal(goalId);
      if (!goal) {
        return res.status(404).json({ message: "Vision goal not found" });
      }
      if (goal.masterVisionId) {
        const masterVision = await storage.getMasterVision(goal.masterVisionId);
        if (!masterVision || (masterVision.projectId && !await hasProjectAccess(userId, masterVision.projectId))) {
          return res.status(403).json({ message: "Access denied" });
        }
      }
      res.json(goal);
    } catch (error) {
      console.error("Error fetching vision goal:", error);
      res.status(500).json({ message: "Failed to fetch vision goal" });
    }
  });

  app.put('/api/vision-goals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const goalId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      const goal = await storage.getVisionGoal(goalId);
      if (!goal) {
        return res.status(404).json({ message: "Vision goal not found" });
      }
      if (goal.masterVisionId) {
        const masterVision = await storage.getMasterVision(goal.masterVisionId);
        if (!masterVision || (masterVision.projectId && !await hasProjectAccess(userId, masterVision.projectId))) {
          return res.status(403).json({ message: "Access denied" });
        }
      }
      
      const requestBody = { ...req.body };
      
      // Convert ISO string to Date object if present
      if (requestBody.dueDate && typeof requestBody.dueDate === 'string') {
        requestBody.dueDate = new Date(requestBody.dueDate);
      }
      
      const updates = insertVisionGoalSchema.partial().parse(requestBody);
      const updatedGoal = await storage.updateVisionGoal(goalId, updates);
      res.json(updatedGoal);
    } catch (error) {
      console.error("Error updating vision goal:", error);
      res.status(400).json({ message: "Failed to update vision goal" });
    }
  });

  app.delete('/api/vision-goals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const goalId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      const goal = await storage.getVisionGoal(goalId);
      if (!goal) {
        return res.status(404).json({ message: "Vision goal not found" });
      }
      if (goal.masterVisionId) {
        const masterVision = await storage.getMasterVision(goal.masterVisionId);
        if (!masterVision || (masterVision.projectId && !await hasProjectAccess(userId, masterVision.projectId))) {
          return res.status(403).json({ message: "Access denied" });
        }
      }
      
      await storage.deleteVisionGoal(goalId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting vision goal:", error);
      res.status(500).json({ message: "Failed to delete vision goal" });
    }
  });

  // Simple test endpoint
  app.get('/api/test', isAuthenticated, async (req: any, res) => {
    res.json({ message: "API is working", timestamp: new Date().toISOString() });
  });

  // Chat AI routes with RAG
  app.post('/api/chat', isAuthenticated, async (req: any, res) => {
    try {
      console.log("Chat endpoint called with body:", req.body);
      const { message } = req.body;
      const userId = req.user.claims.sub;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }

      // Gather contextual data from ASCEND database for RAG
      const contextData = await gatherUserContext(userId, message);
      
      // Enhanced prompt with context
      const enhancedPrompt = `
You are an ASCEND Digital Transformation AI Assistant - an expert guide for the ASCEND framework. Help users understand and complete each phase of their digital transformation journey.

**ASCEND Framework Phases:**
- **A - Assess**: Evaluate digital maturity across People (skills, culture, leadership), Process (workflows, automation, governance), and Technology (infrastructure, data, security). Scoring is 1-5 scale.
- **S - Strategize**: Create a Master Vision statement, define Goals (high-level outcomes), Objectives (measurable targets linked to goals), and Success Metrics/KPIs. Build a strategic roadmap with milestones.
- **C - Cascade**: Communicate the vision to stakeholders at all levels. Create training materials, change management plans, and engagement strategies.
- **E - Execute**: Develop project charters, solution designs, task breakdowns, and OKRs. Manage implementation with clear ownership and timelines.
- **N - Navigate**: Track issues, risks, and blockers. Create resolution strategies and mitigation plans. Monitor progress and adapt.
- **D - Deliver**: Measure value delivered through ROI calculations, value metrics, and executive reporting. Track momentum and celebrate wins.

**User's Current Context:**
${contextData}

**User Question:** ${message}

**Response Guidelines:**
- If user asks about a specific phase, explain how to complete it step-by-step
- If user asks to "auto-populate" or "generate" content, provide specific example text they can use directly (e.g., vision statements, goals, objectives, metrics)
- When suggesting auto-populate content, format it clearly so users can copy it directly into fields
- Always relate advice back to the ASCEND framework phases
- Be specific and actionable - give examples, templates, and concrete suggestions

Provide a well-structured response with markdown formatting for readability.
`;

      console.log("Calling OpenAI with enhanced prompt");
      const response = await getChatResponse(enhancedPrompt);
      console.log("OpenAI response:", response);
      
      res.json({ response });
    } catch (error: any) {
      console.error("Error getting chat response:", error);
      res.status(500).json({ message: "Failed to get AI response", error: error?.message });
    }
  });

  // Helper function to gather user context for RAG
  async function gatherUserContext(userId: string, userMessage: string): Promise<string> {
    try {
      const context = [];
      
      // Get user's owned projects and collaborator projects
      const ownedProjects = await storage.getUserProjects(userId);
      const collaborations = await storage.getUserCollaborations(userId);
      const collaboratorProjectIds = collaborations
        .filter(c => c.inviteStatus === 'accepted')
        .map(c => c.projectId);
      
      // Fetch collaborated projects
      const ownedIds = new Set(ownedProjects.map(p => p.id));
      const collaboratedProjects = [];
      for (const projectId of collaboratorProjectIds) {
        if (!ownedIds.has(projectId)) {
          const project = await storage.getProject(projectId);
          if (project) collaboratedProjects.push(project);
        }
      }
      const projects = [...ownedProjects, ...collaboratedProjects];
      if (projects.length > 0) {
        context.push(`**Active Projects (${projects.length}):**`);
        projects.slice(0, 3).forEach(project => {
          context.push(`- ${project.name}: ${project.description || 'No description'}`);
        });
      }

      // Get master visions for the first project
      if (projects.length > 0) {
        const masterVisions = await storage.getProjectMasterVisions(projects[0].id);
        if (masterVisions.length > 0) {
          context.push(`\n**Current Vision:**`);
          context.push(`- ${masterVisions[0].title}: ${masterVisions[0].visionStatement || masterVisions[0].description}`);
        }
      }

      // Get recent assessments
      if (projects.length > 0) {
        const assessments = await storage.getProjectAssessments(projects[0].id);
        if (assessments.length > 0) {
          context.push(`\n**Recent Assessment:**`);
          const latest = assessments[assessments.length - 1];
          context.push(`- Overall Score: ${latest.overallScore || 0}%, People: ${latest.peopleScore || 0}%, Process: ${latest.processScore || 0}%, Technology: ${latest.technologyScore || 0}%`);
          if (latest.recommendations) {
            context.push(`- Key Recommendations: ${latest.recommendations.slice(0, 100)}...`);
          }
        }
      }

      // Get user tasks
      const tasks = await storage.getUserTasks(userId);
      if (tasks.length > 0) {
        context.push(`\n**Active Tasks (${tasks.length}):**`);
        tasks.slice(0, 3).forEach(task => {
          context.push(`- ${task.title} (${task.status})`);
        });
      }

      // Get project issues
      if (projects.length > 0) {
        const issues = await storage.getProjectIssues(projects[0].id);
        if (issues.length > 0) {
          const openIssues = issues.filter(i => i.status === 'open');
          if (openIssues.length > 0) {
            context.push(`\n**Open Issues (${openIssues.length}):**`);
            openIssues.slice(0, 2).forEach(issue => {
              context.push(`- ${issue.title} (${issue.type || 'issue'})`);
            });
          }
        }
      }

      // Add message-specific context based on keywords
      const messageLower = userMessage.toLowerCase();
      if (messageLower.includes('roadmap') || messageLower.includes('plan')) {
        if (projects.length > 0) {
          const roadmapItems = await storage.getProjectRoadmapItems(projects[0].id);
          if (roadmapItems.length > 0) {
            context.push(`\n**Current Roadmap Items (${roadmapItems.length}):**`);
            roadmapItems.slice(0, 3).forEach(item => {
              context.push(`- ${item.title} (${item.priority} priority, ${item.status})`);
            });
          }
        }
      }

      if (messageLower.includes('metric') || messageLower.includes('measure') || messageLower.includes('value')) {
        if (projects.length > 0) {
          const metrics = await storage.getProjectValueMetrics(projects[0].id);
          if (metrics.length > 0) {
            context.push(`\n**Value Metrics (${metrics.length}):**`);
            metrics.slice(0, 3).forEach(metric => {
              context.push(`- ${metric.metricName}: ${metric.currentValue} (Target: ${metric.targetValue})`);
            });
          }
        }
      }

      return context.length > 0 ? context.join('\n') : 'No specific project context available. User is exploring the ASCEND platform.';
    } catch (error) {
      console.error("Error gathering user context:", error);
      return 'Context gathering temporarily unavailable.';
    }
  }

  // Assessment routes
  app.post('/api/assessments', isAuthenticated, async (req: any, res) => {
    try {
      console.log("Creating assessment with body:", req.body);
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const assessmentData = insertAssessmentSchema.parse({ ...req.body, createdBy: userId });
      console.log("Parsed assessment data:", assessmentData);
      const assessment = await storage.createAssessment(assessmentData);
      console.log("Assessment created:", assessment);
      res.status(201).json(assessment);
    } catch (error: any) {
      console.error("Error creating assessment:", error);
      console.error("Error message:", error?.message);
      console.error("Error issues:", error?.issues || error?.errors);
      res.status(400).json({ message: "Failed to create assessment", error: error?.message });
    }
  });

  app.get('/api/projects/:id/assessments', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const assessments = await storage.getProjectAssessments(projectId);
      res.json(assessments);
    } catch (error) {
      console.error("Error fetching assessments:", error);
      res.status(500).json({ message: "Failed to fetch assessments" });
    }
  });

  // Roadmap routes
  app.post('/api/roadmap-items', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const roadmapData = insertRoadmapItemSchema.parse(req.body);
      const roadmapItem = await storage.createRoadmapItem(roadmapData);
      res.status(201).json(roadmapItem);
    } catch (error) {
      console.error("Error creating roadmap item:", error);
      res.status(400).json({ message: "Failed to create roadmap item" });
    }
  });

  app.get('/api/projects/:id/roadmap-items', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const roadmapItems = await storage.getProjectRoadmapItems(projectId);
      res.json(roadmapItems);
    } catch (error) {
      console.error("Error fetching roadmap items:", error);
      res.status(500).json({ message: "Failed to fetch roadmap items" });
    }
  });

  app.put('/api/roadmap-items/:id', isAuthenticated, async (req: any, res) => {
    try {
      const itemId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const item = await storage.getRoadmapItem(itemId);
      if (!item) return res.status(404).json({ message: "Roadmap item not found" });
      if (item.projectId && !await hasProjectAccess(userId, item.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertRoadmapItemSchema.partial().parse(req.body);
      const updatedItem = await storage.updateRoadmapItem(itemId, updates);
      res.json(updatedItem);
    } catch (error) {
      console.error("Error updating roadmap item:", error);
      res.status(400).json({ message: "Failed to update roadmap item" });
    }
  });

  app.delete('/api/roadmap-items/:id', isAuthenticated, async (req: any, res) => {
    try {
      const itemId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const item = await storage.getRoadmapItem(itemId);
      if (!item) return res.status(404).json({ message: "Roadmap item not found" });
      if (item.projectId && !await hasProjectAccess(userId, item.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteRoadmapItem(itemId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting roadmap item:", error);
      res.status(500).json({ message: "Failed to delete roadmap item" });
    }
  });

  // Business Case routes
  app.post('/api/business-cases', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const businessCaseData = insertBusinessCaseSchema.parse({ ...req.body, createdBy: userId });
      const businessCase = await storage.createBusinessCase(businessCaseData);
      res.status(201).json(businessCase);
    } catch (error) {
      console.error("Error creating business case:", error);
      res.status(400).json({ message: "Failed to create business case" });
    }
  });

  app.get('/api/projects/:id/business-cases', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const businessCases = await storage.getProjectBusinessCases(projectId);
      res.json(businessCases);
    } catch (error) {
      console.error("Error fetching business cases:", error);
      res.status(500).json({ message: "Failed to fetch business cases" });
    }
  });

  app.post('/api/projects/:id/business-cases/generate', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }

      const project = await storage.getProject(projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      const masterVisions = await storage.getProjectMasterVisions(projectId);
      let allGoals: any[] = [];
      for (const mv of masterVisions) {
        const visionGoals = await storage.getMasterVisionGoals(mv.id);
        allGoals = [...allGoals, ...visionGoals];
      }
      const goals = allGoals.filter((g: any) => g.type === 'goal');
      const objectives = allGoals.filter((g: any) => g.type === 'objective');

      console.log("Generating business cases with AI for project:", project.name);
      const generatedCases = await generateBusinessCases(project.name, goals, objectives);
      console.log("Generated cases:", generatedCases);

      const createdCases = [];
      for (const bc of generatedCases) {
        const businessCase = await storage.createBusinessCase({
          projectId,
          title: bc.title,
          description: bc.description,
          currentSituation: bc.currentSituation,
          proposedSolution: bc.proposedSolution,
          expectedBenefits: bc.expectedBenefits,
          investmentRequired: bc.investmentRequired.toString(),
          expectedSavings: bc.expectedSavings.toString(),
          roi: bc.roi.toString(),
          paybackPeriod: bc.paybackPeriod,
          risks: bc.risks,
          assumptions: bc.assumptions,
          approvalStatus: 'pending',
          createdBy: userId,
        });
        createdCases.push(businessCase);
      }

      res.status(201).json({ message: "Business cases generated successfully", cases: createdCases });
    } catch (error) {
      console.error("Error generating business cases:", error);
      res.status(500).json({ message: "Failed to generate business cases" });
    }
  });

  app.post('/api/projects/:id/solutions/generate', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }

      const project = await storage.getProject(projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      const masterVisions = await storage.getProjectMasterVisions(projectId);
      let allGoals: any[] = [];
      let allObjectives: any[] = [];
      for (const mv of masterVisions) {
        const goals = await storage.getMasterVisionGoals(mv.id);
        allGoals.push(...goals.filter(g => g.type === 'goal'));
        allObjectives.push(...goals.filter(g => g.type === 'objective'));
      }

      const { generateSolutions } = await import('./openai');
      const solutions = await generateSolutions({
        projectName: project.name,
        goals: allGoals.map(g => g.title),
        objectives: allObjectives.map(o => o.title)
      });

      res.json({ solutions });
    } catch (error) {
      console.error("Error generating solutions:", error);
      res.status(500).json({ message: "Failed to generate solutions" });
    }
  });

  app.put('/api/business-cases/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      const existingCase = await storage.getBusinessCase(id);
      if (!existingCase) {
        return res.status(404).json({ message: "Business case not found" });
      }
      
      if (existingCase.projectId && !await hasProjectAccess(userId, existingCase.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const { id: _, createdAt, updatedAt, ...updateData } = req.body;
      const updated = await storage.updateBusinessCase(id, updateData);
      res.json(updated);
    } catch (error) {
      console.error("Error updating business case:", error);
      res.status(500).json({ message: "Failed to update business case" });
    }
  });

  // Solution Option routes
  app.post('/api/solution-options', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const solutionData = insertSolutionOptionSchema.parse({ ...req.body, createdBy: userId });
      const solutionOption = await storage.createSolutionOption(solutionData);
      res.status(201).json(solutionOption);
    } catch (error) {
      console.error("Error creating solution option:", error);
      res.status(400).json({ message: "Failed to create solution option" });
    }
  });

  app.get('/api/projects/:id/solution-options', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const solutionOptions = await storage.getProjectSolutionOptions(projectId);
      res.json(solutionOptions);
    } catch (error) {
      console.error("Error fetching solution options:", error);
      res.status(500).json({ message: "Failed to fetch solution options" });
    }
  });

  app.put('/api/solution-options/:id', isAuthenticated, async (req: any, res) => {
    try {
      const optionId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const option = await storage.getSolutionOption(optionId);
      if (!option) return res.status(404).json({ message: "Solution option not found" });
      if (option.projectId && !await hasProjectAccess(userId, option.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertSolutionOptionSchema.partial().parse(req.body);
      const updatedOption = await storage.updateSolutionOption(optionId, updates);
      res.json(updatedOption);
    } catch (error) {
      console.error("Error updating solution option:", error);
      res.status(400).json({ message: "Failed to update solution option" });
    }
  });

  app.delete('/api/solution-options/:id', isAuthenticated, async (req: any, res) => {
    try {
      const optionId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const option = await storage.getSolutionOption(optionId);
      if (!option) return res.status(404).json({ message: "Solution option not found" });
      if (option.projectId && !await hasProjectAccess(userId, option.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteSolutionOption(optionId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting solution option:", error);
      res.status(500).json({ message: "Failed to delete solution option" });
    }
  });

  // OKR routes
  app.post('/api/okrs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const okrData = insertOKRSchema.parse(req.body);
      const okr = await storage.createOKR(okrData);
      res.status(201).json(okr);
    } catch (error) {
      console.error("Error creating OKR:", error);
      res.status(400).json({ message: "Failed to create OKR" });
    }
  });

  app.get('/api/projects/:id/okrs', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const okrs = await storage.getProjectOKRs(projectId);
      res.json(okrs);
    } catch (error) {
      console.error("Error fetching OKRs:", error);
      res.status(500).json({ message: "Failed to fetch OKRs" });
    }
  });

  app.put('/api/okrs/:id', isAuthenticated, async (req: any, res) => {
    try {
      const okrId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const okr = await storage.getOKR(okrId);
      if (!okr) return res.status(404).json({ message: "OKR not found" });
      if (okr.projectId && !await hasProjectAccess(userId, okr.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertOKRSchema.partial().parse(req.body);
      const updatedOKR = await storage.updateOKR(okrId, updates);
      res.json(updatedOKR);
    } catch (error) {
      console.error("Error updating OKR:", error);
      res.status(400).json({ message: "Failed to update OKR" });
    }
  });

  app.delete('/api/okrs/:id', isAuthenticated, async (req: any, res) => {
    try {
      const okrId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const okr = await storage.getOKR(okrId);
      if (!okr) return res.status(404).json({ message: "OKR not found" });
      if (okr.projectId && !await hasProjectAccess(userId, okr.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteOKR(okrId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting OKR:", error);
      res.status(500).json({ message: "Failed to delete OKR" });
    }
  });

  // Task routes
  app.post('/api/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const taskData = insertTaskSchema.parse({ ...req.body, createdBy: userId });
      const task = await storage.createTask(taskData);
      res.status(201).json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(400).json({ message: "Failed to create task" });
    }
  });

  app.get('/api/projects/:id/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const tasks = await storage.getProjectTasks(projectId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.get('/api/tasks/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getUserTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching user tasks:", error);
      res.status(500).json({ message: "Failed to fetch user tasks" });
    }
  });

  app.put('/api/tasks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const taskId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const task = await storage.getTask(taskId);
      if (!task) return res.status(404).json({ message: "Task not found" });
      if (task.projectId && !await hasProjectAccess(userId, task.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertTaskSchema.partial().parse(req.body);
      const updatedTask = await storage.updateTask(taskId, updates);
      res.json(updatedTask);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(400).json({ message: "Failed to update task" });
    }
  });

  app.delete('/api/tasks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const taskId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const task = await storage.getTask(taskId);
      if (!task) return res.status(404).json({ message: "Task not found" });
      if (task.projectId && !await hasProjectAccess(userId, task.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteTask(taskId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  // Issue routes
  app.post('/api/issues', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const issueData = insertIssueSchema.parse({ ...req.body, reportedBy: userId });
      const issue = await storage.createIssue(issueData);
      res.status(201).json(issue);
    } catch (error) {
      console.error("Error creating issue:", error);
      res.status(400).json({ message: "Failed to create issue" });
    }
  });

  app.get('/api/projects/:id/issues', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const issues = await storage.getProjectIssues(projectId);
      res.json(issues);
    } catch (error) {
      console.error("Error fetching issues:", error);
      res.status(500).json({ message: "Failed to fetch issues" });
    }
  });

  app.put('/api/issues/:id', isAuthenticated, async (req: any, res) => {
    try {
      const issueId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const issue = await storage.getIssue(issueId);
      if (!issue) return res.status(404).json({ message: "Issue not found" });
      if (issue.projectId && !await hasProjectAccess(userId, issue.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertIssueSchema.partial().parse(req.body);
      const updatedIssue = await storage.updateIssue(issueId, updates);
      res.json(updatedIssue);
    } catch (error) {
      console.error("Error updating issue:", error);
      res.status(400).json({ message: "Failed to update issue" });
    }
  });

  app.delete('/api/issues/:id', isAuthenticated, async (req: any, res) => {
    try {
      const issueId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const issue = await storage.getIssue(issueId);
      if (!issue) return res.status(404).json({ message: "Issue not found" });
      if (issue.projectId && !await hasProjectAccess(userId, issue.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteIssue(issueId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting issue:", error);
      res.status(500).json({ message: "Failed to delete issue" });
    }
  });

  // Process Map routes
  app.post('/api/process-maps', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const processMapData = insertProcessMapSchema.parse({ ...req.body, createdBy: userId });
      const processMap = await storage.createProcessMap(processMapData);
      res.status(201).json(processMap);
    } catch (error) {
      console.error("Error creating process map:", error);
      res.status(400).json({ message: "Failed to create process map" });
    }
  });

  app.get('/api/projects/:id/process-maps', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const processMaps = await storage.getProjectProcessMaps(projectId);
      res.json(processMaps);
    } catch (error) {
      console.error("Error fetching process maps:", error);
      res.status(500).json({ message: "Failed to fetch process maps" });
    }
  });

  app.put('/api/process-maps/:id', isAuthenticated, async (req: any, res) => {
    try {
      const processMapId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const processMap = await storage.getProcessMap(processMapId);
      if (!processMap) return res.status(404).json({ message: "Process map not found" });
      if (processMap.projectId && !await hasProjectAccess(userId, processMap.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertProcessMapSchema.partial().parse(req.body);
      const updatedProcessMap = await storage.updateProcessMap(processMapId, updates);
      res.json(updatedProcessMap);
    } catch (error) {
      console.error("Error updating process map:", error);
      res.status(400).json({ message: "Failed to update process map" });
    }
  });

  app.delete('/api/process-maps/:id', isAuthenticated, async (req: any, res) => {
    try {
      const processMapId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const processMap = await storage.getProcessMap(processMapId);
      if (!processMap) return res.status(404).json({ message: "Process map not found" });
      if (processMap.projectId && !await hasProjectAccess(userId, processMap.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteProcessMap(processMapId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting process map:", error);
      res.status(500).json({ message: "Failed to delete process map" });
    }
  });

  // Value Metrics routes
  app.post('/api/value-metrics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const metricData = insertValueMetricSchema.parse({ ...req.body, createdBy: userId });
      const valueMetric = await storage.createValueMetric(metricData);
      res.status(201).json(valueMetric);
    } catch (error) {
      console.error("Error creating value metric:", error);
      res.status(400).json({ message: "Failed to create value metric" });
    }
  });

  app.get('/api/projects/:id/value-metrics', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const valueMetrics = await storage.getProjectValueMetrics(projectId);
      res.json(valueMetrics);
    } catch (error) {
      console.error("Error fetching value metrics:", error);
      res.status(500).json({ message: "Failed to fetch value metrics" });
    }
  });

  app.put('/api/value-metrics/:id', isAuthenticated, async (req: any, res) => {
    try {
      const metricId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const metric = await storage.getValueMetric(metricId);
      if (!metric) return res.status(404).json({ message: "Value metric not found" });
      if (metric.projectId && !await hasProjectAccess(userId, metric.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertValueMetricSchema.partial().parse(req.body);
      const updatedMetric = await storage.updateValueMetric(metricId, updates);
      res.json(updatedMetric);
    } catch (error) {
      console.error("Error updating value metric:", error);
      res.status(400).json({ message: "Failed to update value metric" });
    }
  });

  app.delete('/api/value-metrics/:id', isAuthenticated, async (req: any, res) => {
    try {
      const metricId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const metric = await storage.getValueMetric(metricId);
      if (!metric) return res.status(404).json({ message: "Value metric not found" });
      if (metric.projectId && !await hasProjectAccess(userId, metric.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteValueMetric(metricId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting value metric:", error);
      res.status(500).json({ message: "Failed to delete value metric" });
    }
  });

  // Document routes
  app.post('/api/documents', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId } = req.body;
      if (projectId && !await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const documentData = insertDocumentSchema.parse({ ...req.body, uploadedBy: userId });
      const document = await storage.createDocument(documentData);
      res.status(201).json(document);
    } catch (error) {
      console.error("Error creating document:", error);
      res.status(400).json({ message: "Failed to create document" });
    }
  });

  app.get('/api/projects/:id/documents', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const documents = await storage.getProjectDocuments(projectId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.get('/api/documents/:id', isAuthenticated, async (req: any, res) => {
    try {
      const documentId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const document = await storage.getDocument(documentId);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      if (document.projectId && !await hasProjectAccess(userId, document.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      res.json(document);
    } catch (error) {
      console.error("Error fetching document:", error);
      res.status(500).json({ message: "Failed to fetch document" });
    }
  });

  app.put('/api/documents/:id', isAuthenticated, async (req: any, res) => {
    try {
      const documentId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const document = await storage.getDocument(documentId);
      if (!document) return res.status(404).json({ message: "Document not found" });
      if (document.projectId && !await hasProjectAccess(userId, document.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      const updates = insertDocumentSchema.partial().parse(req.body);
      const updatedDocument = await storage.updateDocument(documentId, updates);
      res.json(updatedDocument);
    } catch (error) {
      console.error("Error updating document:", error);
      res.status(400).json({ message: "Failed to update document" });
    }
  });

  app.delete('/api/documents/:id', isAuthenticated, async (req: any, res) => {
    try {
      const documentId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const document = await storage.getDocument(documentId);
      if (!document) return res.status(404).json({ message: "Document not found" });
      if (document.projectId && !await hasProjectAccess(userId, document.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteDocument(documentId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Project Sharing routes
  app.patch("/api/projects/:projectId/privacy", isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const { isPublic } = req.body;
      const userId = req.user.claims.sub;
      
      // Check if user owns the project
      const project = await storage.getProject(projectId);
      if (!project || project.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedProject = await storage.updateProjectPrivacy(projectId, isPublic);
      res.json(updatedProject);
    } catch (error) {
      console.error("Error updating project privacy:", error);
      res.status(500).json({ message: "Failed to update privacy settings" });
    }
  });

  app.post("/api/projects/:projectId/invite", isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const { email } = req.body;
      const userId = req.user.claims.sub;
      
      // Check if user owns the project
      const project = await storage.getProject(projectId);
      if (!project || project.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const sharing = await storage.createProjectSharing({
        projectId,
        email,
        invitedBy: userId,
        accessLevel: "viewer",
        status: "pending"
      });
      
      // TODO: Send email invitation here
      // This would require email service integration
      
      res.json(sharing);
    } catch (error) {
      console.error("Error inviting stakeholder:", error);
      res.status(500).json({ message: "Failed to send invitation" });
    }
  });

  app.get("/api/sharing-settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get all projects owned by the user
      const projects = await storage.getUserProjects(userId);
      const allSharing = [];
      
      for (const project of projects) {
        const sharing = await storage.getProjectSharing(project.id);
        allSharing.push(...sharing);
      }
      
      res.json(allSharing);
    } catch (error) {
      console.error("Error fetching sharing settings:", error);
      res.status(500).json({ message: "Failed to fetch sharing settings" });
    }
  });

  app.delete("/api/projects/:projectId/access", isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const { email } = req.body;
      const userId = req.user.claims.sub;
      
      // Check if user owns the project
      const project = await storage.getProject(projectId);
      if (!project || project.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.removeProjectSharing(projectId, email);
      res.json({ message: "Access removed successfully" });
    } catch (error) {
      console.error("Error removing access:", error);
      res.status(500).json({ message: "Failed to remove access" });
    }
  });

  // Helper function to check if user has access to project
  async function hasProjectAccess(userId: string, projectId: number): Promise<boolean> {
    const project = await storage.getProject(projectId);
    if (!project) return false;
    if (project.ownerId === userId) return true;
    if (project.isPublic) return true;
    const collaborators = await storage.getProjectCollaborators(projectId);
    return collaborators.some(c => c.userId === userId && c.inviteStatus === 'accepted');
  }

  // KPI routes
  app.post('/api/kpis', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId, objectiveId } = req.body;
      
      // Verify user has access to the project
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Validate objectiveId exists and belongs to the same project
      if (objectiveId) {
        const objective = await storage.getVisionGoal(objectiveId);
        if (!objective) {
          return res.status(400).json({ message: "Objective not found" });
        }
        if (objective.type !== 'objective') {
          return res.status(400).json({ message: "KPIs can only be linked to objectives" });
        }
        // Verify objective belongs to the same project (masterVisionId is required)
        if (!objective.masterVisionId) {
          return res.status(400).json({ message: "Objective must be linked to a master vision" });
        }
        const masterVision = await storage.getMasterVision(objective.masterVisionId);
        if (!masterVision || masterVision.projectId !== projectId) {
          return res.status(400).json({ message: "Objective does not belong to this project" });
        }
      }
      
      const kpiData = insertKPISchema.parse({ ...req.body, createdBy: userId });
      const kpi = await storage.createKPI(kpiData);
      res.status(201).json(kpi);
    } catch (error) {
      console.error("Error creating KPI:", error);
      res.status(400).json({ message: "Failed to create KPI" });
    }
  });

  app.get('/api/projects/:projectId/kpis', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const userId = req.user.claims.sub;
      
      // Verify user has access to the project
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const kpis = await storage.getProjectKPIs(projectId);
      res.json(kpis);
    } catch (error) {
      console.error("Error fetching KPIs:", error);
      res.status(500).json({ message: "Failed to fetch KPIs" });
    }
  });

  app.get('/api/objectives/:objectiveId/kpis', isAuthenticated, async (req: any, res) => {
    try {
      const objectiveId = parseInt(req.params.objectiveId);
      const userId = req.user.claims.sub;
      
      // Get objective to find its project
      const objective = await storage.getVisionGoal(objectiveId);
      if (!objective || !objective.masterVisionId) {
        return res.status(404).json({ message: "Objective not found" });
      }
      const masterVision = await storage.getMasterVision(objective.masterVisionId);
      if (!masterVision || !masterVision.projectId) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      // Verify user has access to the project
      if (!await hasProjectAccess(userId, masterVision.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const kpis = await storage.getObjectiveKPIs(objectiveId);
      res.json(kpis);
    } catch (error) {
      console.error("Error fetching objective KPIs:", error);
      res.status(500).json({ message: "Failed to fetch objective KPIs" });
    }
  });

  app.put('/api/kpis/:id', isAuthenticated, async (req: any, res) => {
    try {
      const kpiId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      // Get KPI to verify ownership
      const kpi = await storage.getKPI(kpiId);
      if (!kpi || !kpi.projectId) {
        return res.status(404).json({ message: "KPI not found" });
      }
      
      // Verify user has access to the project
      if (!await hasProjectAccess(userId, kpi.projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Validate current objective/project relationship is valid before allowing updates
      if (kpi.objectiveId) {
        const objective = await storage.getVisionGoal(kpi.objectiveId);
        if (!objective || objective.type !== 'objective' || !objective.masterVisionId) {
          return res.status(400).json({ message: "KPI has invalid objective linkage - cannot update" });
        }
        const masterVision = await storage.getMasterVision(objective.masterVisionId);
        if (!masterVision || masterVision.projectId !== kpi.projectId) {
          return res.status(400).json({ message: "KPI has invalid project linkage - cannot update" });
        }
      }
      
      // Prevent changing projectId or objectiveId (security measure)
      const { projectId: newProjectId, objectiveId: newObjectiveId, ...safeUpdates } = req.body;
      if (newProjectId && newProjectId !== kpi.projectId) {
        return res.status(400).json({ message: "Cannot change project assignment" });
      }
      if (newObjectiveId && newObjectiveId !== kpi.objectiveId) {
        return res.status(400).json({ message: "Cannot change objective assignment" });
      }
      
      const updates = insertKPISchema.partial().parse(safeUpdates);
      const updatedKPI = await storage.updateKPI(kpiId, updates);
      res.json(updatedKPI);
    } catch (error) {
      console.error("Error updating KPI:", error);
      res.status(400).json({ message: "Failed to update KPI" });
    }
  });

  app.delete('/api/kpis/:id', isAuthenticated, async (req: any, res) => {
    try {
      const kpiId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      // Get KPI to verify ownership
      const kpi = await storage.getKPI(kpiId);
      if (!kpi || !kpi.projectId) {
        return res.status(404).json({ message: "KPI not found" });
      }
      
      // Verify user owns the project (only owners can delete)
      const project = await storage.getProject(kpi.projectId);
      if (!project || project.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteKPI(kpiId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting KPI:", error);
      res.status(500).json({ message: "Failed to delete KPI" });
    }
  });

  // Workspace Collaborator routes
  app.post('/api/projects/:projectId/collaborators', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const userId = req.user.claims.sub;
      const { email, role } = req.body;
      
      // Check if user owns the project (only owners can add collaborators)
      const project = await storage.getProject(projectId);
      if (!project || project.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied - only project owners can add collaborators" });
      }
      
      const collaboratorData = insertWorkspaceCollaboratorSchema.parse({
        projectId,
        email,
        role: role || 'contributor',
        invitedBy: userId,
        inviteStatus: 'pending'
      });
      
      const collaborator = await storage.addCollaborator(collaboratorData);
      res.status(201).json(collaborator);
    } catch (error) {
      console.error("Error adding collaborator:", error);
      res.status(400).json({ message: "Failed to add collaborator" });
    }
  });

  app.get('/api/projects/:projectId/collaborators', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const userId = req.user.claims.sub;
      
      // Check if user has access to the project
      if (!await hasProjectAccess(userId, projectId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const collaborators = await storage.getProjectCollaborators(projectId);
      res.json(collaborators);
    } catch (error) {
      console.error("Error fetching collaborators:", error);
      res.status(500).json({ message: "Failed to fetch collaborators" });
    }
  });

  app.get('/api/my-collaborations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const collaborations = await storage.getUserCollaborations(userId);
      res.json(collaborations);
    } catch (error) {
      console.error("Error fetching collaborations:", error);
      res.status(500).json({ message: "Failed to fetch collaborations" });
    }
  });

  // Get pending invitations for current user by email
  app.get('/api/my-pending-invitations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.email) {
        return res.json([]);
      }
      
      const pendingInvitations = await storage.getPendingInvitationsByEmail(user.email);
      res.json(pendingInvitations);
    } catch (error) {
      console.error("Error fetching pending invitations:", error);
      res.status(500).json({ message: "Failed to fetch pending invitations" });
    }
  });

  app.put('/api/collaborators/:id', isAuthenticated, async (req: any, res) => {
    try {
      const collaboratorId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      // Get the collaborator to find the project
      const collaborator = await storage.getCollaborator(collaboratorId);
      if (!collaborator) {
        return res.status(404).json({ message: "Collaborator not found" });
      }
      
      // Verify user owns the project
      const project = await storage.getProject(collaborator.projectId);
      if (!project || project.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied - only project owners can update collaborators" });
      }
      
      const updates = insertWorkspaceCollaboratorSchema.partial().parse(req.body);
      const updatedCollaborator = await storage.updateCollaborator(collaboratorId, updates);
      res.json(updatedCollaborator);
    } catch (error) {
      console.error("Error updating collaborator:", error);
      res.status(400).json({ message: "Failed to update collaborator" });
    }
  });

  app.post('/api/collaborators/:id/accept', isAuthenticated, async (req: any, res) => {
    try {
      const collaboratorId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.email) {
        return res.status(400).json({ message: "User email not found" });
      }
      
      // Validate that this invitation was for this user's email
      const collaborator = await storage.getCollaborator(collaboratorId);
      if (!collaborator) {
        return res.status(404).json({ message: "Invitation not found" });
      }
      
      if (collaborator.email.toLowerCase() !== user.email.toLowerCase()) {
        return res.status(403).json({ message: "This invitation is not for you" });
      }
      
      if (collaborator.inviteStatus !== 'pending') {
        return res.status(400).json({ message: "Invitation has already been processed" });
      }
      
      const acceptedCollaborator = await storage.acceptInvitation(collaboratorId, userId);
      res.json(acceptedCollaborator);
    } catch (error) {
      console.error("Error accepting invitation:", error);
      res.status(400).json({ message: "Failed to accept invitation" });
    }
  });

  app.post('/api/collaborators/:id/decline', isAuthenticated, async (req: any, res) => {
    try {
      const collaboratorId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.email) {
        return res.status(400).json({ message: "User email not found" });
      }
      
      // Validate that this invitation was for this user's email
      const collaborator = await storage.getCollaborator(collaboratorId);
      if (!collaborator) {
        return res.status(404).json({ message: "Invitation not found" });
      }
      
      if (collaborator.email.toLowerCase() !== user.email.toLowerCase()) {
        return res.status(403).json({ message: "This invitation is not for you" });
      }
      
      if (collaborator.inviteStatus !== 'pending') {
        return res.status(400).json({ message: "Invitation has already been processed" });
      }
      
      // Decline by removing the invitation
      await storage.removeCollaborator(collaboratorId);
      res.status(204).send();
    } catch (error) {
      console.error("Error declining invitation:", error);
      res.status(400).json({ message: "Failed to decline invitation" });
    }
  });

  app.delete('/api/collaborators/:id', isAuthenticated, async (req: any, res) => {
    try {
      const collaboratorId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      // Get collaborator to find project
      const collaborator = await storage.getCollaborator(collaboratorId);
      if (!collaborator) {
        return res.status(404).json({ message: "Collaborator not found" });
      }
      
      // Only project owners can remove collaborators
      const project = await storage.getProject(collaborator.projectId);
      if (!project || project.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied - only project owners can remove collaborators" });
      }
      
      await storage.removeCollaborator(collaboratorId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing collaborator:", error);
      res.status(500).json({ message: "Failed to remove collaborator" });
    }
  });

  app.delete('/api/clear-all-data', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Clear all data for the authenticated user
      await storage.clearAllData(userId);
      
      res.json({ success: true, message: "All data cleared successfully" });
    } catch (error) {
      console.error("Error clearing all data:", error);
      res.status(500).json({ message: "Failed to clear all data" });
    }
  });

  app.post('/api/restore-archive', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { masterVision, goals, objectives, metrics, projects: archivedProjects, metadata } = req.body;
      
      if (!masterVision || !metadata) {
        return res.status(400).json({ message: "Invalid archive format" });
      }
      
      // Get user's first project or create one
      let userProjects = await storage.getUserProjects(userId);
      let projectId: number;
      
      if (userProjects.length === 0) {
        const newProject = await storage.createProject({
          name: metadata.projectName || "Restored Project",
          ownerId: userId,
        });
        projectId = newProject.id;
      } else {
        projectId = userProjects[0].id;
      }
      
      // Create the master vision
      const newVision = await storage.createMasterVision({
        projectId,
        title: masterVision.title,
        description: masterVision.description || null,
        visionStatement: masterVision.visionStatement || "",
        priority: typeof masterVision.priority === 'number' ? masterVision.priority : 1,
        createdBy: userId,
      });
      
      // Combine all items from archive
      const allItems = [
        ...(goals || []),
        ...(objectives || []),
        ...(metrics || []),
        ...(archivedProjects || []),
      ];
      
      if (allItems.length > 0) {
        const goalIdMap = new Map<number, number>(); // old id -> new id
        
        // First pass: create all items without parent references
        for (const item of allItems) {
          const newItem = await storage.createVisionGoal({
            masterVisionId: newVision.id,
            title: item.title,
            description: item.description || null,
            type: item.type || "goal",
            status: item.status || "not_started",
            priority: item.priority || "medium",
            targetDate: item.targetDate ? new Date(item.targetDate) : null,
            parentGoalId: null, // Set to null initially
          });
          goalIdMap.set(item.id, newItem.id);
        }
        
        // Second pass: update parent references
        for (const item of allItems) {
          if (item.parentGoalId && goalIdMap.has(item.parentGoalId)) {
            const newItemId = goalIdMap.get(item.id);
            const newParentId = goalIdMap.get(item.parentGoalId);
            if (newItemId && newParentId) {
              await storage.updateVisionGoal(newItemId, {
                parentGoalId: newParentId,
              });
            }
          }
        }
      }
      
      res.json({ success: true, message: "Archive restored successfully", visionId: newVision.id });
    } catch (error) {
      console.error("Error restoring archive:", error);
      res.status(500).json({ message: "Failed to restore archive" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
