import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 30 * 1000,
      // Retry only server-side failures; a 4xx will not fix itself.
      retry: (failureCount, error) => (error?.status ?? 500) >= 500 && failureCount < 2,
    },
    mutations: { retry: false },
  },
})
