import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// 1. New Thunk: Ask the AI for the quiz
export const generateQuiz = createAsyncThunk(
  'problem/generateQuiz',
  async (problemData, { rejectWithValue }) => {
    try {
      const response = await api.post('/problems/quiz', problemData);
      return response.data.data; // This is the JSON array of questions
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'The AI refused to talk to you.'
      );
    }
  }
);

// 2. Existing Thunk: Get the final roast
export const submitProblem = createAsyncThunk(
  'problem/submitProblem',
  async (problemData, { rejectWithValue }) => {
    try {
      const response = await api.post('/problems', problemData);
      return response.data; 
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'The server ignored you. Typical.'
      );
    }
  }
);

const problemSlice = createSlice({
  name: 'problem',
  initialState: {
    status: 'idle', // 'idle' | 'loading_quiz' | 'quiz_ready' | 'loading_solution' | 'succeeded' | 'failed'
    error: null,
    quizQuestions: null,
    solution: null,
  },
  reducers: {
    resetApp: (state) => {
      state.status = 'idle';
      state.error = null;
      state.quizQuestions = null;
      state.solution = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Generating Quiz States
      .addCase(generateQuiz.pending, (state) => {
        state.status = 'loading_quiz';
        state.error = null;
      })
      .addCase(generateQuiz.fulfilled, (state, action) => {
        state.status = 'quiz_ready';
        state.quizQuestions = action.payload;
      })
      .addCase(generateQuiz.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // Submitting Final Problem States
      .addCase(submitProblem.pending, (state) => {
        state.status = 'loading_solution';
        state.error = null;
      })
      .addCase(submitProblem.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.solution = action.payload.data.solutionProvided;
      })
      .addCase(submitProblem.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { resetApp } = problemSlice.actions;
export default problemSlice.reducer;