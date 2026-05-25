import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ScanCenter from './pages/ScanCenter';
import PayloadLibrary from './pages/Payloads';
import Findings from './pages/Findings';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import ThreatIntelligence from './pages/ThreatIntelligence';
import AttackChain from './pages/AttackChain';
import ActivityFeed from './pages/ActivityFeed';
import EvidenceVault from './pages/EvidenceVault';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public landing page */}
        <Route path="/landing" element={<Landing />} />

        {/* App shell */}
        <Route element={<Layout />}>
          <Route index                  element={<Dashboard />} />
          <Route path="scan"            element={<ScanCenter />} />
          <Route path="payloads"        element={<PayloadLibrary />} />
          <Route path="findings"        element={<Findings />} />
          <Route path="reports"         element={<Reports />} />
          <Route path="settings"        element={<Settings />} />
          <Route path="threat-intel"    element={<ThreatIntelligence />} />
          <Route path="attack-chain"    element={<AttackChain />} />
          <Route path="activity"        element={<ActivityFeed />} />
          <Route path="evidence"        element={<EvidenceVault />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
