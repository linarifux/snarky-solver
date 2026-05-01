import { GoogleGenAI } from '@google/genai';

// @desc    Generate a sarcastic diagnostic quiz based on the user's problem
// @route   POST /api/v1/problems/quiz
// @access  Public
export const generateQuiz = async (req, res, next) => {
  try {
    const { description, severity } = req.body;

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // 1. The Strict System Instruction
    // We explicitly demand JSON so our frontend can render real buttons, not just a wall of text.
    const systemInstruction = `You are SnarkySolver's diagnostic engine. The user has submitted a problem. 
    Your job is to generate exactly 3 sarcastic, highly specific multiple-choice questions to figure out how much of this is their own fault before we give them a solution.
    
    CRITICAL INSTRUCTION: You MUST return ONLY a valid JSON array of objects. Do not include markdown formatting like \`\`\`json. 
    Format exactly like this:
    [
      {
        "question": "Did you actually read the instructions, or just guess?",
        "options": ["I read them.", "I skimmed them.", "What instructions?"]
      }
    ]`;

    const prompt = `Problem: "${description}". Panic Level: ${severity}. Generate the diagnostic JSON quiz.`;

    // 2. Generate the Quiz
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.9, // High temperature for maximum sarcasm creativity
      }
    });

    // 3. Clean and Parse the AI's response into a real JavaScript object
    // AI sometimes still wraps things in markdown, so we sanitize it just in case.
    const rawText = response.text.replace(/```json/gi, '').replace(/```/gi, '').trim();
    const quizData = JSON.parse(rawText);

    res.status(200).json({
      success: true,
      message: "The interrogation is ready.",
      data: quizData
    });

  } catch (error) {
    console.error("AI JSON Parsing Error:", error);
    next(new Error("The AI got too sarcastic and broke the matrix. Try again."));
  }
};