import { GoogleGenAI, Type, Schema } from "@google/genai";
import { EvaluationWeights, Proposal, RFP, Vendor } from "../types";

const getAI = () => {
  const apiKey = localStorage.getItem("gemini_api_key") || process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found. Please set it in Settings.");
  return new GoogleGenAI({ apiKey });
};

// 1. Natural Language -> Structured RFP
export const parseRFPRequirement = async (input: string): Promise<Partial<RFP>> => {
  const ai = getAI();

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      budget: { type: Type.NUMBER },
      deadline: { type: Type.STRING, description: "ISO 8601 Date string (YYYY-MM-DD) ONLY. Do not use descriptive text." },
      items: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            quantity: { type: Type.NUMBER },
            specification: { type: Type.STRING }
          }
        }
      },
      requirements: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "List of constraints like payment terms, warranty needs, certifications"
      }
    }
  };

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `You are a procurement expert. Extract structured RFP data from this user request: "${input}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
      systemInstruction: "Extract specific procurement details. Infer reasonable defaults if minor details are missing but be accurate with numbers."
    }
  });

  return JSON.parse(response.text);
};

// 2. Unstructured Email -> Structured Proposal
export const parseVendorEmail = async (emailBody: string, rfpContext: RFP): Promise<Proposal['extractedData']> => {
  const ai = getAI();

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      totalPrice: { type: Type.NUMBER },
      deliveryTimeDays: { type: Type.NUMBER, description: "Number of days for delivery" },
      warrantyMonths: { type: Type.NUMBER },
      paymentTerms: { type: Type.STRING },
      technicalComplianceScore: { type: Type.NUMBER, description: "Score 0-100 based on how well it matches RFP items" },
      notes: { type: Type.STRING, description: "Summary of pros/cons" }
    }
  };

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Analyze this vendor email response against the RFP titled "${rfpContext.title}". 
    RFP Description: ${rfpContext.description}
    RFP Items: ${JSON.stringify(rfpContext.items)}
    
    Vendor Email: "${emailBody}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  return JSON.parse(response.text);
};

// 3. Compare & Recommend (Using Weighted Matrix)
export const evaluateProposals = async (
  proposals: Proposal[],
  weights: EvaluationWeights
): Promise<{ rankedProposals: Proposal[], reasoning: string }> => {
  const ai = getAI();

  // We ask AI to perform the complex qualitative scoring + combine with quantitative data
  const prompt = `
    You are a procurement decision engine. Evaluate these proposals based on the following weighted criteria:
    1. Technical Compliance: ${weights.technicalCompliance}%
    2. Price/Cost: ${weights.price}%
    3. Delivery & Support: ${weights.deliverySupport}%
    4. Vendor Experience: ${weights.vendorExperience}%

    Proposals Data: ${JSON.stringify(proposals.map(p => ({
    vendor: p.vendorName,
    price: p.extractedData.totalPrice,
    techScore: p.extractedData.technicalComplianceScore,
    delivery: p.extractedData.deliveryTimeDays,
    warranty: p.extractedData.warrantyMonths,
    notes: p.extractedData.notes
  })))}

    Return a JSON object with:
    1. 'scores': Array of objects { vendorName: string, calculatedScore: number (0-100), reasoning: string }
    2. 'summary': Global summary of the comparison.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      scores: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            vendorName: { type: Type.STRING },
            calculatedScore: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          }
        }
      },
      summary: { type: Type.STRING }
    }
  };

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  const result = JSON.parse(response.text);

  // Merge AI scores back into proposal objects
  const ranked = proposals.map(p => {
    const aiScore = result.scores.find((s: any) => s.vendorName === p.vendorName);
    return {
      ...p,
      score: aiScore ? aiScore.calculatedScore : 0,
      aiAnalysis: aiScore ? aiScore.reasoning : "Analysis failed"
    };
  }).sort((a, b) => b.score - a.score);

  return { rankedProposals: ranked, reasoning: result.summary };
};

// 4. Auto-Prompt Tuning (The "Stand Out" Feature)
export const tuneEvaluationWeights = async (
  currentWeights: EvaluationWeights,
  winnerProposal: Proposal,
  userSelectedProposal: Proposal,
  userFeedback: string
): Promise<{ newWeights: EvaluationWeights, explanation: string }> => {
  const ai = getAI();

  const prompt = `
    Current Evaluation Weights: ${JSON.stringify(currentWeights)}
    
    Situation: The system recommended Vendor "${winnerProposal.vendorName}" (Score: ${winnerProposal.score}).
    However, the user overruled and selected Vendor "${userSelectedProposal.vendorName}" (Score: ${userSelectedProposal.score}).
    
    User's Reason for Overrule: "${userFeedback}"
    
    Task: Analyze the user's preference. Adjust the evaluation weights to better reflect the user's priorities for future RFPs.
    For example, if they picked a cheaper vendor despite lower tech specs, increase Price weight and decrease Technical weight.
    Ensure weights sum to 100.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      newWeights: {
        type: Type.OBJECT,
        properties: {
          technicalCompliance: { type: Type.NUMBER },
          price: { type: Type.NUMBER },
          deliverySupport: { type: Type.NUMBER },
          vendorExperience: { type: Type.NUMBER }
        }
      },
      explanation: { type: Type.STRING }
    }
  };

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  return JSON.parse(response.text);
};
