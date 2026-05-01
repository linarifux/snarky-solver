import axios from 'axios';

// The centralized megahorn to shout at our backend
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// We can add interceptors here later if we want to automatically 
// append auth tokens or globally catch 401 Unauthorized errors 
// and redirect users to a "You Shall Not Pass" page.

export default api;