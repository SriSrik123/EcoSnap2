import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY must be set");
}

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface PollutionAnalysis {
  classification: "pollution";
  pollutionType: string;
  severity: number;
  confidence: number;
  description: string;
}

interface PlantAnalysis {
  classification: "plant";
  speciesName: string;
  scientificName: string;
  family?: string;
  nativeRegion?: string;
  habitat?: string;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary" | "exotic" | "mythic"; // mythic kept for backward compatibility
  confidence: number;
  description: string;
}

export type ImageAnalysisResult = PollutionAnalysis | PlantAnalysis;

export async function analyzeImage(
  imageBase64: string,
  userClassification: "pollution" | "plant"
): Promise<ImageAnalysisResult> {

  const prompt =
    userClassification === "pollution"
      ? `Analyze this image for pollution. Provide:
1. Type of pollution (plastic, oil, chemical, air, water, deforestation, etc.)
2. Severity score from 0-100 (0=minimal, 100=extreme)
3. Brief description of what you observe

Respond in this exact JSON format:
{
  "pollutionType": "type here",
  "severity": 75,
  "confidence": 0.85,
  "description": "brief description"
}`
      : `You are a professional botanist and plant identification expert. Analyze this image to identify the plant species with high accuracy and detail.

IMPORTANT INSTRUCTIONS:
1. Look closely at ALL visible characteristics: leaf shape, arrangement, margins, venation patterns, stem structure, flowers (if present), overall growth habit
2. Be SPECIFIC with the common name - avoid generic terms like "flower" or "plant"
3. Provide the complete and accurate binomial nomenclature (Genus species)
4. Include the plant family name
5. Identify the native region or origin
6. Describe the typical habitat

IDENTIFICATION CHECKLIST:
- Leaf characteristics (simple/compound, shape, arrangement, margins, venation)
- Stem characteristics (woody/herbaceous, color, texture)
- Flowers or reproductive structures (if visible)
- Overall size and growth habit
- Any distinctive features (thorns, hairs, scent indicators)

RARITY CLASSIFICATION CRITERIA:
- common: Widespread invasive species, cosmopolitan weeds, common ornamentals found in most regions (dandelions, clover, common grass species, typical garden plants)
- uncommon: Native to specific regions but not rare, cultivated ornamentals, regional wildflowers (garden roses, daisies, regional native plants)
- rare: Limited distribution, specific habitat requirements, less common native species, specialty ornamentals (native orchids, rare cultivars, habitat-specific plants)
- epic: Rare species with restricted range, protected status, or special conservation concern (threatened species, rare endemics)
- legendary: Endangered or critically endangered species, extremely rare in wild, highly protected (IUCN Red List species, nationally protected plants)
- exotic: Extremely rare, near-extinct, or legendary botanical specimens (living fossils, extinct-in-wild species, ultra-rare discoveries)

CONFIDENCE SCORING:
- 0.95-1.0: All key features clearly visible, definitive identification
- 0.80-0.94: Most features visible, high certainty
- 0.60-0.79: Some features visible, probable identification
- 0.40-0.59: Limited features, educated guess
- Below 0.40: Very uncertain, image quality too poor

Respond in this exact JSON format (no markdown, just JSON):
{
  "speciesName": "Specific common name (e.g., 'Eastern Purple Coneflower' not just 'Flower')",
  "scientificName": "Genus species (e.g., 'Echinacea purpurea')",
  "family": "Family name (e.g., 'Asteraceae')",
  "nativeRegion": "Geographic origin (e.g., 'Eastern North America')",
  "habitat": "Typical habitat (e.g., 'Prairies and open woodlands')",
  "rarity": "common|uncommon|rare|epic|legendary|exotic",
  "confidence": 0.90,
  "description": "Detailed 2-3 sentence description including key identifying features you observed in THIS specific image"
}`;

  const result = await genAI.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: imageBase64,
              mimeType: "image/jpeg",
            },
          },
          { text: prompt },
        ],
      },
    ],
  });

  const text = result.text || "";

  // Extract JSON from response with defensive parsing
  let parsed: any;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.warn("No JSON found in Gemini response, using defaults");
      parsed = {};
    } else {
      parsed = JSON.parse(jsonMatch[0]);
    }
  } catch (error) {
    console.error("Failed to parse Gemini JSON response:", error);
    parsed = {};
  }

  if (userClassification === "pollution") {
    return {
      classification: "pollution",
      pollutionType: parsed.pollutionType || "Unknown",
      severity: Math.min(100, Math.max(0, parsed.severity || 50)),
      confidence: Math.min(1, Math.max(0, parsed.confidence || 0.5)),
      description: parsed.description || "Pollution detected",
    };
  } else {
    return {
      classification: "plant",
      speciesName: parsed.speciesName || "Unknown Plant",
      scientificName: parsed.scientificName || "Unknown species",
      family: parsed.family,
      nativeRegion: parsed.nativeRegion,
      habitat: parsed.habitat,
      rarity: parsed.rarity || "common",
      confidence: Math.min(1, Math.max(0, parsed.confidence || 0.5)),
      description: parsed.description || "Plant identified",
    };
  }
}

// Calculate points based on rarity
export function calculatePlantPoints(rarity: string): number {
  const pointsMap: Record<string, number> = {
    common: 10,
    uncommon: 25,
    rare: 50,
    epic: 75,
    legendary: 100,
    exotic: 150,
    mythic: 100, // Legacy rarity, same points as legendary
  };
  return pointsMap[rarity] || 10;
}

// Calculate points for pollution reports
export function calculatePollutionPoints(): number {
  return 20;
}

// Calculate trust score based on AI confidence and community verifications
export function calculateTrustScore(
  aiConfidence: number,
  positiveVerifications: number,
  negativeVerifications: number
): number {
  const totalVerifications = positiveVerifications + negativeVerifications;
  
  if (totalVerifications === 0) {
    // No verifications yet, use AI confidence
    return aiConfidence;
  }
  
  // Community verification ratio
  const communityScore = totalVerifications > 0 
    ? positiveVerifications / totalVerifications 
    : 0;
  
  // Weighted average: 40% AI, 60% community
  const trustScore = 0.4 * aiConfidence + 0.6 * communityScore;
  
  return Math.min(1, Math.max(0, trustScore));
}
