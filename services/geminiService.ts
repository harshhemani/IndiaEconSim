import { GoogleGenAI, Type } from "@google/genai";
import { SimulationResponse, AdjustableVariable } from "../types";

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getTrendingScenarios = async (): Promise<string[]> => {
  try {
    const prompt = `
      Find 4 specific, high-impact, and recent economic news headlines or trends relevant to India's economy (last 7 days). 
      Return ONLY a JSON array of strings. Do not include any other text or markdown formatting.
      Example: ["RBI holds repo rate steady amid inflation concerns", "Rupee hits all-time low against dollar"]
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      }
    });
    
    if (response.text) {
      return JSON.parse(response.text);
    }
    return [
      "Global oil prices surge impacting India's import bill",
      "RBI Monetary Policy Committee decision on Repo Rates",
      "FII outflows increase due to global market volatility",
      "Monsoon forecast impact on Kharif crop output"
    ];
  } catch (error) {
    console.error("Failed to fetch trending scenarios", error);
    return [
      "Global oil prices surge impacting India's import bill",
      "RBI Monetary Policy Committee decision on Repo Rates",
      "FII outflows increase due to global market volatility",
      "Monsoon forecast impact on Kharif crop output"
    ];
  }
};

export const runSimulation = async (scenarioInput: string, variables?: Record<string, number>): Promise<SimulationResponse> => {
  try {
    let finalPrompt = `"${scenarioInput}"`;
    
    if (variables && Object.keys(variables).length > 0) {
      const variableStr = Object.entries(variables)
        .map(([key, val]) => `${key} is set to ${val}`)
        .join(", ");
      finalPrompt += `\n\nCRITICAL SCENARIO MODIFICATION: The user has explicitly set the following variables: ${variableStr}. Adjust the entire economic simulation to reflect these specific values.`;
    }

    // Step 1: Research and Analysis (Using Google Search)
    const researchPrompt = `
      You are an expert economist specializing in the Indian economy. 
      Your task is to simulate the performance of India's economy over the next 6 months based on the following scenario:
      
      ${finalPrompt}
      
      Use Google Search to find relevant context, current statistics (current GDP, Inflation, Repo Rate, USD/INR, Market trends), and recent news to make the simulation accurate.
      
      Provide a detailed structured analysis covering:
      1. A short scenario title.
      2. An executive summary of the 6-month outlook.
      3. A month-by-month prediction for the next 6 months (Month Name, GDP Growth %, Inflation %, USD/INR, Sensex, Unemployment %, and a one-sentence narrative).
      4. Key driving factors (Name, Impact, Description).
      5. Identification of 3-4 KEY NUMERICAL VARIABLES that drive this specific scenario (e.g., if it's about oil, "Brent Crude Price" is a key variable. If it's about the Fed, "Fed Rate" is key). 
         Define reasonable min/max ranges for these variables so the user can tweak them later.

      Be realistic and consider the complex interplay of global and local factors.
    `;

    const researchResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: researchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const researchText = researchResponse.text;
    if (!researchText) {
      throw new Error("No analysis generated from Gemini.");
    }

    // Extract grounding URLs
    const groundingChunks = researchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const groundingUrls: string[] = [];
    if (groundingChunks) {
      groundingChunks.forEach(chunk => {
        if (chunk.web?.uri) {
          groundingUrls.push(chunk.web.uri);
        }
      });
    }

    // Step 2: Structuring Data (Using JSON Schema)
    const formattingPrompt = `
      You are a data formatting assistant. Convert the following economic analysis into a strict JSON structure.
      
      SOURCE ANALYSIS:
      ${researchText}
      
      Extract the data exactly as presented in the analysis.
    `;

    const jsonResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: formattingPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenarioTitle: { type: Type.STRING },
            executiveSummary: { type: Type.STRING },
            monthlyData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  month: { type: Type.STRING },
                  gdpGrowthRate: { type: Type.NUMBER },
                  inflationRate: { type: Type.NUMBER },
                  usdInr: { type: Type.NUMBER },
                  sensex: { type: Type.NUMBER },
                  unemploymentRate: { type: Type.NUMBER },
                  narrative: { type: Type.STRING }
                },
                required: ["month", "gdpGrowthRate", "inflationRate", "usdInr", "sensex", "unemploymentRate", "narrative"]
              }
            },
            keyFactors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  impact: { type: Type.STRING, enum: ["Positive", "Negative", "Neutral", "Mixed"] },
                  description: { type: Type.STRING }
                },
                required: ["name", "impact", "description"]
              }
            },
            adjustableVariables: {
              type: Type.ARRAY,
              description: "Key numerical variables identified in the analysis that the user can tweak.",
              items: {
                type: Type.OBJECT,
                properties: {
                  key: { type: Type.STRING, description: "CamelCase identifier" },
                  name: { type: Type.STRING, description: "Human readable name" },
                  value: { type: Type.NUMBER, description: "Current estimated value in this scenario" },
                  min: { type: Type.NUMBER, description: "Reasonable minimum value" },
                  max: { type: Type.NUMBER, description: "Reasonable maximum value" },
                  step: { type: Type.NUMBER, description: "Step for slider" },
                  unit: { type: Type.STRING, description: "Unit (e.g., $, %, INR)" },
                  description: { type: Type.STRING, description: "Short description of what this variable represents" }
                },
                required: ["key", "name", "value", "min", "max", "step", "unit", "description"]
              }
            }
          },
          required: ["scenarioTitle", "executiveSummary", "monthlyData", "keyFactors", "adjustableVariables"]
        }
      }
    });

    const jsonText = jsonResponse.text;
    if (!jsonText) {
      throw new Error("Failed to generate structured simulation data.");
    }

    const simulationData = JSON.parse(jsonText) as SimulationResponse;
    simulationData.groundingUrls = groundingUrls;

    return simulationData;

  } catch (error) {
    console.error("Simulation failed:", error);
    throw new Error("Failed to generate simulation. The AI model encountered an issue processing the request.");
  }
};
