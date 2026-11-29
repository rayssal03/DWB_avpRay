import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api"
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("jwt");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export function mensagemErroApi(error, fallback) {
  if (!error.response) {
    return "Não foi possível conectar à API. Verifique se o backend está em execução.";
  }

  return error.response.data?.message || error.response.data?.mensagem || fallback;
}

export function respostaNaoAutorizada(error) {
  return error.response?.status === 401;
}

export default api;
