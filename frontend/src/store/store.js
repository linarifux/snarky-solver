import { configureStore } from '@reduxjs/toolkit';
import problemReducer from '../features/problemSlice';

export const store = configureStore({
  reducer: {
    problem: problemReducer,
    // Add more reducers here later (e.g., authReducer, themeReducer)
  },
});