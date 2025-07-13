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
} from "@shared/schema";
import { getChatResponse } from "./openai";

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
      const projects = await storage.getUserProjects(userId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get('/api/projects/:id', isAuthenticated, async (req: any, res) => {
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
      const visionData = insertMasterVisionSchema.parse({ ...req.body, createdBy: userId });
      console.log("Parsed vision data:", visionData);
      const vision = await storage.createMasterVision(visionData);
      console.log("Created vision:", vision);
      res.status(201).json(vision);
    } catch (error) {
      console.error("Error creating master vision:", error);
      console.error("Error details:", error.message);
      res.status(400).json({ message: "Failed to create master vision", error: error.message });
    }
  });

  app.get('/api/projects/:projectId/master-visions', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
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
      const vision = await storage.getMasterVision(visionId);
      if (!vision) {
        return res.status(404).json({ message: "Master vision not found" });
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
      const goals = await storage.getMasterVisionGoals(masterVisionId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching vision goals:", error);
      res.status(500).json({ message: "Failed to fetch vision goals" });
    }
  });

  app.get('/api/vision-goals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const goalId = parseInt(req.params.id);
      const goal = await storage.getVisionGoal(goalId);
      if (!goal) {
        return res.status(404).json({ message: "Vision goal not found" });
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
You are an ASCEND Digital Transformation AI Assistant. Provide helpful, structured responses about digital transformation using the ASCEND framework.

**ASCEND Framework Context:**
- **Assess**: Evaluate current digital maturity across People, Process, and Technology
- **Strategize**: Create master visions, set goals, and define roadmaps
- **Cascade**: Communicate transformation to stakeholders
- **Execute**: Implement solutions and manage projects
- **Navigate**: Resolve issues and challenges
- **Deliver**: Track value and measure ROI

**User's Current Context:**
${contextData}

**User Question:** ${message}

Provide a well-structured response with:
1. **Key Points** (bullet format)
2. **ASCEND Framework Relevance** (which phase applies)
3. **Actionable Recommendations**
4. **Next Steps**

Format your response using markdown for better readability.
`;

      console.log("Calling OpenAI with enhanced prompt");
      const response = await getChatResponse(enhancedPrompt);
      console.log("OpenAI response:", response);
      
      res.json({ response });
    } catch (error) {
      console.error("Error getting chat response:", error);
      res.status(500).json({ message: "Failed to get AI response", error: error.message });
    }
  });

  // Helper function to gather user context for RAG
  async function gatherUserContext(userId: string, userMessage: string): Promise<string> {
    try {
      const context = [];
      
      // Get user's projects
      const projects = await storage.getUserProjects(userId);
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
          context.push(`- Category: ${latest.category}, Score: ${latest.score}/5`);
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
              context.push(`- ${issue.title} (${issue.priority} priority)`);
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
      const userId = req.user.claims.sub;
      const assessmentData = insertAssessmentSchema.parse({ ...req.body, createdBy: userId });
      const assessment = await storage.createAssessment(assessmentData);
      res.status(201).json(assessment);
    } catch (error) {
      console.error("Error creating assessment:", error);
      res.status(400).json({ message: "Failed to create assessment" });
    }
  });

  app.get('/api/projects/:id/assessments', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.id);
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
      const businessCases = await storage.getProjectBusinessCases(projectId);
      res.json(businessCases);
    } catch (error) {
      console.error("Error fetching business cases:", error);
      res.status(500).json({ message: "Failed to fetch business cases" });
    }
  });

  // Solution Option routes
  app.post('/api/solution-options', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
      const document = await storage.getDocument(documentId);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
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

  const httpServer = createServer(app);
  return httpServer;
}
