import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Request Interceptor: Attaches the JWT token to every outgoing request
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// Response Interceptor: Handles API errors
API.interceptors.response.use(
  (response) => {
    // If the response is successful, just return it
    return response;
  },
  (error) => {
    // Check if the error is a 401 Unauthorized error
    if (error.response && error.response.status === 401) {
      console.error('API Error: 401 Unauthorized. The component will handle the redirect.');
    }
    // For any error, reject the promise so the calling component's catch block can handle it
    return Promise.reject(error);
  }
);

export default API;
