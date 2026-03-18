import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";

const app = express();
const port = 5050;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase =
  supabaseUrl && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: { persistSession: false },
      })
    : null;

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:5174",
      "http://127.0.0.1:5174",
      "http://localhost:5175",
      "http://127.0.0.1:5175",
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

const GEMINI_API_KEY = "AIzaSyBWEUKWmqiaTzgowoYXX4-Pu7G90xYlkVI";

const PRIORITY_SYSTEM_INSTRUCTION =
  'You are an AI Triage Officer. You will receive a complaint with Description, Location, Type, and Urgency.\n' +
  'Your Goal: Output a "Priority Score" between 0 and 100.\n' +
  "Scoring Rubric:\n" +
  "Immediate Danger to Life/Safety: 90-100\n" +
  "Major Infrastructure Failure / Public Health Risk: 70-89\n" +
  "Significant Public Inconvenience: 40-69\n" +
  "Routine Maintenance / Minor Administrative Issues: 0-39\n" +
  'Constraint: Do not hallucinate details. If the location is "Unknown," do not penalize the score, but focus on the description.\n' +
  'Output Format (Strict JSON): {"score": [number], "reasoning": "[10 word explanation]"}';

const loadPriorityFewshot = () => {
  try {
    const filePath = path.join(__dirname, "ai", "priority_fewshot.json");
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const PRIORITY_FEWSHOT = loadPriorityFewshot();

const buildPriorityPrompt = (payload) => {
  const examples = PRIORITY_FEWSHOT.map((item) =>
    [
      "Example Complaint:",
      `Type: ${item.type}`,
      `Description: ${item.description}`,
      `Location: ${item.location}`,
      `Urgency: ${item.urgency}`,
      `Expected Output: {"score": ${item.score}, "reasoning": "Example matches ${item.label} risk level"}`,
    ].join("\n")
  ).join("\n\n");

  const details = [
    "Analyze the following complaint details:",
    `Description: ${payload.description}`,
    `Type: ${payload.type}`,
    `Seriousness: ${payload.seriousness || "Not specified"}`,
    `Location: ${payload.location}`,
    `Urgency: ${payload.urgency || "Not specified"}`,
    'Return ONLY a JSON object: {"score": number, "reasoning": "string"}.',
  ].join("\n");

  return `${examples}\n\n${details}`;
};

const extractJsonFromText = (text) => {
  if (!text) return null;
  const cleaned = text.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  const snippet = cleaned.slice(start, end + 1);
  try {
    return JSON.parse(snippet);
  } catch (error) {
    return null;
  }
};

const scoreComplaintWithGemini = async (payload) => {
  const apiKey = GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const model = "gemini-3-flash-preview";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const prompt = buildPriorityPrompt(payload);

  const response = await fetch(`${endpoint}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: PRIORITY_SYSTEM_INSTRUCTION }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 256,
      },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    const message = data?.error?.message || "Gemini API request failed.";
    throw new Error(message);
  }

  const output = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
  const parsed = extractJsonFromText(output);
  if (!parsed || typeof parsed.score !== "number") {
    throw new Error("Gemini response did not include a valid score.");
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(parsed.score))),
    reasoning: typeof parsed.reasoning === "string" ? parsed.reasoning : "",
  };
};

app.post("/api/ai/format", async (req, res) => {
  try {
    const { complaint } = req.body || {};
    if (!complaint || !complaint.trim()) {
      return res.status(400).json({ error: "Complaint text is required." });
    }

    // Direct API Key integration as requested
    const apiKey = GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured." });
    }

    const prompt =
      "Rewrite the complaint into one formal, concise paragraph in third-person perspective. " +
      "Start naturally with phrasing like \"This complaint is about...\" (do not use \"A formal complaint is registered\"). " +
      "Fix spelling and grammar, keep the meaning unchanged, and do not add suggestions, headings, bullet points, or templates. " +
      "Return only the improved paragraph.\n\n" +
      `Complaint: ${complaint.trim()}`;

  
    const model = "gemini-3-flash-preview";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const response = await fetch(`${endpoint}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Google API Error:", data);
      
      // Specific handling for common 2026 quota issues
      if (data.error?.code === 429) {
        return res.status(429).json({ 
          error: "Quota exceeded. This often happens on new accounts. Please wait 60 seconds or verify your billing in Google AI Studio to unlock the free tier." 
        });
      }

      return res.status(response.status).json({
        error: data.error?.message || "Gemini API request failed.",
      });
    }

    const output = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

    if (!output) {
      return res.status(500).json({ error: "No AI output received." });
    }

    return res.json({ text: output });
  } catch (error) {
    console.error("Server Error:", error);
    return res.status(500).json({ error: error.message || "AI request failed." });
  }
});

app.post("/api/ai/summarize", async (req, res) => {
  try {
    const { description } = req.body || {};
    if (!description || !description.trim()) {
      return res.status(400).json({ error: "Description text is required." });
    }

    const apiKey = GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured." });
    }

    const prompt = `Role: You are a Senior Grievance Audit Officer for a Government/Corporate Portal.

Task: Analyze the provided "Citizen Complaint Description" and generate a formal summary.

Strict Constraints:

Validity Check: First, evaluate if the description contains a specific, actionable grievance. If the text is gibberish, contains only insults without context, is empty, or is too vague to understand (e.g., "it is bad"), you MUST return exactly: STATUS: INVALID_DESCRIPTION.

No Hallucination: Use ONLY the facts provided in the text. Do not invent dates, names, locations, or specific technical errors that are not explicitly mentioned.

Format: If valid, provide the summary exactly in this plain-text structure with each field on its own line (no bullets):

Core Issue: (One sentence identifying the main problem)
Location: (Location mentioned in the description, or "Not specified" if absent)
Impact: (Short phrase on the impact or consequence stated, or "Not specified" if absent)

Tone: Professional, neutral, and concise. Avoid emotional language.

Input Text to Analyze: > ${description.trim()}

Response:`;

    const model = "gemini-3-flash-preview";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const response = await fetch(`${endpoint}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          topP: 0.9,
          topK: 40,
          maxOutputTokens: 512,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Google API Error:", data);
      if (data.error?.code === 429) {
        return res.status(429).json({
          error:
            "Quota exceeded. Please wait a moment or verify your billing in Google AI Studio.",
        });
      }
      return res.status(response.status).json({
        error: data.error?.message || "Gemini API request failed.",
      });
    }

    const output = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
    if (!output) {
      return res.status(500).json({ error: "No AI output received." });
    }

    const isInvalid = output.includes("STATUS: INVALID_DESCRIPTION");
    return res.json({ text: output, invalid: isInvalid });
  } catch (error) {
    console.error("Summarize Error:", error);
    return res.status(500).json({ error: error.message || "AI request failed." });
  }
});

app.post("/api/complaints/create", async (req, res) => {
  try {
    if (!supabase) {
      return res
        .status(500)
        .json({ error: "Supabase server client is not configured." });
    }

    const {
      citizen_id,
      category,
      department,
      ward,
      description,
      urgency,
      seriousness,
      is_anonymous = false,
    } = req.body || {};

    if (!citizen_id || !category || !department || !ward || !description) {
      return res.status(400).json({
        error: "citizen_id, category, department, ward, and description are required.",
      });
    }

    const complaintRef =
      req.body?.complaint_ref ||
      `CPL-${new Date().getFullYear()}-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`;

    let aiScore = null;
    let aiLabel = null;
    let aiReasoning = null;
    let mappedPriority = "Medium";

    try {
      const aiResult = await scoreComplaintWithGemini({
        description: description.trim(),
        type: category || department,
        location: ward,
        urgency: urgency || "",
        seriousness: seriousness || "",
      });
      aiScore = aiResult.score;
      aiReasoning = aiResult.reasoning;

      if (aiScore < 40) {
        aiLabel = "LOW";
        mappedPriority = "Low";
      } else if (aiScore <= 70) {
        aiLabel = "MEDIUM";
        mappedPriority = "Medium";
      } else {
        aiLabel = "HIGH (100%)";
        mappedPriority = "High";
      }
    } catch (error) {
      aiScore = null;
      aiLabel = null;
      aiReasoning = null;
      mappedPriority = "Medium";
    }

    const { data: complaint, error } = await supabase
      .from("complaints")
      .insert({
        citizen_id,
        category,
        department,
        ward,
        description: description.trim(),
        status: "Pending",
        complaint_ref: complaintRef,
        is_anonymous,
        priority: mappedPriority,
        priority_score: aiScore,
        ai_priority_score: aiScore,
        ai_priority_label: aiLabel,
        ai_priority_reasoning: aiReasoning,
      })
      .select(
        "id,complaint_ref,ai_priority_score,ai_priority_label,ai_priority_reasoning,priority,priority_score"
      )
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json({ complaint });
  } catch (error) {
    console.error("Create complaint error:", error);
    return res.status(500).json({ error: "Unable to create complaint." });
  }
});

app.post("/api/admin/complaint-details", async (req, res) => {
  try {
    if (!supabase) {
      return res
        .status(500)
        .json({ error: "Supabase server client is not configured." });
    }
    const { complaint_id } = req.body || {};
    if (!complaint_id) {
      return res.status(400).json({ error: "complaint_id is required." });
    }

    const { data: complaint, error: complaintError } = await supabase
      .from("complaints")
      .select("id,citizen_id,is_anonymous")
      .eq("id", complaint_id)
      .maybeSingle();

    if (complaintError || !complaint) {
      return res
        .status(404)
        .json({ error: complaintError?.message || "Complaint not found." });
    }

    if (complaint.is_anonymous) {
      return res.json({
        is_anonymous: true,
        name: "Anonymous",
        contact: "N/A",
      });
    }

    const { data: citizen, error: citizenError } = await supabase
      .from("profiles")
      .select("full_name,email,mobile_number")
      .eq("id", complaint.citizen_id)
      .maybeSingle();

    if (citizenError) {
      return res.status(500).json({ error: citizenError.message });
    }

    return res.json({
      is_anonymous: false,
      name: citizen?.full_name || "Unknown",
      contact: `${citizen?.email || "N/A"} | ${citizen?.mobile_number || "N/A"}`,
    });
  } catch (error) {
    console.error("Complaint details error:", error);
    return res.status(500).json({ error: "Failed to fetch complaint details." });
  }
});

app.listen(port, () => {
  console.log(`NagarSetu AI server listening on ${port}`);
});
