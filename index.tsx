import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { BankrollProvider } from './context/BankrollContext.tsx';
import { SimpleBetsProvider } from './context/SimpleBetsContext.tsx';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <BankrollProvider>
    <SimpleBetsProvider>
      <App />
    </SimpleBetsProvider>
  </BankrollProvider>
);