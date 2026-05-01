import express from 'express';
import { submitProblem, getAllProblems } from '../controllers/problemController.js';
import { generateQuiz } from '../controllers/quizController.js'; // <-- Import the new controller

const router = express.Router();

// New route for generating the quiz
// MUST go above the /:id routes (if you have them) so 'quiz' isn't treated as an ID
router.post('/quiz', generateQuiz);

// Existing routes
router
  .route('/')
  .post(submitProblem)   
  .get(getAllProblems);  

export default router;