import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { initMonitoring } from '@/app/monitoring/monitoring';
import { queryClient, router } from '@/app/router';
import '@/index.css';
import '@/shared/i18n';

const rootOptions = initMonitoring(router, queryClient);
const root = document.getElementById('root');

if (!root) {
  throw new Error('Root element #root was not found');
}

createRoot(root, rootOptions).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
