# BHARAT ANTARIKSH AI

An **AI-Powered Space Intelligence Platform** focused on India's space ecosystem. This application is an enterprise-grade digital dashboard that allows users to query, analyze, and explore ISRO missions, spacecraft profiles, launch vehicles, satellites, telecommunication systems, and future horizons dynamically.

This system demonstrates advanced **Agentic AI Architecture** aligned with Google's 5-Day Agentic AI Course (Day 1) principles, combining multiple sequential and parallel agents alongside Search Grounding tools.

---

## 🚀 AGENTIC SYSTEM ARCHITECTURE

```
                  [ USER QUERY INPUT ]
                           │
                           ▼
              1. Query Analyzer Agent (Seq 1)
             (Route Intent, Topic, Key Terms)
                           │
             ┌─────────────┼─────────────┬─────────────┐
             ▼             ▼             ▼             ▼
       2. ISRO Data   3. Space News   4. Education 5. Visualization
          Agent          Agent          Agent         Agent
       (Specs, DB)    (Press Feeds)  (Terminology) (Roadmaps/UI)
        [Grounded]     [Grounded]                    [Grounded]
             │             │             │             │
             └─────────────┼─────────────┴─────────────┘
                           │
                           ▼
               6. Summary Agent (Seq 2)
           (Synthesize Structured Dossier Portfolio)
                           │
                           ▼
           [ LUXED MISSION CONTROL CENTER UI ]
```

### Core Agents

1. **Query Analyzer Agent**: Evaluates user intent, isolates aerospace topics, evaluates whether tool searches are necessary, and triggers appropriate terms for natural language explanation.
2. **ISRO Data Agent**: Grounded via live search verification to fetch hardware layouts, spacecraft configurations, launch coordinates, and scientific achievements.
3. **Space News Agent**: Queries recent aerospace releases, launch scheduling parameters, and current ground telemetry logs.
4. **Education Agent**: Generates analogical explanations and simplified translations for complex aerospace concepts, ensuring accessibility (Explain Like I'm 12 mode).
5. **Visualization Agent**: Chronologically models flight timelines and milestones matching the query subject.
6. **Summary Agent**: Synthesizes output from all parallel processing nodes into a single consolidated, formatted JSON intelligence dossier.

---

## 🎨 DESIGN SYSTEM

The theme is **Luxury Old Money × Mission Control**:
- **Background**: Slate & Cosmic Space Black (`#050505`)
- **Accents**: Genuine Gold (`#D4AF37`) & Warm Soft Cream
- **Visual Effects**: Animated starlight twinkling layers, slow moving cosmic nebula, floating particles, glassmorphic cards, gold glowing typography, and live execution telemetry feed logs.

---

## 🛠️ INSTALLATION & DEVELOPMENT

### Prerequisites
- Node.js (v18+ recommended)
- Gemini API Key (automatically injected in Google AI Studio environment)

### Running Locally
To launch the full-stack server under development:
```bash
npm run dev
```

### Production Build & Launch
To compile the client files and bundle the optimized server script:
```bash
npm run build
npm run start
```

---

## 📁 SYSTEM PATH LAYOUT

- `/server.ts` - Main Express server hosting the Gemini `@google/genai` multi-agent pipeline and tool grounding.
- `/src/App.tsx` - Mission Control UI Dashboard with search controls, history tracking, bookmarks, and print export layouts.
- `/src/components/Starfield.tsx` - High-fidelity visual telemetry layer with continuous starlight animations and floating dust.
- `/src/components/AgentMonitor.tsx` - Parallel processor visualizer tracking logs, metrics, execution durations, and tools active.
- `/src/types.ts` - Unified TypeScript type definitions for aerospace portfolios, search history, and saved bookmarks.
- `/src/index.css` - Cinematic typography definitions ("Cinzel", "Space Grotesk") and golden border accents.
