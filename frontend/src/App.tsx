import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';

import { Sessions } from './pages/Sessions';
import { AnalysisTools } from './pages/AnalysisTools';
import { MCPGuide } from './pages/MCPGuide';
import { Examples } from './pages/Examples';
import { DeepResearch } from './pages/Research/DeepResearch';
import { Health } from './pages/Health';
import { Workspace } from './pages/Studio/Workspace';
import { Orchestration } from './pages/Studio/Orchestration';
import { PRDStudio } from './pages/Studio/PRDStudio';
import { Dashboard } from './pages/Studio/Dashboard';
import { MobileCommandCenter } from './pages/Mobile/MobileCommandCenter';
import { PublicShare } from './pages/Public/PublicShare';
import { Docs } from './pages/Public/Docs';
import { LandingPage } from './pages/LandingPage';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/research/:sessionId" element={<DeepResearch />} />
          <Route path="/health" element={<Health />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/tools" element={<AnalysisTools />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/mcp-guide" element={<MCPGuide />} />
          <Route path="/studio" element={<Workspace />} />
          <Route path="/studio/orchestration" element={<Orchestration />} />
          <Route path="/studio/prd" element={<PRDStudio />} />
          <Route path="/studio/dashboard" element={<Dashboard />} />
          <Route path="/mobile" element={<MobileCommandCenter />} />
          <Route path="/share/:shareId" element={<PublicShare />} />
          <Route path="/examples" element={<Examples />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
