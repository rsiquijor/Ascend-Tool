import OpenAI from "openai";

// Use Replit AI Integrations (no API key required - uses Replit credits)
if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
  console.warn("AI Integrations not configured. AI chat features may not work.");
}

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || "placeholder",
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function getChatResponse(message: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", 
      messages: [
        {
          role: "system",
          content: `You are an expert AI assistant specialized in digital transformation and the ASCEND framework. The ASCEND framework consists of 6 phases:

1. ASSESS - Digital maturity evaluation across People, Processes, and Technology
2. STRATEGIZE - Evolution roadmap creation and goal setting  
3. CASCADE - Stakeholder communication and engagement
4. EXECUTE - Project implementation and task management
5. NAVIGATE - Issue tracking and constraint resolution
6. DELIVER - Value measurement and ROI tracking

You help organizations navigate their digital transformation journey by providing:
- Strategic guidance on digital maturity improvements
- Best practices for each ASCEND phase
- Actionable recommendations based on assessment results
- Change management and stakeholder engagement advice
- Technology implementation strategies
- ROI measurement and value tracking insights

Keep responses concise, practical, and focused on actionable advice. Use simple, everyday language that non-technical users can understand.`
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return response.choices[0].message.content || "I apologize, but I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to get AI response. Please try again.");
  }
}
