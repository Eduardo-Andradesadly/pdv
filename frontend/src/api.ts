import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001' // Aqui é onde seu servidor do foguete 🚀 está
});

export default api;