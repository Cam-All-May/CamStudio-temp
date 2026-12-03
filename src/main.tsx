import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App';
import { SessionProvider } from '@/hooks/useSession';
import ErrorBoundary from '@/components/features/ErrorBoundary';
import { registerOffline } from '@/lib/offline';
import '@/index.css';
ReactDOM.createRoot(document.getElementById('root')!).render(<ErrorBoundary><BrowserRouter><SessionProvider><App/></SessionProvider></BrowserRouter></ErrorBoundary>);
registerOffline();
