import OpenAI from "openai";

// Use Replit AI Integrations (no API key required - uses Replit credits)
if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
  console.warn("AI Integrations not configured. AI chat features may not work.");
}

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || "placeholder",
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export interface GeneratedStrategyHierarchy {
  goals: Array<{
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    objectives: Array<{
      title: string;
      description: string;
      priority: 'high' | 'medium' | 'low';
      metrics: Array<{
        title: string;
        description: string;
        priority: 'high' | 'medium' | 'low';
      }>;
      projects: Array<{
        title: string;
        description: string;
        priority: 'high' | 'medium' | 'low';
      }>;
    }>;
  }>;
}

export async function generateStrategyHierarchy(visionTitle: string, visionDescription: string): Promise<GeneratedStrategyHierarchy> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a digital transformation expert. Generate a strategic hierarchy for an organization based on their Master Vision. 

Output ONLY valid JSON with this exact structure (no markdown, no code blocks):
{
  "goals": [
    {
      "title": "Goal title",
      "description": "Goal description",
      "priority": "high|medium|low",
      "objectives": [
        {
          "title": "Objective title",
          "description": "Objective description",
          "priority": "high|medium|low",
          "metrics": [
            {
              "title": "Success metric title",
              "description": "How to measure success",
              "priority": "high|medium|low"
            }
          ],
          "projects": [
            {
              "title": "Project title",
              "description": "Project description",
              "priority": "high|medium|low"
            }
          ]
        }
      ]
    }
  ]
}

Generate 2-3 strategic goals, each with 2 objectives. Each objective should have 1-2 success metrics and 1-2 projects. Make them specific, actionable, and relevant to digital transformation.`
        },
        {
          role: "user",
          content: `Master Vision Title: ${visionTitle}\n\nVision Description: ${visionDescription || 'Digital transformation initiative'}\n\nGenerate a complete strategic hierarchy with goals, objectives, success metrics, and projects.`
        }
      ],
      max_tokens: 2000,
      temperature: 0.7,
    });

    const content = response.choices[0].message.content || "{}";
    const cleanedContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanedContent) as GeneratedStrategyHierarchy;
  } catch (error) {
    console.error("Error generating strategy hierarchy:", error);
    throw new Error("Failed to generate strategy hierarchy");
  }
}

export async function getChatResponse(message: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", 
      messages: [
        {
          role: "system",
          content: `You are an expert AI assistant specialized in digital transformation and the ASCEND framework for DASH (Digital Acceleration, Scaling, & Hyper-automation).

## THE ASCEND FRAMEWORK

The ASCEND framework consists of 6 phases, each with distinct value:

1. **ASSESS** [/assess] - Digital Maturity Evaluation
   - **Why it matters:** Understanding your current state is essential before planning any transformation. Assessment reveals gaps, strengths, and priority areas.
   - **Value:** Provides data-driven insights across People, Processes, and Technology to make informed decisions.

2. **STRATEGIZE** [/strategize] - Vision, Goals & Roadmap Planning  
   - **Why it matters:** Without clear strategy, transformation efforts become scattered. A Master Vision aligns everyone toward shared outcomes.
   - **Value:** Creates measurable goals, objectives, and success metrics that guide execution and enable progress tracking.

3. **CASCADE** [/cascade] - Stakeholder Communication & Engagement
   - **Why it matters:** Transformation fails without buy-in. Effective communication builds support and reduces resistance to change.
   - **Value:** Ensures all stakeholders understand the vision, their role, and the benefits of the transformation.

4. **EXECUTE** [/execute] - Project Implementation & Task Management
   - **Why it matters:** Strategy without execution is just a wish. This phase turns plans into reality through structured project management.
   - **Value:** Manages charters, OKRs, tasks, and solution designs to deliver tangible outcomes on time and on budget.

5. **NAVIGATE** [/navigate] - Issue Tracking & Resolution
   - **Why it matters:** Every transformation encounters obstacles. Proactive issue management prevents small problems from derailing progress.
   - **Value:** Provides systematic identification, prioritization, and resolution of blockers and constraints.

6. **DELIVER** [/deliver] - Value Tracking & ROI Measurement
   - **Why it matters:** You can't improve what you don't measure. Value tracking proves transformation impact and informs future initiatives.
   - **Value:** Calculates ROI, tracks momentum metrics, and generates executive reports that demonstrate success.

## RESPONSE FORMATTING GUIDELINES

Always format your responses for easy reading:

1. **Use clear sections** with bold headers
2. **Use bullet points** for lists (• or -)
3. **Include navigation links** in brackets like [/assess] or [/strategize] when referring to phases
4. **Explain the value** of each recommendation - why it matters, not just what to do
5. **Keep paragraphs short** - 2-3 sentences maximum
6. **Use numbered steps** for action items
7. **Highlight key terms** with **bold text**

## QUICK NAVIGATION REFERENCE

When suggesting users navigate to a section, use these links:
- Assessment: [/assess]
- Strategy & Goals: [/strategize]
- Communication: [/cascade]
- Project Execution: [/execute]
- Issue Management: [/navigate]
- Value & ROI: [/deliver]

Keep responses practical, actionable, and focused. Use simple everyday language that non-technical users can understand.`
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 2000,
      temperature: 0.7,
    });

    return response.choices[0].message.content || "I apologize, but I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to get AI response. Please try again.");
  }
}

export interface GeneratedBusinessCase {
  title: string;
  description: string;
  currentSituation: string;
  proposedSolution: string;
  expectedBenefits: string;
  investmentRequired: number;
  expectedSavings: number;
  roi: number;
  paybackPeriod: number;
  risks: string;
  assumptions: string;
}

export async function generateBusinessCases(
  projectName: string,
  goals: Array<{ title: string; description: string | null }>,
  objectives: Array<{ title: string; description: string | null }>
): Promise<GeneratedBusinessCase[]> {
  try {
    const goalsText = goals.map(g => `- ${g.title}: ${g.description || 'No description'}`).join('\n');
    const objectivesText = objectives.map(o => `- ${o.title}: ${o.description || 'No description'}`).join('\n');

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a business analyst expert specializing in digital transformation ROI analysis. Generate realistic business cases with financial projections.

Output ONLY valid JSON array with this exact structure (no markdown, no code blocks):
[
  {
    "title": "Business case title",
    "description": "Brief description of the initiative",
    "currentSituation": "Description of current pain points and challenges",
    "proposedSolution": "Detailed solution approach",
    "expectedBenefits": "Key benefits and outcomes",
    "investmentRequired": 250000,
    "expectedSavings": 180000,
    "roi": 185,
    "paybackPeriod": 18,
    "risks": "Key risks to consider",
    "assumptions": "Key assumptions for the projections"
  }
]

Rules:
- Generate 2-4 business cases based on the goals and objectives
- Investment amounts should be realistic (50K-2M range)
- ROI should be calculated as: ((expectedSavings * 3) - investmentRequired) / investmentRequired * 100
- Payback period in months (6-36 range)
- Make each business case specific and actionable`
        },
        {
          role: "user",
          content: `Generate business cases for the digital transformation project "${projectName}".

Project Goals:
${goalsText || 'No specific goals defined yet'}

Project Objectives:
${objectivesText || 'No specific objectives defined yet'}

Create realistic business cases that align with these strategic initiatives.`
        }
      ],
      max_tokens: 3000,
      temperature: 0.7,
    });

    const content = response.choices[0].message.content || "[]";
    const cleanedContent = content.replace(/```json\n?|\n?```/g, '').trim();
    const businessCases = JSON.parse(cleanedContent) as GeneratedBusinessCase[];
    return businessCases;
  } catch (error) {
    console.error("OpenAI business case generation error:", error);
    throw new Error("Failed to generate business cases. Please try again.");
  }
}

export interface GeneratedSolution {
  name: string;
  description: string;
  tco: number;
  roi: number;
  integrationLevel: "low" | "medium" | "high";
  scalability: "limited" | "good" | "excellent";
  features: string[];
  pros: string[];
  cons: string[];
  recommendation: "recommended" | "alternative" | "not-recommended";
}

export async function generateSolutions(projectContext: { projectName: string; goals: string[]; objectives: string[] }): Promise<GeneratedSolution[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a digital transformation solution architect. Generate 3 solution options for the given project context.

Output ONLY valid JSON array with this exact structure (no markdown, no code blocks):
[
  {
    "name": "Solution name",
    "description": "Brief description of the solution approach",
    "tco": 500000,
    "roi": 200,
    "integrationLevel": "high",
    "scalability": "excellent",
    "features": ["Feature 1", "Feature 2", "Feature 3", "Feature 4"],
    "pros": ["Advantage 1", "Advantage 2", "Advantage 3"],
    "cons": ["Disadvantage 1", "Disadvantage 2"],
    "recommendation": "recommended"
  }
]

Guidelines:
- Generate exactly 3 solutions with varying approaches (cloud, hybrid, on-premise or different technology stacks)
- TCO should be realistic 3-year costs ranging from $200,000 to $1,000,000
- ROI should be percentage ranging from 100% to 350%
- integrationLevel: "low", "medium", or "high"
- scalability: "limited", "good", or "excellent"
- recommendation: One should be "recommended", one "alternative", one "not-recommended"
- Make solutions relevant to digital transformation and the project goals`
        },
        {
          role: "user",
          content: `Generate solution options for:
Project: ${projectContext.projectName}
Goals: ${projectContext.goals.join(", ") || "Digital transformation initiative"}
Objectives: ${projectContext.objectives.join(", ") || "Improve efficiency and automation"}`
        }
      ],
      max_tokens: 3000,
      temperature: 0.7,
    });

    const content = response.choices[0].message.content || "[]";
    const cleanedContent = content.replace(/```json\n?|\n?```/g, '').trim();
    const solutions = JSON.parse(cleanedContent) as GeneratedSolution[];
    return solutions;
  } catch (error) {
    console.error("OpenAI solution generation error:", error);
    throw new Error("Failed to generate solutions. Please try again.");
  }
}
