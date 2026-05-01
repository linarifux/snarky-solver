import { GoogleGenAI } from '@google/genai';
import Problem from '../models/Problem.js';

// @desc    Submit a new problem and get AI judgment
// @route   POST /api/v1/problems
// @access  Public
export const submitProblem = async (req, res, next) => {
  try {
    const { description, severity } = req.body;

    // 🚨 FIX: Initialize the client inside the function so dotenv is already loaded
    // explicitly passing the API key
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // 1. Craft the System Instruction (The Persona)
    const systemInstruction = `You are SnarkySolver, a highly intelligent but cynical problem-solving AI. 
    Your goal is to provide actual, practical solutions to the user's problem, but you must deliver the advice wrapped in dry humor, light sarcasm, and mild judgment. 
    Acknowledge their panic level, roast them slightly for their predicament, and then tell them how to fix it in 2-3 short sentences. Do not be overly mean, just playfully condescending.`;

    // 2. Craft the Prompt
    const prompt = `The user is experiencing a problem. 
    Panic Level: ${severity}. 
    Problem Description: "${description}". 
    Provide the SnarkySolver response.`;

    // 3. Consult the Oracle
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8, 
      }
    });

    const aiSolution = response.text;

    // 4. Save the problem to the database
    const newProblem = await Problem.create({
      description,
      severity,
      solutionProvided: aiSolution
    });

    // 5. Send it back to the frontend
    res.status(201).json({
      success: true,
      message: "Problem successfully judged by AI.",
      data: newProblem
    });

  } catch (error) {
    next(error);
  }
};

export const getAllProblems = async (req, res, next) => {
  try {
    const problems = await Problem.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: problems.length,
      data: problems
    });
  } catch (error) {
    next(error);
  }
};