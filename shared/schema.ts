import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  boolean,
  decimal,
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organizations table
export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects table
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  objective: text("objective"),
  organizationId: integer("organization_id").references(() => organizations.id),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  budget: decimal("budget", { precision: 15, scale: 2 }),
  expectedRoi: decimal("expected_roi", { precision: 5, scale: 2 }),
  teamSize: integer("team_size"),
  currentPhase: varchar("current_phase", { length: 50 }).default("assess"),
  status: varchar("status", { length: 50 }).default("active"),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Master Visions
export const masterVisions = pgTable("master_visions", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  visionStatement: text("vision_statement").notNull(),
  strategicContext: text("strategic_context"),
  expectedOutcomes: text("expected_outcomes"),
  timeHorizon: varchar("time_horizon", { length: 50 }),
  status: varchar("status", { length: 50 }).default("draft"),
  priority: integer("priority").default(1),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vision Goals (linked to Master Visions)
export const visionGoals = pgTable("vision_goals", {
  id: serial("id").primaryKey(),
  masterVisionId: integer("master_vision_id").references(() => masterVisions.id),
  parentGoalId: integer("parent_goal_id").references(() => visionGoals.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  type: varchar("type", { length: 100 }),
  priority: varchar("priority", { length: 50 }),
  dueDate: timestamp("due_date"),
  status: varchar("status", { length: 50 }).default("planned"),
  targetValue: varchar("target_value", { length: 255 }),
  currentValue: varchar("current_value", { length: 255 }),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Digital Maturity Assessments
export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  peopleScore: integer("people_score"),
  processScore: integer("process_score"),
  technologyScore: integer("technology_score"),
  overallScore: integer("overall_score"),
  peopleNotes: text("people_notes"),
  processNotes: text("process_notes"),
  technologyNotes: text("technology_notes"),
  recommendations: text("recommendations"),
  completedAt: timestamp("completed_at").defaultNow(),
  createdBy: varchar("created_by").notNull().references(() => users.id),
});

// Roadmap Items
export const roadmapItems = pgTable("roadmap_items", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  priority: varchar("priority", { length: 50 }).default("medium"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  status: varchar("status", { length: 50 }).default("planned"),
  dependencies: jsonb("dependencies"),
  assigneeId: varchar("assignee_id").references(() => users.id),
  estimatedCost: decimal("estimated_cost", { precision: 12, scale: 2 }),
  actualCost: decimal("actual_cost", { precision: 12, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Business Cases
export const businessCases = pgTable("business_cases", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  currentSituation: text("current_situation"),
  proposedSolution: text("proposed_solution"),
  expectedBenefits: text("expected_benefits"),
  investmentRequired: decimal("investment_required", { precision: 15, scale: 2 }),
  expectedSavings: decimal("expected_savings", { precision: 15, scale: 2 }),
  roi: decimal("roi", { precision: 5, scale: 2 }),
  paybackPeriod: integer("payback_period"),
  risks: text("risks"),
  assumptions: text("assumptions"),
  approvalStatus: varchar("approval_status", { length: 50 }).default("pending"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Solution Options
export const solutionOptions = pgTable("solution_options", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  tco: decimal("tco", { precision: 15, scale: 2 }),
  roi: decimal("roi", { precision: 5, scale: 2 }),
  integrationLevel: varchar("integration_level", { length: 50 }),
  scalability: varchar("scalability", { length: 50 }),
  features: jsonb("features"),
  pros: jsonb("pros"),
  cons: jsonb("cons"),
  recommendation: varchar("recommendation", { length: 50 }),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// OKRs (Objectives and Key Results)
export const okrs = pgTable("okrs", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  department: varchar("department", { length: 100 }),
  objective: text("objective").notNull(),
  keyResults: jsonb("key_results"),
  progress: integer("progress").default(0),
  ownerId: varchar("owner_id").references(() => users.id),
  quarter: varchar("quarter", { length: 10 }),
  year: integer("year"),
  status: varchar("status", { length: 50 }).default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tasks
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  priority: varchar("priority", { length: 50 }).default("medium"),
  status: varchar("status", { length: 50 }).default("todo"),
  assigneeId: varchar("assignee_id").references(() => users.id),
  dueDate: timestamp("due_date"),
  estimatedHours: integer("estimated_hours"),
  actualHours: integer("actual_hours"),
  tags: jsonb("tags"),
  parentTaskId: integer("parent_task_id"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Issues and Constraints
export const issues = pgTable("issues", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  type: varchar("type", { length: 50 }).notNull(), // bottleneck, constraint, blocker, showstopper
  severity: varchar("severity", { length: 50 }).default("medium"),
  status: varchar("status", { length: 50 }).default("open"),
  affectedArea: varchar("affected_area", { length: 100 }),
  rootCause: text("root_cause"),
  resolution: text("resolution"),
  assigneeId: varchar("assignee_id").references(() => users.id),
  reportedBy: varchar("reported_by").notNull().references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Process Maps
export const processMaps = pgTable("process_maps", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  currentState: jsonb("current_state"),
  futureState: jsonb("future_state"),
  problemAreas: jsonb("problem_areas"),
  kaizen: text("kaizen"),
  gemba: text("gemba"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// KPIs (Key Performance Indicators) - linked to objectives
export const kpis = pgTable("kpis", {
  id: serial("id").primaryKey(),
  objectiveId: integer("objective_id").references(() => visionGoals.id),
  projectId: integer("project_id").references(() => projects.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  targetValue: decimal("target_value", { precision: 15, scale: 2 }),
  currentValue: decimal("current_value", { precision: 15, scale: 2 }),
  baselineValue: decimal("baseline_value", { precision: 15, scale: 2 }),
  unit: varchar("unit", { length: 50 }),
  frequency: varchar("frequency", { length: 50 }).default("monthly"), // daily, weekly, monthly, quarterly
  status: varchar("status", { length: 50 }).default("on_track"), // on_track, at_risk, off_track
  trend: varchar("trend", { length: 50 }).default("stable"), // improving, stable, declining
  owner: varchar("owner").references(() => users.id),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Workspace Collaborators - links users to projects as team members
export const workspaceCollaborators = pgTable("workspace_collaborators", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id),
  userId: varchar("user_id").references(() => users.id),
  email: varchar("email", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).default("contributor"), // owner, admin, contributor, viewer
  inviteStatus: varchar("invite_status", { length: 50 }).default("pending"), // pending, accepted, declined
  invitedBy: varchar("invited_by").notNull().references(() => users.id),
  invitedAt: timestamp("invited_at").defaultNow(),
  acceptedAt: timestamp("accepted_at"),
});

// Value Tracking
export const valueMetrics = pgTable("value_metrics", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  metricName: varchar("metric_name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }),
  baselineValue: decimal("baseline_value", { precision: 15, scale: 2 }),
  currentValue: decimal("current_value", { precision: 15, scale: 2 }),
  targetValue: decimal("target_value", { precision: 15, scale: 2 }),
  unit: varchar("unit", { length: 50 }),
  measurementDate: timestamp("measurement_date"),
  notes: text("notes"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Documents
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileSize: integer("file_size"),
  fileType: varchar("file_type", { length: 100 }),
  filePath: varchar("file_path", { length: 500 }).notNull(),
  category: varchar("category", { length: 100 }).default("documentation"),
  tags: text("tags").array(),
  version: varchar("version", { length: 50 }).default("1.0"),
  status: varchar("status", { length: 50 }).default("active"),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Project Sharing Settings
export const projectSharing = pgTable("project_sharing", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  email: varchar("email", { length: 255 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending"), // pending, accepted, declined
  invitedBy: varchar("invited_by").notNull().references(() => users.id),
  invitedAt: timestamp("invited_at").defaultNow(),
  accessLevel: varchar("access_level", { length: 50 }).default("viewer"), // viewer, collaborator
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  ownedOrganizations: many(organizations),
  projects: many(projects),
  masterVisions: many(masterVisions),
  visionGoals: many(visionGoals),
  assessments: many(assessments),
  businessCases: many(businessCases),
  solutionOptions: many(solutionOptions),
  okrs: many(okrs),
  assignedTasks: many(tasks),
  createdTasks: many(tasks),
  issues: many(issues),
  processMaps: many(processMaps),
  valueMetrics: many(valueMetrics),
  documents: many(documents),
}));

export const organizationsRelations = relations(organizations, ({ one, many }) => ({
  owner: one(users, { fields: [organizations.ownerId], references: [users.id] }),
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  organization: one(organizations, { fields: [projects.organizationId], references: [organizations.id] }),
  owner: one(users, { fields: [projects.ownerId], references: [users.id] }),
  masterVisions: many(masterVisions),
  assessments: many(assessments),
  roadmapItems: many(roadmapItems),
  businessCases: many(businessCases),
  solutionOptions: many(solutionOptions),
  okrs: many(okrs),
  tasks: many(tasks),
  issues: many(issues),
  processMaps: many(processMaps),
  valueMetrics: many(valueMetrics),
  documents: many(documents),
}));

export const masterVisionsRelations = relations(masterVisions, ({ one, many }) => ({
  project: one(projects, { fields: [masterVisions.projectId], references: [projects.id] }),
  creator: one(users, { fields: [masterVisions.createdBy], references: [users.id] }),
  goals: many(visionGoals),
}));

export const visionGoalsRelations = relations(visionGoals, ({ one, many }) => ({
  masterVision: one(masterVisions, { fields: [visionGoals.masterVisionId], references: [masterVisions.id] }),
  parentGoal: one(visionGoals, {
    fields: [visionGoals.parentGoalId],
    references: [visionGoals.id],
    relationName: "parentGoal",
  }),
  childGoals: many(visionGoals, {
    relationName: "parentGoal",
  }),
  creator: one(users, { fields: [visionGoals.createdBy], references: [users.id] }),
}));

export const assessmentsRelations = relations(assessments, ({ one }) => ({
  project: one(projects, { fields: [assessments.projectId], references: [projects.id] }),
  creator: one(users, { fields: [assessments.createdBy], references: [users.id] }),
}));

export const roadmapItemsRelations = relations(roadmapItems, ({ one }) => ({
  project: one(projects, { fields: [roadmapItems.projectId], references: [projects.id] }),
  assignee: one(users, { fields: [roadmapItems.assigneeId], references: [users.id] }),
}));

export const businessCasesRelations = relations(businessCases, ({ one }) => ({
  project: one(projects, { fields: [businessCases.projectId], references: [projects.id] }),
  creator: one(users, { fields: [businessCases.createdBy], references: [users.id] }),
}));

export const solutionOptionsRelations = relations(solutionOptions, ({ one }) => ({
  project: one(projects, { fields: [solutionOptions.projectId], references: [projects.id] }),
  creator: one(users, { fields: [solutionOptions.createdBy], references: [users.id] }),
}));

export const okrsRelations = relations(okrs, ({ one }) => ({
  project: one(projects, { fields: [okrs.projectId], references: [projects.id] }),
  owner: one(users, { fields: [okrs.ownerId], references: [users.id] }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  project: one(projects, { fields: [tasks.projectId], references: [projects.id] }),
  assignee: one(users, { fields: [tasks.assigneeId], references: [users.id] }),
  creator: one(users, { fields: [tasks.createdBy], references: [users.id] }),
}));

export const issuesRelations = relations(issues, ({ one }) => ({
  project: one(projects, { fields: [issues.projectId], references: [projects.id] }),
  assignee: one(users, { fields: [issues.assigneeId], references: [users.id] }),
  reporter: one(users, { fields: [issues.reportedBy], references: [users.id] }),
}));

export const processMapsRelations = relations(processMaps, ({ one }) => ({
  project: one(projects, { fields: [processMaps.projectId], references: [projects.id] }),
  creator: one(users, { fields: [processMaps.createdBy], references: [users.id] }),
}));

export const valueMetricsRelations = relations(valueMetrics, ({ one }) => ({
  project: one(projects, { fields: [valueMetrics.projectId], references: [projects.id] }),
  creator: one(users, { fields: [valueMetrics.createdBy], references: [users.id] }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  project: one(projects, { fields: [documents.projectId], references: [projects.id] }),
  uploader: one(users, { fields: [documents.uploadedBy], references: [users.id] }),
}));

export const projectSharingRelations = relations(projectSharing, ({ one }) => ({
  project: one(projects, { fields: [projectSharing.projectId], references: [projects.id] }),
  inviter: one(users, { fields: [projectSharing.invitedBy], references: [users.id] }),
}));

export const kpisRelations = relations(kpis, ({ one }) => ({
  objective: one(visionGoals, { fields: [kpis.objectiveId], references: [visionGoals.id] }),
  project: one(projects, { fields: [kpis.projectId], references: [projects.id] }),
  kpiOwner: one(users, { fields: [kpis.owner], references: [users.id] }),
  creator: one(users, { fields: [kpis.createdBy], references: [users.id] }),
}));

export const workspaceCollaboratorsRelations = relations(workspaceCollaborators, ({ one }) => ({
  project: one(projects, { fields: [workspaceCollaborators.projectId], references: [projects.id] }),
  user: one(users, { fields: [workspaceCollaborators.userId], references: [users.id] }),
  inviter: one(users, { fields: [workspaceCollaborators.invitedBy], references: [users.id] }),
}));

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = typeof organizations.$inferInsert;

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

export type MasterVision = typeof masterVisions.$inferSelect;
export type InsertMasterVision = typeof masterVisions.$inferInsert;

export type VisionGoal = typeof visionGoals.$inferSelect;
export type InsertVisionGoal = typeof visionGoals.$inferInsert;

export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = typeof assessments.$inferInsert;

export type RoadmapItem = typeof roadmapItems.$inferSelect;
export type InsertRoadmapItem = typeof roadmapItems.$inferInsert;

export type BusinessCase = typeof businessCases.$inferSelect;
export type InsertBusinessCase = typeof businessCases.$inferInsert;

export type SolutionOption = typeof solutionOptions.$inferSelect;
export type InsertSolutionOption = typeof solutionOptions.$inferInsert;

export type OKR = typeof okrs.$inferSelect;
export type InsertOKR = typeof okrs.$inferInsert;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;

export type Issue = typeof issues.$inferSelect;
export type InsertIssue = typeof issues.$inferInsert;

export type ProcessMap = typeof processMaps.$inferSelect;
export type InsertProcessMap = typeof processMaps.$inferInsert;

export type ValueMetric = typeof valueMetrics.$inferSelect;
export type InsertValueMetric = typeof valueMetrics.$inferInsert;

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

export type ProjectSharing = typeof projectSharing.$inferSelect;
export type InsertProjectSharing = typeof projectSharing.$inferInsert;

export type KPI = typeof kpis.$inferSelect;
export type InsertKPI = typeof kpis.$inferInsert;

export type WorkspaceCollaborator = typeof workspaceCollaborators.$inferSelect;
export type InsertWorkspaceCollaborator = typeof workspaceCollaborators.$inferInsert;

// Zod schemas
export const insertOrganizationSchema = createInsertSchema(organizations).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMasterVisionSchema = createInsertSchema(masterVisions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertVisionGoalSchema = createInsertSchema(visionGoals).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAssessmentSchema = createInsertSchema(assessments).omit({ id: true, completedAt: true });
export const insertRoadmapItemSchema = createInsertSchema(roadmapItems).omit({ id: true, createdAt: true, updatedAt: true });
export const insertBusinessCaseSchema = createInsertSchema(businessCases).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSolutionOptionSchema = createInsertSchema(solutionOptions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOKRSchema = createInsertSchema(okrs).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true, updatedAt: true });
export const insertIssueSchema = createInsertSchema(issues).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProcessMapSchema = createInsertSchema(processMaps).omit({ id: true, createdAt: true, updatedAt: true });
export const insertValueMetricSchema = createInsertSchema(valueMetrics).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDocumentSchema = createInsertSchema(documents).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProjectSharingSchema = createInsertSchema(projectSharing).omit({ id: true, invitedAt: true });
export const insertKPISchema = createInsertSchema(kpis).omit({ id: true, createdAt: true, updatedAt: true });
export const insertWorkspaceCollaboratorSchema = createInsertSchema(workspaceCollaborators).omit({ id: true, invitedAt: true, acceptedAt: true });

// Chat models for AI integrations
export * from "./models/chat";
