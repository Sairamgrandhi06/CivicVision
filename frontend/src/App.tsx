import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeContextProvider } from './context/ThemeContext';
import { LanguageContextProvider } from './context/LanguageContext';
import { AppRoutes } from './routes/AppRoutes';

const queryClient = new QueryClient();

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeContextProvider>
        <LanguageContextProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </LanguageContextProvider>
      </ThemeContextProvider>
    </QueryClientProvider>
  );
};

export default App;
