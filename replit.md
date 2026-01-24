# ASCEND Digital Transformation Platform

## Overview

ASCEND is a comprehensive digital transformation management platform that implements the ASCEND framework for organizational digital evolution. The platform guides organizations through a structured 6-phase approach: Assess, Strategize, Cascade, Execute, Navigate, and Deliver. Built as a full-stack web application with React frontend and Express backend, it provides tools for digital maturity assessment, strategic planning, stakeholder communication, project execution, issue resolution, and value tracking.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for development and build processes
- **UI Framework**: Shadcn/UI components with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon serverless PostgreSQL
- **Authentication**: Replit Auth with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL store

### Database Architecture
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` for type-safe sharing
- **Migrations**: Drizzle Kit for schema management
- **Connection**: Neon serverless with connection pooling

## Key Components

### Authentication System
- **Provider**: Replit Auth with OIDC integration
- **Session Storage**: PostgreSQL-backed sessions table
- **User Management**: Automatic user creation and profile management
- **Authorization**: Route-level protection with middleware

### Core Data Models
- **Users**: Profile management with Replit integration
- **Organizations**: Multi-tenant organizational structure
- **Projects**: Digital transformation project containers
- **Assessments**: Digital maturity evaluation data
- **Roadmaps**: Strategic planning and milestone tracking
- **Business Cases**: ROI and value proposition management
- **OKRs**: Objectives and Key Results tracking
- **Tasks**: Project execution and task management
- **Issues**: Problem identification and resolution tracking
- **Process Maps**: Workflow visualization and optimization
- **Value Metrics**: Success measurement and ROI calculation

### Phase-Specific Components
1. **Assess Phase**: Digital maturity assessment forms and scoring
2. **Strategize Phase**: Roadmap builder and goal setting
3. **Cascade Phase**: Stakeholder communication and engagement
4. **Execute Phase**: Project charter, solution design, and task management
5. **Navigate Phase**: Issue tracking and resolution workflows
6. **Deliver Phase**: Value dashboards and ROI measurement

## Data Flow

### Authentication Flow
1. User accesses protected route
2. Replit Auth middleware validates session
3. User profile retrieved from database
4. Session maintained with PostgreSQL store

### Project Management Flow
1. User creates project through authenticated API
2. Project data stored with owner relationship
3. Phase-specific data linked to project
4. Real-time updates through TanStack Query
5. Progress tracking across all phases

### Assessment Flow
1. User selects assessment category (People, Process, Technology)
2. Form data validated with Zod schemas
3. Scores calculated and stored
4. Results displayed with actionable insights

## External Dependencies

### Core Dependencies
- **Database**: Neon PostgreSQL serverless
- **Authentication**: Replit Auth service
- **UI Components**: Radix UI primitives
- **Styling**: Tailwind CSS framework
- **State Management**: TanStack Query
- **Validation**: Zod schema validation
- **ORM**: Drizzle with PostgreSQL driver

### Development Dependencies
- **Build Tools**: Vite, TypeScript, ESBuild
- **Development**: TSX for TypeScript execution
- **Code Quality**: PostCSS, Autoprefixer

## Deployment Strategy

### Development Environment
- **Runtime**: Node.js with TSX for TypeScript execution
- **Database**: Neon PostgreSQL with environment variables
- **Hot Reload**: Vite development server with HMR
- **Session Secret**: Environment-based configuration

### Production Build
- **Frontend**: Vite build to `dist/public`
- **Backend**: ESBuild bundle to `dist/index.js`
- **Database**: Drizzle schema push for migrations
- **Static Assets**: Served from Express in production

### Environment Configuration
- `DATABASE_URL`: Neon PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key
- `REPLIT_DOMAINS`: Authentication domain configuration
- `ISSUER_URL`: OIDC issuer endpoint

## User Preferences

Preferred communication style: Simple, everyday language.

## Changelog

Changelog:
- July 08, 2025. Initial setup
- July 11, 2025. Master Vision save functionality implemented and working successfully:
  - Fixed database schema mismatch by adding missing columns
  - Master Vision create/edit/delete operations fully functional
  - Form validation and error handling implemented
  - Priority field added for Master Vision records
  - Changed button label to "Save" as requested
  - API endpoints tested and confirmed working
- July 11, 2025. Vision Goal edit functionality completely fixed and working:
  - Fixed API request method mismatch (PATCH→PUT) to match server routes
  - Resolved form validation issues with createdBy field handling
  - Edit dialog now properly saves changes to database
  - All CRUD operations for Vision Goals confirmed working
  - Database updates verified with successful save operations
- July 11, 2025. Objective and Metrics creation functionality added:
  - Added "Add Objective" button functionality with defaultType="objective"
  - Added "Define Metrics" button functionality with defaultType="metric"
  - Enhanced CreateVisionGoalDialog to support different types (goal/objective/metric)
  - Dynamic dialog titles and button text based on type
  - Fixed server-side date validation for ISO string dates
  - Objectives and metrics can now be created alongside goals
- July 11, 2025. Parent Goal hierarchy system implemented:
  - Added parentGoalId column to vision_goals table with proper foreign key relationship
  - Created dropdown for selecting parent goals when creating objectives/metrics
  - Only shows goal records (not objectives/metrics) as valid parent options
  - Conditional rendering - parent goal field only appears for objectives and metrics
  - Proper form validation and database integration for goal hierarchy
- July 12, 2025. Enforced proper ASCEND hierarchy: Master Vision → Goals → Objectives → Success Metrics:
  - Updated form validation to require parent selection for objectives and success metrics
  - Objectives can only be linked to Goals (not other objectives or metrics)
  - Success Metrics can only be linked to Objectives (not directly to goals)
  - Changed terminology from "Metrics" to "Success Metrics" throughout UI
  - Separate dropdown sections with appropriate labels for each hierarchy level
  - Enhanced form validation with custom Zod refinement for hierarchy enforcement
- July 12, 2025. Added document editing and live file viewing capabilities:
  - Implemented edit functionality for document metadata (title and description)
  - Created EditDocumentDialog component with form validation
  - Added live file preview system supporting multiple file types:
    * Images (JPG, PNG, GIF) - inline image display
    * PDFs - embedded iframe viewer with external link option
    * Videos (MP4, MOV) - HTML5 video player with controls
    * Audio (MP3, M4A) - HTML5 audio player
    * Text files - content preview with syntax highlighting
    * Other files - download/external link options
  - Toggle button to show/hide file previews
  - Enhanced training material upload with category-specific messaging
- July 13, 2025. Landing page and header UI improvements:
  - Removed "Get Started" button from landing page header for cleaner design
  - Changed Features section title to "ASCEND Transformation Tool" 
  - Made logo bigger in landing page header (h-12 → h-16) and centered it
  - Increased header height from h-16 to h-20 to accommodate larger logo
  - Made logo bigger in app header with responsive sizing (h-10 sm:h-12 lg:h-16)
  - Removed default "New Vision" button from CreateVisionDialog component
  - Added navigation buttons (home, back, forward) to header
  - Made AI chat visible on mobile screens (removed responsive hiding)
- July 13, 2025. Enhanced hierarchy diagram to show complete parent-child relationships:
  - Added connection counters showing linked items (Goals show objective count, Objectives show metric count)
  - Created "Unlinked Items" section to display orphaned objectives/metrics not properly connected
  - Fixed display to show complete hierarchy: Master Vision → Goals → Objectives → Success Metrics
  - Identified data integrity issue where objective needs to be linked to a goal for proper hierarchy
- July 13, 2025. Implemented comprehensive PDF report generation:
  - Added "Export Report" functionality to sidebar Quick Actions
  - Generates professional multi-page PDF with executive summary, active projects, and complete ASCEND framework overview
  - Includes all 6 framework steps with detailed descriptions and current project status
  - Features automatic pagination, professional formatting, and date-stamped filenames
  - Uses jsPDF library for client-side PDF generation with real project data integration
- July 13, 2025. Created comprehensive settings page with privacy controls and stakeholder management:
  - Added project privacy toggle (private/public visibility settings)
  - Implemented stakeholder invitation system via email addresses
  - Created access management interface to view and remove stakeholder access
  - Added project_sharing database table and API routes for sharing functionality
  - Enhanced database schema with isPublic column for projects
  - Added "Manage Settings" button in sidebar navigation
  - Built complete CRUD operations for project sharing and privacy management
- July 13, 2025. Implemented automated roadmap generation with "Build Roadmap" feature:
  - Added "Build Roadmap" button to create pre-populated GANTT chart from project goals and objectives
  - Automatically organizes initiatives by priority (high, medium, low) with staggered timelines
  - Generates realistic project timelines based on priority level (3-12 months)
  - Includes estimated costs, responsible teams, and categorization
  - Creates strategic initiatives from goals and implementation tasks from objectives
  - Provides user feedback with success notifications and error handling for missing data
- July 13, 2025. Enhanced roadmap builder with visual GANTT chart display:
  - Added toggle between List View and GANTT View for roadmap visualization
  - Implemented interactive GANTT chart with timeline bars, priority color coding, and cost information
  - Visual timeline shows project duration, priority levels (red=high, yellow=medium, green=low), and estimated costs
  - GANTT chart includes date range headers, progress bars, and comprehensive legend
  - Responsive design with horizontal scrolling for complex roadmaps
- July 13, 2025. Enhanced AI Assist with RAG functionality and improved formatting:
  - Changed button label from "AI" to "AI Assist" for clarity
  - Implemented RAG (Retrieval-Augmented Generation) to gather context from user's ASCEND database
  - AI now provides responses based on user's actual projects, assessments, tasks, issues, and roadmaps
  - Enhanced response formatting with markdown support for better readability
  - Structured responses include Key Points, ASCEND Framework Relevance, Actionable Recommendations, and Next Steps
  - Context-aware responses that reference specific user data and project status
  - Made AI Assist window draggable, collapsible, and maximizable with advanced window controls
  - Added minimize, maximize, and close buttons with proper window state management
  - Implemented drag functionality with viewport boundary constraints
  - Window automatically centers on first open and maintains position during drag operations
  - Added full resize functionality with 8 resize handles (corners and edges)
  - Enhanced scrolling with custom scrollbar styling for better UX
  - Window maintains size constraints (min 300x200px) and stays within viewport bounds
  - Smooth resize operations with proper cursor feedback and visual handles
- July 13, 2025. Made all tabs responsive for mobile devices:
  - Fixed tab overlap issues on small screens across all ASCEND phases
  - Implemented responsive grid layouts (2 cols mobile → 3-4 cols tablet → 5 cols desktop)
  - Added shortened tab labels for mobile screens with full labels on larger screens
  - Enhanced tab styling with proper padding and text sizing for different screen sizes
  - Applied consistent responsive behavior across Execute, Navigate, Deliver, and Cascade phases
- July 13, 2025. Enhanced landing page features and brand messaging:
  - Added "Cascading & Communication" feature section with Share2 icon and purple styling
  - Feature highlights multi-stakeholder engagement tools, document sharing, and collaborative workflows
  - Updated hero tagline from "Transform and Evolve using:" to "Don't just evolve. Disrupt. ASCEND."
  - Strengthened brand messaging to emphasize disruption over gradual evolution
  - Improved visual representation of comprehensive stakeholder management capabilities
- July 14, 2025. Implemented comprehensive process mapping with AI analysis and future state visualization:
  - Created AI-Process Analyzer tab with efficiency scoring, bottleneck detection, and automated improvement recommendations
  - Built interactive visual SVG diagram system for future state process mapping with connected workflows
  - Added hover tooltips with Info icons explaining why each process improvement is needed (automation, optimization, integration)
  - Implemented editable diagram features with save and export functionality
  - Created project navigation system allowing users to click arrow buttons on home page to open and edit projects
  - Added ProjectSelector component and useSelectedProject hook for cross-page project context management
  - Enhanced Execute page with project-aware interface showing current project name and allowing project switching
  - Fixed "Generate Future Process" button functionality - now properly generates optimized process diagrams based on AI recommendations
- July 14, 2025. Created comprehensive Projects section with proper hierarchy integration:
  - Added Projects section after Success Metrics with consistent styling and layout
  - Implemented parent-child relationship where Projects link to Objectives (not directly to Goals)
  - Enhanced form validation to enforce Projects must have parent Objectives
  - Added "Project" type to all relevant form fields, labels, and dialog titles
  - Fixed cascade delete functionality to properly handle parent-child relationships
  - Updated cache invalidation to ensure hierarchy diagram refreshes after deletions
  - Established complete hierarchy: Master Vision → Goals → Objectives → Success Metrics/Projects
- July 14, 2025. Reorganized strategic planning UI layout:
  - Moved entire Master Vision section from Overview tab to Goals & Objectives tab
  - Relocated all Goals, Objectives, Success Metrics, and Projects sections to Goals & Objectives tab
  - Simplified Overview tab to show strategic planning navigation cards
  - Consolidated all strategic planning functionality under single Goals & Objectives tab
  - Enhanced UI organization for better user workflow and content grouping
  - Fixed duplicate content issue and removed extra hierarchy visualization card
  - Changed "Vision & Goals" card label to "Vision Plotter" in Overview tab
- July 21, 2025. Implemented comprehensive editable ROI Dashboard with business metrics configuration:
  - Created editable business metrics form for TCO and ROI calculations with financial inputs
  - Added "Configure Metrics" dialog with investment costs, expected benefits, and performance indicators
  - Implemented real-time TCO and ROI preview calculations based on user inputs
  - Generated AI-powered ROI analysis using business metrics for three key areas: strategic transformation, operational efficiency, and customer experience
  - Enhanced ROI Dashboard with comprehensive financial analytics including investment costs, current/projected benefits, NPS improvements, and delivery time metrics
  - Added live preview calculations showing 3-year TCO and projected ROI percentages
  - Integrated customer satisfaction metrics (NPS baseline/target scores) and process efficiency improvements
  - Created detailed metric cards with risk factors, confidence levels, and AI-generated insights for each transformation initiative
- July 21, 2025. Created comprehensive Value Calculator for business impact analysis:
  - Built dedicated Value Calculator component with project selection and comprehensive business metrics configuration
  - Implemented editable business metrics form covering investment costs, expected benefits, customer impact, and implementation details
  - Added real-time value calculations showing 3-year ROI, net value, payback period, and target NPS scores
  - Created visual impact analysis dashboard with customer, operational, and strategic impact scores
  - Enhanced financial breakdown with detailed investment costs and expected returns analysis
  - Integrated purple-themed UI design consistent with ASCEND platform branding
  - Replaced existing Value Dashboard with new Value Calculator in Deliver tab
- July 21, 2025. Implemented comprehensive chart visualization system for Value Calculator:
  - Added "View Charts" functionality with toggle button to show/hide comprehensive graph visualizations
  - Created interactive Recharts-based visualizations including pie charts for investment vs returns breakdown
  - Implemented cost structure analysis with bar charts showing detailed investment components
  - Built ROI projection timeline with area charts showing cumulative net value over 3-year period
  - Added performance improvements comparison charts for efficiency, process time, productivity, and market share metrics
  - Created customer satisfaction trajectory visualization with NPS improvement timeline
  - Enhanced business impact analysis with dynamic data-driven chart generation
  - All charts include responsive design, tooltips, legends, and professional formatting
- July 21, 2025. Built comprehensive Momentum Tracker dashboard for transformation monitoring:
  - Created dedicated dashboard tracking progress across 5 key transformation areas
  - Initiative Progress metrics: on-time delivery %, milestone completion, and delivery velocity
  - Adoption & Engagement tracking: user adoption rates, training completion, and change readiness scores
  - Impact & Outcomes monitoring: cost savings achieved, process cycle time reduction, and customer experience scores
  - Innovation metrics: experiments launched, success rates, and idea-to-implementation speed
  - Culture & Alignment assessment: digital maturity index, leadership alignment, and employee participation
  - Implemented color-coded status indicators (Red-Yellow-Green) with current vs target value comparisons
  - Added comprehensive visualizations including pie charts for status distribution and radar charts for category performance
  - Created detailed metric cards with progress bars, trend indicators, and real-time status updates
  - Built comprehensive summary table with sortable columns and filtering capabilities
  - Integrated project selection and reporting functionality with responsive design
- July 21, 2025. Created comprehensive Executive Summary combining Momentum Tracker and ROI Dashboard insights:
  - Added "Executive Summary" action button to sidebar Quick Actions for easy access
  - Built collapsible executive summary component showcasing Master Vision business impact analysis
  - Combined data from both Momentum Tracker and ROI Dashboard to highlight comprehensive business impact
  - Created key achievements section with visual indicators for major milestones and successes
  - Added critical issues identification with actionable alerts for areas requiring attention
  - Implemented business impact overview with four key areas: Financial Performance, Operational Excellence, Customer Impact, and Momentum & Innovation
  - Enhanced financial metrics display with 3-year ROI projections, cost savings tracking, and investment recovery analysis
  - Built comprehensive dashboard cards showing real-time progress indicators and performance metrics
  - Added strategic next steps section with prioritized action items for continued transformation success
  - Integrated project selection functionality with responsive dialog interface and professional purple-themed design
- July 21, 2025. Enhanced Executive Summary with comprehensive PDF export functionality and improved navigation:
  - Implemented full PDF export for Executive Summary with professional formatting including purple-themed headers
  - PDF includes all key sections: achievements, critical issues, business impact overview, financial performance, operational excellence, customer impact, momentum & innovation, and strategic next steps
  - Fixed navigation buttons to properly navigate to ROI Dashboard and Momentum Tracker with project context preservation
  - Enhanced Deliver page with URL parameter detection to automatically open correct tab (roi/momentum/value/overview)
  - ROI Dashboard now automatically picks up selected project from Executive Summary navigation via localStorage
  - Fixed accessibility warnings by adding proper DialogDescription components
  - Enhanced user experience with seamless navigation between Executive Summary and detailed dashboards
- January 24, 2026. Implemented comprehensive workspace collaboration and access control:
  - Added KPI table with objectiveId linking to visionGoals (type='objective') for parent-child hierarchy
  - Created WorkspaceCollaborators table with invite/accept workflow and role-based access (owner, admin, contributor, viewer)
  - Implemented hasProjectAccess helper function for consistent access control across all routes
  - All project-scoped routes now verify access (owner, collaborator with accepted status, or public project)
  - KPI routes include complete parent-child validation (objective type check, masterVisionId requirement, project linkage verification)
  - KPI update prevents changing projectId or objectiveId for security
  - Project listing and chat context include both owned and collaborated projects
  - Authorization checks added to all CRUD routes: master visions, vision goals, assessments, roadmap items, business cases, solution options, OKRs, tasks, issues, process maps, value metrics, and documents
  - Added Collaborators button to header for inviting and managing workspace collaborators
  - Collaborators dialog supports: invite by email with role selection, view/remove collaborators, accept/decline invitations
  - Note: Email notifications not configured - invited users see pending invitations when they log in with their invited email address