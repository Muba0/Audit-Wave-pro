
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AuditReport, AnalysisType } from "../types";

const PROMPTS: Record<AnalysisType, string> = {
  transcript: `
    Task: Extreme-Density Verbatim Transcription & Micro-Interaction Tagging.
    Instructions:
    1. Break the audio into extremely granular segments. Every sentence or short phrase (2-5 seconds) MUST be a separate entry in the transcript array.
    2. Provide a full verbatim transcript for the entire duration (supporting up to 45+ minutes).
    3. IDENTIFY FLAGS ONLY FOR THE SALESPERSON:
       - "Green Flags": Rapport building, empathy, product knowledge, smooth transitions, professional closing.
       - "Red Flags": Filler words, robotic tone, interruptions, missed discovery opportunities, weak handling of objections.
    4. CUSTOMER FLAGS: Absolutely NO flags for the customer. Record their text verbatim but skip the flag object.
    5. Return a JSON response with a "transcript" array and "sentimentTimeline".
    6. Ensure the transcript is exhaustive and covers the entire audio file from 0:00 to end.

    JSON Schema:
    {
      "transcript": [
        {
          "timestamp": "MM:SS",
          "seconds": number,
          "speaker": "Salesperson|Customer",
          "text": "string",
          "flag": { "type": "red|green", "label": "string", "reasoning": "string" } (optional, SALESPERSON ONLY)
        }
      ],
      "sentimentTimeline": [
        { "startPercentage": number, "endPercentage": number, "sentiment": "positive|neutral|negative" }
      ]
    }
  `,
  trends: `
    Task: Behavioral Pattern & Linguistic Trend Analysis.
    Instructions:
    1. Scan the session for recurring linguistic habits (filler words, tempo, tone).
    2. Provide "behavioralPatterns" and a "coachingPlan".
    
    JSON Schema:
    {
      "behavioralPatterns": [
        { "name": "string", "severity": "low|medium|high", "count": number, "description": "string" }
      ],
      "coachingPlan": ["string"]
    }
  `,
  compliance: `
    Task: Core Mystery Shopping Compliance Audit.
    Instructions:
    1. Evaluate against scorecard: Greeting, Needs Discovery, Professionalism, Closing.
    2. Provide "overallScore" and "complianceMetrics".
    
    JSON Schema:
    {
      "overallScore": number,
      "complianceMetrics": [
        { "label": "string", "passed": boolean, "score": number, "reasoning": "string", "icon": "fa-icon-name" }
      ]
    }
  `
};

export const runModularAnalysis = async (
  base64Audio: string, 
  mimeType: string, 
  type: AnalysisType
): Promise<Partial<AuditReport>> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const audioPart = {
    inlineData: {
      data: base64Audio,
      mimeType: mimeType,
    },
  };

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ parts: [audioPart, { text: `Perform the ${type} analysis module. Be extremely thorough, granular, and exhaustive.` }] }],
    config: {
      systemInstruction: PROMPTS[type],
      responseMimeType: "application/json",
      // Maximize output tokens for long 45-minute transcripts
      maxOutputTokens: 32768,
      thinkingConfig: { thinkingBudget: 4000 }
    },
  });

  const text = response.text;
  if (!text) throw new Error("No analysis received.");
  
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("JSON Error:", text);
    throw new Error(`The transcript is very long and might have hit the token limit. Try processing in smaller chunks if the audio is over 45 minutes.`);
  }
};
