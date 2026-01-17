import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ToastContainer } from './components/ui/Toast';

// Lazy load pages
const Home = React.lazy(() => import('./pages/Home'));
const SinglePlayer = React.lazy(() => import('./pages/SinglePlayer'));
const MultiplayerLobby = React.lazy(() => import('./pages/MultiplayerLobby'));
const MultiplayerGame = React.lazy(() => import('./pages/MultiplayerGame'));
const History = React.lazy(() => import('./pages/History'));
const NotFound = React.lazy(() => import('./pages/NotFound'));

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <React.Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/single-player" element={<SinglePlayer />} />
            <Route path="/multiplayer" element={<MultiplayerLobby />} />
            <Route path="/multiplayer/:gameId" element={<MultiplayerGame />} />
            <Route path="/history" element={<History />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </React.Suspense>
      </Layout>
      <ToastContainer />
    </BrowserRouter>
  );
}

export default App;
