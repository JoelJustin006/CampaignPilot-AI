import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ShellProvider } from './context/ShellContext';
import { DataProvider } from './context/DataContext';
import App from './App.jsx';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <ShellProvider>
          <DataProvider>
            <App />
          </DataProvider>
        </ShellProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
