import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { Dashboard } from "./pages/Dashboard";
import { Products } from "./pages/Products";
import { ProductFeed } from "./pages/ProductFeed";
import { ProductDetail } from "./pages/ProductDetail";
import { Reviews } from "./pages/Reviews";
import { CustomerCases } from "./pages/CustomerCases";
import { CaseDetail } from "./pages/CaseDetail";
import { Issues } from "./pages/Issues";
import { IssueDetail } from "./pages/IssueDetail";
import { AgentWorkflow } from "./pages/AgentWorkflow";

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/feed" element={<ProductFeed />} />
          <Route path="/feed/:id" element={<ProductDetail />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/my-reviews" element={<Reviews />} />
          <Route path="/cases" element={<CustomerCases />} />
          <Route path="/cases/:id" element={<CaseDetail />} />
          <Route path="/issues" element={<Issues />} />
          <Route path="/issues/:id" element={<IssueDetail />} />
          <Route path="/workflow" element={<AgentWorkflow />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
