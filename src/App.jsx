import { Route, Routes } from 'react-router-dom';
import { useState } from 'react';
import Home from './pages/Home';
import Import from './pages/Import';
import Viewer from './pages/Viewer';
import Completion from './pages/Completion';
import Studio from './studio/Studio';
import loveDemo from './data/love-demo.json';

export default function App() {
  // Share an imported Wrapped between the import, viewer, and completion routes.
  const [wrapped, setWrapped] = useState(null);

  // Hash-based routes keep navigation compatible with static hosting.
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/home" element={<Home />} />
      <Route path="/import" element={<Import onImport={setWrapped} />} />
      <Route path="/love" element={<Import onImport={setWrapped} mode="love" />} />
      <Route
        path="/viewer"
        element={<Viewer wrapped={wrapped} onExit={() => setWrapped(null)} />}
      />
      <Route
        path="/love-demo"
        element={<Viewer wrapped={loveDemo} onExit={() => setWrapped(null)} />}
      />
      <Route
        path="/complete"
        element={<Completion wrapped={wrapped} onClear={() => setWrapped(null)} />}
      />
      <Route path="/studio" element={<Studio />} />
    </Routes>
  );
}
