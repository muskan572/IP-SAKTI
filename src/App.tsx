import { BrowserRouter, Routes, Route } from "react-router-dom";
import TKDLSearch from "./components/TKDLSearch";
import ExportWorkflow from "./components/ExportWorkflow";
import KnowledgeBaseView from "./components/KnowledgeBaseView";
import ClientLayout from "./components/ClientLayout";
import LandingContent from "./components/LandingContent";
import ChatInterface from "./components/ChatInterface";
import EscalationForm from "./components/EscalationForm";
import ABSComplianceChecker from "./components/ABSComplianceChecker";
import WorkspaceHub from "./components/WorkspaceHub";
import AuthPage from "./pages/AuthPage";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminConversationPage from "./pages/AdminConversationPage";
import ProductClassification from "./components/ProductClassification";
function App() {
  return (
    <BrowserRouter>
      <ClientLayout>
        <Routes>
          <Route path="/" element={<LandingContent />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />
          <Route path="/admin-login" element={<AuthPage adminOnly />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/conversations/:id" element={<AdminConversationPage />} />
          <Route path="/chat" element={<ChatInterface />} />
          <Route path="/classify" element={<ProductClassification />} />
          <Route path="/abs" element={<ABSComplianceChecker />} />
          <Route path="/escalate" element={<EscalationForm />} />
          <Route path="/workspace" element={<WorkspaceHub />} />
          <Route path="/tkdl" element={<TKDLSearch />} />
          <Route path="/export" element={<ExportWorkflow />} />
          <Route path="/knowledge" element={<KnowledgeBaseView />} />
          <Route path="*" element={<div>Page under development.</div>} />
        </Routes>
      </ClientLayout>
    </BrowserRouter>
  );
}

export default App;
