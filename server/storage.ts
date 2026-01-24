import {
  users,
  organizations,
  projects,
  masterVisions,
  visionGoals,
  assessments,
  roadmapItems,
  businessCases,
  solutionOptions,
  okrs,
  tasks,
  issues,
  processMaps,
  valueMetrics,
  documents,
  projectSharing,
  kpis,
  workspaceCollaborators,
  type User,
  type UpsertUser,
  type Organization,
  type InsertOrganization,
  type Project,
  type InsertProject,
  type MasterVision,
  type InsertMasterVision,
  type VisionGoal,
  type InsertVisionGoal,
  type Assessment,
  type InsertAssessment,
  type RoadmapItem,
  type InsertRoadmapItem,
  type BusinessCase,
  type InsertBusinessCase,
  type SolutionOption,
  type InsertSolutionOption,
  type OKR,
  type InsertOKR,
  type Task,
  type InsertTask,
  type Issue,
  type InsertIssue,
  type ProcessMap,
  type InsertProcessMap,
  type ValueMetric,
  type InsertValueMetric,
  type Document,
  type InsertDocument,
  type ProjectSharing,
  type InsertProjectSharing,
  type KPI,
  type InsertKPI,
  type WorkspaceCollaborator,
  type InsertWorkspaceCollaborator,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, or, inArray } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Organization operations
  createOrganization(organization: InsertOrganization): Promise<Organization>;
  getOrganization(id: number): Promise<Organization | undefined>;
  getUserOrganizations(userId: string): Promise<Organization[]>;
  
  // Project operations
  createProject(project: InsertProject): Promise<Project>;
  getProject(id: number): Promise<Project | undefined>;
  getUserProjects(userId: string): Promise<Project[]>;
  getOrganizationProjects(organizationId: number): Promise<Project[]>;
  updateProject(id: number, updates: Partial<InsertProject>): Promise<Project>;
  
  // Master Vision operations
  createMasterVision(masterVision: InsertMasterVision): Promise<MasterVision>;
  getMasterVision(id: number): Promise<MasterVision | undefined>;
  getProjectMasterVisions(projectId: number): Promise<MasterVision[]>;
  updateMasterVision(id: number, updates: Partial<InsertMasterVision>): Promise<MasterVision>;
  deleteMasterVision(id: number): Promise<void>;
  
  // Vision Goal operations
  createVisionGoal(visionGoal: InsertVisionGoal): Promise<VisionGoal>;
  getVisionGoal(id: number): Promise<VisionGoal | undefined>;
  getMasterVisionGoals(masterVisionId: number): Promise<VisionGoal[]>;
  updateVisionGoal(id: number, updates: Partial<InsertVisionGoal>): Promise<VisionGoal>;
  deleteVisionGoal(id: number): Promise<void>;
  
  // Assessment operations
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessment(id: number): Promise<Assessment | undefined>;
  getProjectAssessments(projectId: number): Promise<Assessment[]>;
  updateAssessment(id: number, updates: Partial<InsertAssessment>): Promise<Assessment>;
  
  // Roadmap operations
  createRoadmapItem(item: InsertRoadmapItem): Promise<RoadmapItem>;
  getRoadmapItem(id: number): Promise<RoadmapItem | undefined>;
  getProjectRoadmapItems(projectId: number): Promise<RoadmapItem[]>;
  updateRoadmapItem(id: number, updates: Partial<InsertRoadmapItem>): Promise<RoadmapItem>;
  deleteRoadmapItem(id: number): Promise<void>;
  
  // Business Case operations
  createBusinessCase(businessCase: InsertBusinessCase): Promise<BusinessCase>;
  getBusinessCase(id: number): Promise<BusinessCase | undefined>;
  getProjectBusinessCases(projectId: number): Promise<BusinessCase[]>;
  updateBusinessCase(id: number, updates: Partial<InsertBusinessCase>): Promise<BusinessCase>;
  
  // Solution Option operations
  createSolutionOption(option: InsertSolutionOption): Promise<SolutionOption>;
  getSolutionOption(id: number): Promise<SolutionOption | undefined>;
  getProjectSolutionOptions(projectId: number): Promise<SolutionOption[]>;
  updateSolutionOption(id: number, updates: Partial<InsertSolutionOption>): Promise<SolutionOption>;
  deleteSolutionOption(id: number): Promise<void>;
  
  // OKR operations
  createOKR(okr: InsertOKR): Promise<OKR>;
  getOKR(id: number): Promise<OKR | undefined>;
  getProjectOKRs(projectId: number): Promise<OKR[]>;
  updateOKR(id: number, updates: Partial<InsertOKR>): Promise<OKR>;
  deleteOKR(id: number): Promise<void>;
  
  // Task operations
  createTask(task: InsertTask): Promise<Task>;
  getTask(id: number): Promise<Task | undefined>;
  getProjectTasks(projectId: number): Promise<Task[]>;
  getUserTasks(userId: string): Promise<Task[]>;
  updateTask(id: number, updates: Partial<InsertTask>): Promise<Task>;
  deleteTask(id: number): Promise<void>;
  
  // Issue operations
  createIssue(issue: InsertIssue): Promise<Issue>;
  getIssue(id: number): Promise<Issue | undefined>;
  getProjectIssues(projectId: number): Promise<Issue[]>;
  updateIssue(id: number, updates: Partial<InsertIssue>): Promise<Issue>;
  deleteIssue(id: number): Promise<void>;
  
  // Process Map operations
  createProcessMap(processMap: InsertProcessMap): Promise<ProcessMap>;
  getProcessMap(id: number): Promise<ProcessMap | undefined>;
  getProjectProcessMaps(projectId: number): Promise<ProcessMap[]>;
  updateProcessMap(id: number, updates: Partial<InsertProcessMap>): Promise<ProcessMap>;
  deleteProcessMap(id: number): Promise<void>;
  
  // Value Metrics operations
  createValueMetric(metric: InsertValueMetric): Promise<ValueMetric>;
  getValueMetric(id: number): Promise<ValueMetric | undefined>;
  getProjectValueMetrics(projectId: number): Promise<ValueMetric[]>;
  updateValueMetric(id: number, updates: Partial<InsertValueMetric>): Promise<ValueMetric>;
  deleteValueMetric(id: number): Promise<void>;
  
  // Document operations
  createDocument(document: InsertDocument): Promise<Document>;
  getDocument(id: number): Promise<Document | undefined>;
  getProjectDocuments(projectId: number): Promise<Document[]>;
  updateDocument(id: number, updates: Partial<InsertDocument>): Promise<Document>;
  deleteDocument(id: number): Promise<void>;
  
  // Project Sharing operations
  createProjectSharing(sharing: InsertProjectSharing): Promise<ProjectSharing>;
  getProjectSharing(projectId: number): Promise<ProjectSharing[]>;
  removeProjectSharing(projectId: number, email: string): Promise<void>;
  updateProjectPrivacy(projectId: number, isPublic: boolean): Promise<Project>;
  
  // KPI operations
  createKPI(kpi: InsertKPI): Promise<KPI>;
  getKPI(id: number): Promise<KPI | undefined>;
  getObjectiveKPIs(objectiveId: number): Promise<KPI[]>;
  getProjectKPIs(projectId: number): Promise<KPI[]>;
  updateKPI(id: number, updates: Partial<InsertKPI>): Promise<KPI>;
  deleteKPI(id: number): Promise<void>;
  
  // Workspace Collaborator operations
  addCollaborator(collaborator: InsertWorkspaceCollaborator): Promise<WorkspaceCollaborator>;
  getCollaborator(id: number): Promise<WorkspaceCollaborator | undefined>;
  getProjectCollaborators(projectId: number): Promise<WorkspaceCollaborator[]>;
  getUserCollaborations(userId: string): Promise<WorkspaceCollaborator[]>;
  getPendingInvitationsByEmail(email: string): Promise<WorkspaceCollaborator[]>;
  updateCollaborator(id: number, updates: Partial<InsertWorkspaceCollaborator>): Promise<WorkspaceCollaborator>;
  removeCollaborator(id: number): Promise<void>;
  acceptInvitation(id: number, userId: string): Promise<WorkspaceCollaborator>;
  
  // Clear all data operations
  clearAllData(userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Organization operations
  async createOrganization(organization: InsertOrganization): Promise<Organization> {
    const [org] = await db.insert(organizations).values(organization).returning();
    return org;
  }

  async getOrganization(id: number): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.id, id));
    return org;
  }

  async getUserOrganizations(userId: string): Promise<Organization[]> {
    return await db.select().from(organizations).where(eq(organizations.ownerId, userId));
  }

  // Project operations
  async createProject(project: InsertProject): Promise<Project> {
    const [proj] = await db.insert(projects).values(project).returning();
    return proj;
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async getUserProjects(userId: string): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.ownerId, userId)).orderBy(desc(projects.createdAt));
  }

  async getOrganizationProjects(organizationId: number): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.organizationId, organizationId)).orderBy(desc(projects.createdAt));
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project> {
    const [project] = await db.update(projects).set({ ...updates, updatedAt: new Date() }).where(eq(projects.id, id)).returning();
    return project;
  }

  // Master Vision operations
  async createMasterVision(masterVision: InsertMasterVision): Promise<MasterVision> {
    const [vision] = await db.insert(masterVisions).values(masterVision).returning();
    return vision;
  }

  async getMasterVision(id: number): Promise<MasterVision | undefined> {
    const [vision] = await db.select().from(masterVisions).where(eq(masterVisions.id, id));
    return vision;
  }

  async getProjectMasterVisions(projectId: number): Promise<MasterVision[]> {
    return await db.select().from(masterVisions).where(eq(masterVisions.projectId, projectId)).orderBy(desc(masterVisions.createdAt));
  }

  async updateMasterVision(id: number, updates: Partial<InsertMasterVision>): Promise<MasterVision> {
    const [vision] = await db.update(masterVisions).set({ ...updates, updatedAt: new Date() }).where(eq(masterVisions.id, id)).returning();
    return vision;
  }

  async deleteMasterVision(id: number): Promise<void> {
    await db.delete(masterVisions).where(eq(masterVisions.id, id));
  }

  // Vision Goal operations
  async createVisionGoal(visionGoal: InsertVisionGoal): Promise<VisionGoal> {
    const [goal] = await db.insert(visionGoals).values(visionGoal).returning();
    return goal;
  }

  async getVisionGoal(id: number): Promise<VisionGoal | undefined> {
    const [goal] = await db.select().from(visionGoals).where(eq(visionGoals.id, id));
    return goal;
  }

  async getMasterVisionGoals(masterVisionId: number): Promise<VisionGoal[]> {
    return await db.select().from(visionGoals).where(eq(visionGoals.masterVisionId, masterVisionId)).orderBy(asc(visionGoals.priority));
  }

  async updateVisionGoal(id: number, updates: Partial<InsertVisionGoal>): Promise<VisionGoal> {
    const [goal] = await db.update(visionGoals).set({ ...updates, updatedAt: new Date() }).where(eq(visionGoals.id, id)).returning();
    return goal;
  }

  async deleteVisionGoal(id: number): Promise<void> {
    // First, delete all child records that reference this goal
    await db.delete(visionGoals).where(eq(visionGoals.parentGoalId, id));
    
    // Then delete the goal itself
    await db.delete(visionGoals).where(eq(visionGoals.id, id));
  }

  // Assessment operations
  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const [assess] = await db.insert(assessments).values(assessment).returning();
    return assess;
  }

  async getAssessment(id: number): Promise<Assessment | undefined> {
    const [assessment] = await db.select().from(assessments).where(eq(assessments.id, id));
    return assessment;
  }

  async getProjectAssessments(projectId: number): Promise<Assessment[]> {
    return await db.select().from(assessments).where(eq(assessments.projectId, projectId)).orderBy(desc(assessments.completedAt));
  }

  async updateAssessment(id: number, updates: Partial<InsertAssessment>): Promise<Assessment> {
    const [assessment] = await db.update(assessments).set(updates).where(eq(assessments.id, id)).returning();
    return assessment;
  }

  // Roadmap operations
  async createRoadmapItem(item: InsertRoadmapItem): Promise<RoadmapItem> {
    const [roadmapItem] = await db.insert(roadmapItems).values(item).returning();
    return roadmapItem;
  }

  async getRoadmapItem(id: number): Promise<RoadmapItem | undefined> {
    const [item] = await db.select().from(roadmapItems).where(eq(roadmapItems.id, id));
    return item;
  }

  async getProjectRoadmapItems(projectId: number): Promise<RoadmapItem[]> {
    return await db.select().from(roadmapItems).where(eq(roadmapItems.projectId, projectId)).orderBy(asc(roadmapItems.startDate));
  }

  async updateRoadmapItem(id: number, updates: Partial<InsertRoadmapItem>): Promise<RoadmapItem> {
    const [item] = await db.update(roadmapItems).set({ ...updates, updatedAt: new Date() }).where(eq(roadmapItems.id, id)).returning();
    return item;
  }

  async deleteRoadmapItem(id: number): Promise<void> {
    await db.delete(roadmapItems).where(eq(roadmapItems.id, id));
  }

  // Business Case operations
  async createBusinessCase(businessCase: InsertBusinessCase): Promise<BusinessCase> {
    const [bCase] = await db.insert(businessCases).values(businessCase).returning();
    return bCase;
  }

  async getBusinessCase(id: number): Promise<BusinessCase | undefined> {
    const [businessCase] = await db.select().from(businessCases).where(eq(businessCases.id, id));
    return businessCase;
  }

  async getProjectBusinessCases(projectId: number): Promise<BusinessCase[]> {
    return await db.select().from(businessCases).where(eq(businessCases.projectId, projectId)).orderBy(desc(businessCases.createdAt));
  }

  async updateBusinessCase(id: number, updates: Partial<InsertBusinessCase>): Promise<BusinessCase> {
    const [businessCase] = await db.update(businessCases).set({ ...updates, updatedAt: new Date() }).where(eq(businessCases.id, id)).returning();
    return businessCase;
  }

  // Solution Option operations
  async createSolutionOption(option: InsertSolutionOption): Promise<SolutionOption> {
    const [solutionOption] = await db.insert(solutionOptions).values(option).returning();
    return solutionOption;
  }

  async getSolutionOption(id: number): Promise<SolutionOption | undefined> {
    const [option] = await db.select().from(solutionOptions).where(eq(solutionOptions.id, id));
    return option;
  }

  async getProjectSolutionOptions(projectId: number): Promise<SolutionOption[]> {
    return await db.select().from(solutionOptions).where(eq(solutionOptions.projectId, projectId)).orderBy(desc(solutionOptions.createdAt));
  }

  async updateSolutionOption(id: number, updates: Partial<InsertSolutionOption>): Promise<SolutionOption> {
    const [option] = await db.update(solutionOptions).set({ ...updates, updatedAt: new Date() }).where(eq(solutionOptions.id, id)).returning();
    return option;
  }

  async deleteSolutionOption(id: number): Promise<void> {
    await db.delete(solutionOptions).where(eq(solutionOptions.id, id));
  }

  // OKR operations
  async createOKR(okr: InsertOKR): Promise<OKR> {
    const [newOkr] = await db.insert(okrs).values(okr).returning();
    return newOkr;
  }

  async getOKR(id: number): Promise<OKR | undefined> {
    const [okr] = await db.select().from(okrs).where(eq(okrs.id, id));
    return okr;
  }

  async getProjectOKRs(projectId: number): Promise<OKR[]> {
    return await db.select().from(okrs).where(eq(okrs.projectId, projectId)).orderBy(desc(okrs.createdAt));
  }

  async updateOKR(id: number, updates: Partial<InsertOKR>): Promise<OKR> {
    const [okr] = await db.update(okrs).set({ ...updates, updatedAt: new Date() }).where(eq(okrs.id, id)).returning();
    return okr;
  }

  async deleteOKR(id: number): Promise<void> {
    await db.delete(okrs).where(eq(okrs.id, id));
  }

  // Task operations
  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async getTask(id: number): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async getProjectTasks(projectId: number): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.projectId, projectId)).orderBy(desc(tasks.createdAt));
  }

  async getUserTasks(userId: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.assigneeId, userId)).orderBy(desc(tasks.createdAt));
  }

  async updateTask(id: number, updates: Partial<InsertTask>): Promise<Task> {
    const [task] = await db.update(tasks).set({ ...updates, updatedAt: new Date() }).where(eq(tasks.id, id)).returning();
    return task;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  // Issue operations
  async createIssue(issue: InsertIssue): Promise<Issue> {
    const [newIssue] = await db.insert(issues).values(issue).returning();
    return newIssue;
  }

  async getIssue(id: number): Promise<Issue | undefined> {
    const [issue] = await db.select().from(issues).where(eq(issues.id, id));
    return issue;
  }

  async getProjectIssues(projectId: number): Promise<Issue[]> {
    return await db.select().from(issues).where(eq(issues.projectId, projectId)).orderBy(desc(issues.createdAt));
  }

  async updateIssue(id: number, updates: Partial<InsertIssue>): Promise<Issue> {
    const [issue] = await db.update(issues).set({ ...updates, updatedAt: new Date() }).where(eq(issues.id, id)).returning();
    return issue;
  }

  async deleteIssue(id: number): Promise<void> {
    await db.delete(issues).where(eq(issues.id, id));
  }

  // Process Map operations
  async createProcessMap(processMap: InsertProcessMap): Promise<ProcessMap> {
    const [newProcessMap] = await db.insert(processMaps).values(processMap).returning();
    return newProcessMap;
  }

  async getProcessMap(id: number): Promise<ProcessMap | undefined> {
    const [processMap] = await db.select().from(processMaps).where(eq(processMaps.id, id));
    return processMap;
  }

  async getProjectProcessMaps(projectId: number): Promise<ProcessMap[]> {
    return await db.select().from(processMaps).where(eq(processMaps.projectId, projectId)).orderBy(desc(processMaps.createdAt));
  }

  async updateProcessMap(id: number, updates: Partial<InsertProcessMap>): Promise<ProcessMap> {
    const [processMap] = await db.update(processMaps).set({ ...updates, updatedAt: new Date() }).where(eq(processMaps.id, id)).returning();
    return processMap;
  }

  async deleteProcessMap(id: number): Promise<void> {
    await db.delete(processMaps).where(eq(processMaps.id, id));
  }

  // Value Metrics operations
  async createValueMetric(metric: InsertValueMetric): Promise<ValueMetric> {
    const [newMetric] = await db.insert(valueMetrics).values(metric).returning();
    return newMetric;
  }

  async getValueMetric(id: number): Promise<ValueMetric | undefined> {
    const [metric] = await db.select().from(valueMetrics).where(eq(valueMetrics.id, id));
    return metric;
  }

  async getProjectValueMetrics(projectId: number): Promise<ValueMetric[]> {
    return await db.select().from(valueMetrics).where(eq(valueMetrics.projectId, projectId)).orderBy(desc(valueMetrics.createdAt));
  }

  async updateValueMetric(id: number, updates: Partial<InsertValueMetric>): Promise<ValueMetric> {
    const [metric] = await db.update(valueMetrics).set({ ...updates, updatedAt: new Date() }).where(eq(valueMetrics.id, id)).returning();
    return metric;
  }

  async deleteValueMetric(id: number): Promise<void> {
    await db.delete(valueMetrics).where(eq(valueMetrics.id, id));
  }

  // Document operations
  async createDocument(document: InsertDocument): Promise<Document> {
    const [newDocument] = await db.insert(documents).values(document).returning();
    return newDocument;
  }

  async getDocument(id: number): Promise<Document | undefined> {
    const [document] = await db.select().from(documents).where(eq(documents.id, id));
    return document;
  }

  async getProjectDocuments(projectId: number): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.projectId, projectId)).orderBy(desc(documents.createdAt));
  }

  async updateDocument(id: number, updates: Partial<InsertDocument>): Promise<Document> {
    const [document] = await db.update(documents).set({ ...updates, updatedAt: new Date() }).where(eq(documents.id, id)).returning();
    return document;
  }

  async deleteDocument(id: number): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  // Project Sharing operations
  async createProjectSharing(sharing: InsertProjectSharing): Promise<ProjectSharing> {
    const [newSharing] = await db
      .insert(projectSharing)
      .values(sharing)
      .returning();
    return newSharing;
  }

  async getProjectSharing(projectId: number): Promise<ProjectSharing[]> {
    return await db
      .select()
      .from(projectSharing)
      .where(eq(projectSharing.projectId, projectId));
  }

  async removeProjectSharing(projectId: number, email: string): Promise<void> {
    await db
      .delete(projectSharing)
      .where(
        and(
          eq(projectSharing.projectId, projectId),
          eq(projectSharing.email, email)
        )
      );
  }

  async updateProjectPrivacy(projectId: number, isPublic: boolean): Promise<Project> {
    const [updatedProject] = await db
      .update(projects)
      .set({ isPublic, updatedAt: new Date() })
      .where(eq(projects.id, projectId))
      .returning();
    return updatedProject;
  }

  // KPI operations
  async createKPI(kpi: InsertKPI): Promise<KPI> {
    const [newKPI] = await db.insert(kpis).values(kpi).returning();
    return newKPI;
  }

  async getKPI(id: number): Promise<KPI | undefined> {
    const [kpi] = await db.select().from(kpis).where(eq(kpis.id, id));
    return kpi;
  }

  async getObjectiveKPIs(objectiveId: number): Promise<KPI[]> {
    return await db.select().from(kpis).where(eq(kpis.objectiveId, objectiveId)).orderBy(desc(kpis.createdAt));
  }

  async getProjectKPIs(projectId: number): Promise<KPI[]> {
    return await db.select().from(kpis).where(eq(kpis.projectId, projectId)).orderBy(desc(kpis.createdAt));
  }

  async updateKPI(id: number, updates: Partial<InsertKPI>): Promise<KPI> {
    const [kpi] = await db.update(kpis).set({ ...updates, updatedAt: new Date() }).where(eq(kpis.id, id)).returning();
    return kpi;
  }

  async deleteKPI(id: number): Promise<void> {
    await db.delete(kpis).where(eq(kpis.id, id));
  }

  // Workspace Collaborator operations
  async addCollaborator(collaborator: InsertWorkspaceCollaborator): Promise<WorkspaceCollaborator> {
    const [newCollaborator] = await db.insert(workspaceCollaborators).values(collaborator).returning();
    return newCollaborator;
  }

  async getCollaborator(id: number): Promise<WorkspaceCollaborator | undefined> {
    const [collaborator] = await db.select().from(workspaceCollaborators).where(eq(workspaceCollaborators.id, id));
    return collaborator;
  }

  async getProjectCollaborators(projectId: number): Promise<WorkspaceCollaborator[]> {
    return await db.select().from(workspaceCollaborators).where(eq(workspaceCollaborators.projectId, projectId));
  }

  async getUserCollaborations(userId: string): Promise<WorkspaceCollaborator[]> {
    return await db.select().from(workspaceCollaborators).where(eq(workspaceCollaborators.userId, userId));
  }

  async getPendingInvitationsByEmail(email: string): Promise<WorkspaceCollaborator[]> {
    return await db.select().from(workspaceCollaborators).where(
      and(
        eq(workspaceCollaborators.email, email),
        eq(workspaceCollaborators.inviteStatus, 'pending')
      )
    );
  }

  async updateCollaborator(id: number, updates: Partial<InsertWorkspaceCollaborator>): Promise<WorkspaceCollaborator> {
    const [collaborator] = await db.update(workspaceCollaborators).set(updates).where(eq(workspaceCollaborators.id, id)).returning();
    return collaborator;
  }

  async removeCollaborator(id: number): Promise<void> {
    await db.delete(workspaceCollaborators).where(eq(workspaceCollaborators.id, id));
  }

  async acceptInvitation(id: number, userId: string): Promise<WorkspaceCollaborator> {
    const [collaborator] = await db
      .update(workspaceCollaborators)
      .set({ userId, inviteStatus: 'accepted', acceptedAt: new Date() })
      .where(eq(workspaceCollaborators.id, id))
      .returning();
    return collaborator;
  }

  async clearAllData(userId: string): Promise<void> {
    // Get all projects owned by this user
    const userProjects = await db.select().from(projects).where(eq(projects.ownerId, userId));
    const projectIds = userProjects.map(p => p.id);
    
    if (projectIds.length > 0) {
      // Delete in order respecting foreign key constraints
      // First delete child records that depend on other records
      for (const projectId of projectIds) {
        // Delete KPIs first (depend on objectives)
        await db.delete(kpis).where(eq(kpis.projectId, projectId));
        
        // Delete workspace collaborators
        await db.delete(workspaceCollaborators).where(eq(workspaceCollaborators.projectId, projectId));
        
        // Delete project sharing
        await db.delete(projectSharing).where(eq(projectSharing.projectId, projectId));
        
        // Delete documents
        await db.delete(documents).where(eq(documents.projectId, projectId));
        
        // Delete value metrics
        await db.delete(valueMetrics).where(eq(valueMetrics.projectId, projectId));
        
        // Delete process maps
        await db.delete(processMaps).where(eq(processMaps.projectId, projectId));
        
        // Delete issues
        await db.delete(issues).where(eq(issues.projectId, projectId));
        
        // Delete tasks
        await db.delete(tasks).where(eq(tasks.projectId, projectId));
        
        // Delete OKRs
        await db.delete(okrs).where(eq(okrs.projectId, projectId));
        
        // Delete solution options
        await db.delete(solutionOptions).where(eq(solutionOptions.projectId, projectId));
        
        // Delete business cases
        await db.delete(businessCases).where(eq(businessCases.projectId, projectId));
        
        // Delete roadmap items
        await db.delete(roadmapItems).where(eq(roadmapItems.projectId, projectId));
        
        // Delete assessments
        await db.delete(assessments).where(eq(assessments.projectId, projectId));
        
        // Get master visions for this project
        const projectMasterVisions = await db.select().from(masterVisions).where(eq(masterVisions.projectId, projectId));
        
        for (const mv of projectMasterVisions) {
          // Delete vision goals
          await db.delete(visionGoals).where(eq(visionGoals.masterVisionId, mv.id));
        }
        
        // Delete master visions
        await db.delete(masterVisions).where(eq(masterVisions.projectId, projectId));
      }
      
      // Delete projects
      await db.delete(projects).where(eq(projects.ownerId, userId));
    }
    
    // Delete user's organizations
    await db.delete(organizations).where(eq(organizations.ownerId, userId));
  }
}

export const storage = new DatabaseStorage();
