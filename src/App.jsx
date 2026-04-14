import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { observer } from 'mobx-react-lite';
import { StoreProvider, useUIStore } from './stores/StoreProvider';
import { HomePage } from './pages/HomePage';
import { ProjectPage } from './pages/ProjectPage';
import { DiagramPage } from './pages/DiagramPage';
import { Toasts } from './components/Toasts';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      retry: 1,
    },
  },
});

const AppHeader = observer(function AppHeader() {
  const uiStore = useUIStore();
  return (
    <header className="app-header">
      <h1>Camunda Hub</h1>
      <Link to="/">Home</Link>
      <div style={{ marginLeft: 'auto' }}>
        <button
          className="ghost"
          onClick={() => uiStore.toggleSidebar()}
        >
          ☰
        </button>
      </div>
    </header>
  );
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <BrowserRouter>
          <div className="app">
            <AppHeader />
            <div className="app-body">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/projects/:projectId" element={<ProjectPage />} />
                <Route path="/diagrams/:diagramId" element={<DiagramPage />} />
              </Routes>
            </div>
          </div>
          <Toasts />
        </BrowserRouter>
      </StoreProvider>
    </QueryClientProvider>
  );
}
