import axios from "axios"

export const TOKEN_KEY = "rainharvest_access_token"

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
})

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Without a token this is a failed sign-in, not an ended session
    if (
      error.response?.status === 401 &&
      sessionStorage.getItem(TOKEN_KEY)
    ) {
      sessionStorage.removeItem(TOKEN_KEY)

      window.dispatchEvent(
        new Event("rainharvest:unauthorized")
      )
    }

    return Promise.reject(error)
  }
)