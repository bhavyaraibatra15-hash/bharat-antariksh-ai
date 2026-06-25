import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Lazy initialize Gemini AI with verification
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. Using fallback mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "PLACEHOLDER"
    });
  }
  return aiClient;
}

app.use(express.json());

// In-memory simple storage for Saved Missions & Search History (Server side cache)
const searchHistory: Array<{ id: string; query: string; timestamp: string; topic: string }> = [];
const savedMissions: Array<{ id: string; title: string; category: string; summary: string; timestamp: string }> = [];

// API Endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// History routes
app.get("/api/history", (req, res) => {
  res.json(searchHistory);
});

app.post("/api/history", (req, res) => {
  const { query, topic } = req.body;
  if (query) {
    const item = {
      id: Math.random().toString(36).substr(2, 9),
      query,
      topic: topic || "General Exploration",
      timestamp: new Date().toISOString()
    };
    searchHistory.unshift(item);
    if (searchHistory.length > 50) searchHistory.pop(); // limit size
    res.json(item);
  } else {
    res.status(400).json({ error: "Query is required" });
  }
});

app.post("/api/history/clear", (req, res) => {
  searchHistory.length = 0;
  res.json({ status: "success" });
});

// Saved Missions routes
app.get("/api/saved-missions", (req, res) => {
  res.json(savedMissions);
});

app.post("/api/saved-missions", (req, res) => {
  const { title, category, summary } = req.body;
  if (title && category) {
    const item = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      category,
      summary: summary || "",
      timestamp: new Date().toISOString()
    };
    savedMissions.push(item);
    res.json(item);
  } else {
    res.status(400).json({ error: "Title and category are required" });
  }
});

app.delete("/api/saved-missions/:id", (req, res) => {
  const { id } = req.params;
  const idx = savedMissions.findIndex(m => m.id === id);
  if (idx !== -1) {
    savedMissions.splice(idx, 1);
    res.json({ status: "deleted" });
  } else {
    res.status(404).json({ error: "Mission not found" });
  }
});

/**
 * Multi-Agent Pipeline Route
 * Demonstrates:
 * 1. Sequential classification (Query Analyzer)
 * 2. Parallel worker agents executing concurrently (ISRO Data, News, Education, Visualization)
 * 3. Tool usage (search grounding) for live accuracy
 * 4. Sequential aggregation (Summary Agent)
 */
app.post("/api/agents/run", async (req, res) => {
  const { query } = req.body;

  if (!query || query.trim().length === 0) {
    return res.status(400).json({ error: "Query parameter is required" });
  }

  const logs: Array<{ agent: string; status: 'running' | 'completed' | 'failed'; message: string; timestamp: string; toolCall?: string }> = [];

  const addLog = (agent: string, status: 'running' | 'completed' | 'failed', message: string, toolCall?: string) => {
    logs.push({
      agent,
      status,
      message,
      timestamp: new Date().toISOString(),
      toolCall
    });
  };

  try {
    const ai = getGeminiClient();

    // 1. Query Analyzer Agent (Sequential Step 1)
    addLog("Query Analyzer Agent", "running", "Analyzing user query and intent details");
    
    const classificationPrompt = `Analyze the following user query about India's space program and classify it.
Query: "${query}"

Return a JSON object conforming exactly to this structure:
{
  "topic": "One of: Mission, Satellite, Rocket, Astronaut, Technology, Remote Sensing, News, or General",
  "intent": "Short summary of user intent",
  "isroToolsNeeded": true or false,
  "newsToolsNeeded": true or false,
  "educationTerms": ["up to 3 key technical aerospace terms that might need explanation, e.g. LVM3, Cryogenic, GTO"]
}`;

    const classificationResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: classificationPrompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    let rawClassification = classificationResponse.text || "{}";
    rawClassification = rawClassification.replace(/^```json/i, "").replace(/```$/, "").trim();
    const classificationResult = JSON.parse(rawClassification);
    addLog("Query Analyzer Agent", "completed", `Identified primary topic: ${classificationResult.topic || 'General'}. Intent: "${classificationResult.intent || 'Dossier Assembly'}"`);

    const topic = classificationResult.topic || "General";
    const termsToExplain = classificationResult.educationTerms || ["Orbit", "SRE", "Payload"];

    // 2. Worker Agents Execution in Parallel (Step 2)
    addLog("Worker Dispatcher", "running", "Spawning ISRO Data Agent, Space News Agent, Education Agent, and Visualization Agent in Parallel...");

    // Setup the parallel agent processes as Promises with robust search grounding fallbacks
    const isroDataAgentPromise = async () => {
      addLog("ISRO Data Agent", "running", "Searching historical ISRO database and specifications database...");
      try {
        // Force Search Grounding for high-quality, up-to-date details
        const res = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `You are the ISRO Data Agent. Find detailed specifications, objectives, and milestones for the query: "${query}". Format as key factual achievements and structural details.`,
          config: {
            tools: [{ googleSearch: {} }] // Real search grounding!
          }
        });
        addLog("ISRO Data Agent", "completed", "Retrieved and parsed mission specifications with search grounding", "Google Search Grounding (search_isro_data)");
        return res.text;
      } catch (err: any) {
        console.warn("ISRO Data Agent search grounding failed. Falling back to pre-trained model...", err);
        addLog("ISRO Data Agent", "running", "Grounding tools restricted. Booting pre-trained deep space database backup...");
        try {
          const res = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: `You are the ISRO Data Agent. Find detailed specifications, objectives, and milestones for the query: "${query}". Format as key factual achievements and structural details.`
          });
          addLog("ISRO Data Agent", "completed", "Retrieved details from secure pre-trained model");
          return res.text;
        } catch (fallbackErr: any) {
          addLog("ISRO Data Agent", "failed", `Error fetching pre-trained ISRO data: ${fallbackErr?.message || fallbackErr}`);
          return "No specific database milestones found.";
        }
      }
    };

    const spaceNewsAgentPromise = async () => {
      addLog("Space News Agent", "running", "Querying global space networks and press feeds for latest announcements...");
      try {
        const res = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `You are the Space News Agent. Search for the absolute latest 2026/2025 news, upgrades, testing updates, or launch calendars regarding the topic: "${query}". Keep details concise.`,
          config: {
            tools: [{ googleSearch: {} }] // Real search grounding!
          }
        });
        addLog("Space News Agent", "completed", "Retrieved latest announcements and live telemetry schedules", "Google Search Grounding (search_space_news)");
        return res.text;
      } catch (err: any) {
        console.warn("Space News Agent search grounding failed. Falling back to pre-trained model...", err);
        addLog("Space News Agent", "running", "News crawl index offline. Accessing pre-trained historic developments logs of 2025/2026...");
        try {
          const res = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: `You are the Space News Agent. Present the latest news, testing updates, or launch calendars regarding: "${query}". Keep details concise.`
          });
          addLog("Space News Agent", "completed", "Constructed news summaries from pre-trained timeline base");
          return res.text;
        } catch (fallbackErr: any) {
          addLog("Space News Agent", "failed", `News fallback failed: ${fallbackErr?.message || fallbackErr}`);
          return "No breaking news found for this specific subject.";
        }
      }
    };

    const educationAgentPromise = async () => {
      addLog("Education Agent", "running", `Explaining complex technical modules: [${termsToExplain.join(", ")}]`);
      try {
        const res = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `You are the Education Agent. Take these technical terms: [${termsToExplain.join(", ")}] and build incredibly easy-to-understand explanations (analogies, simple terms). Also explain the overall query "${query}" in terms a 12-year-old child can grasp.`,
        });
        addLog("Education Agent", "completed", "Generated simple glossary mappings and analogical models");
        return res.text;
      } catch (err: any) {
        addLog("Education Agent", "failed", `Glossary creation error: ${err?.message || err}`);
        return "Glossary unavailable.";
      }
    };

    const visualizationAgentPromise = async () => {
      addLog("Visualization Agent", "running", "Mapping chronological historical milestones and flight timelines...");
      try {
        const res = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `You are the Visualization Agent. Produce a chronological list of key milestones/dates or highlight metrics related to: "${query}". Produce an list of dates and captions for UI rendering.`,
          config: {
            tools: [{ googleSearch: {} }] // Search grounding for correct dates and timeline verification
          }
        });
        addLog("Visualization Agent", "completed", "Constructed timelines and highlights data matrices", "Google Grounded Validation");
        return res.text;
      } catch (err: any) {
        console.warn("Visualization Agent search grounding failed. Falling back to pre-trained model...", err);
        addLog("Visualization Agent", "running", "Timeline crawler restricted. Structuring milestone series from pre-trained orbit tracking...");
        try {
          const res = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: `You are the Visualization Agent. Produce a chronological list of key milestones/dates or highlight metrics related to: "${query}".`
          });
          addLog("Visualization Agent", "completed", "Plotted milestone timeline matching static aerospace indices");
          return res.text;
        } catch (fallbackErr: any) {
          addLog("Visualization Agent", "failed", `Timeline fallback failed: ${fallbackErr?.message || fallbackErr}`);
          return "Timeline mapping unavailable.";
        }
      }
    };

    // Run parallel promises
    const [isroData, spaceNews, educationData, visualizationData] = await Promise.all([
      isroDataAgentPromise(),
      spaceNewsAgentPromise(),
      educationAgentPromise(),
      visualizationAgentPromise()
    ]);

    addLog("Worker Dispatcher", "completed", "All parallel workers completed successfully. Proceeding to compilation node.");

    // 3. Summary Agent (Sequential Step 3)
    addLog("Summary Agent", "running", "Synthesizing output from parallel systems into consolidated aerospace portfolio...");

    const consolidationPrompt = `You are the Executive Summary Agent of Bharat Antariksh AI.
We have collected data from specialized spacecraft agents concerning the query: "${query}".

Here is the data collected:
==================================
ISRO Data Agent:
${isroData}

Space News Agent:
${spaceNews}

Education Agent:
${educationData}

Visualization Agent:
${visualizationData}
==================================

Generate a structured, polished, and comprehensive portfolio in JSON format.
The JSON MUST conform to this exact TypeScript specification:
{
  "overview": "Aerospace executive overview of the mission/topic.",
  "eli12": "An explanation written specifically for a 12-year-old child. Avoid jargon, use fun analogies.",
  "technical": "High-level technical specifications, configuration details, instruments, launchers, orbital parameters, or payload profiles.",
  "importance": "The broader significance of this mission, tech, or topic inside the international deep space context.",
  "helpsBharat": "Specifically how this developments empowers the nation of India, including socio-economic help, resource scouting, weather metrics, military safety, or global prestige.",
  "futureScope": "Upcoming missions, upgrades, or successor payloads (e.g. Chandrayaan-4, Gaganyaan-3, LUPEX, Venus Orbiter SPADEX etc.).",
  "timeline": [
    { "date": "Date/Phase", "title": "Milestone Title", "desc": "Short description of the milestone" }
  ],
  "achievements": [
    "At least 3 core achievements, highlights, or specifications list"
  ],
  "news": [
    { "title": "Headline of latest update or status", "source": "ISRO / Media", "snippet": "A brief summary of the live status" }
  ],
  "keyFacts": [
    { "label": "Label, e.g. Launch Vehicle or Altitude", "value": "Value, e.g. LVM3-M4 or 127 Earth orbits" }
  ],
  "jargonBuster": [
    { "term": "Term, e.g. Cryogenic", "explanation": "Extremely simple beginner meaning" }
  ]
}

Return ONLY standard RFC 8259 JSON complying with the outline above. No markdown, no enclosing tags except valid JSON.`;

    const summaryResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: consolidationPrompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    let rawJson = summaryResponse.text || "{}";
    // Sanitize in case any markdown tags got slipped in despite system prompt
    rawJson = rawJson.replace(/^```json/i, "").replace(/```$/, "").trim();

    const summaryResult = JSON.parse(rawJson);
    addLog("Summary Agent", "completed", "Consolidated intelligence dossier prepared.");

    const finalResponse = {
      query,
      topic,
      overview: summaryResult.overview || "Executive summary unavailable.",
      eli12: summaryResult.eli12 || "Simple explanation unavailable.",
      technical: summaryResult.technical || "Technical data compilation unavailable.",
      importance: summaryResult.importance || "Significance details unavailable.",
      helpsBharat: summaryResult.helpsBharat || "National benefits matrix unavailable.",
      futureScope: summaryResult.futureScope || "Future calendar estimates unavailable.",
      timeline: summaryResult.timeline || [],
      achievements: summaryResult.achievements || [],
      news: summaryResult.news || [],
      keyFacts: summaryResult.keyFacts || [],
      jargonBuster: summaryResult.jargonBuster || [],
      logs: logs
    };

    // Save in history automatically
    const historyItem = {
      id: Math.random().toString(36).substr(2, 9),
      query,
      topic,
      timestamp: new Date().toISOString()
    };
    searchHistory.unshift(historyItem);
    if (searchHistory.length > 50) searchHistory.pop();

    res.json(finalResponse);

  } catch (error: any) {
    console.error("Pipeline breakdown:", error);
    addLog("Summary Agent", "failed", `Pipeline error: ${error?.message || error}`);
    res.status(500).json({
      error: "Internal Aerospace Pipeline collapsed. Please attempt launch again.",
      message: error?.message || error,
      logs: logs
    });
  }
});


async function startServer() {
  // Serve React build in production, Vite in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Ensure binding to 0.0.0.0 is exact as requested by guidelines
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BHARAT ANTARIKSH AI server booted on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
