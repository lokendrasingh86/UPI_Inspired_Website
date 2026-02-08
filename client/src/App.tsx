import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import AuthPage from "@/pages/AuthPage";
import Signup from "@/pages/Signup";
import Signin from "@/pages/Signin";
import Dashboard from "@/pages/Dashboard";
import BankAdminDashboard from "@/pages/BankAdminDashboard";
import DebugAuth from "@/pages/DebugAuth";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/auth" replace />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/signup" element={<Signup />} />
          <Route path="/auth/signin" element={<Signin />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/bank-admin" element={<BankAdminDashboard />} />
          <Route path="/debug" element={<DebugAuth />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
