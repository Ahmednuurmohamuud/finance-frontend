import { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AuthContext, AuthProvider } from "./services/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Navbar from "./components/Navbar";
import Banks from "./pages/Banks";
import Transactions from "./pages/Transactions";
import Accounts from "./pages/Accounts";
import Home from "./pages/home";
import VerifyEmail from "./pages/VerifyEmail";
import Budgets from "./pages/Budgets";
import Bills from "./pages/Bills";
import Reports from "./pages/Reports";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import Notifications from "./pages/notification";
import ResetPassword from "./pages/ResetPassword";
import ResetPasswordConfirm from "./pages/ResetPasswordConfirm";
import Categories from "./pages/categories";
import PaidBills from "./pages/PaidBills";
import WaitingForVerification from "./pages/WaitingForVerification"



import { Toaster } from "react-hot-toast"; // ⭐ muhiim ah

import './index.css'; 
import './App.css';   


function Shell({ children }) {
  const { user } = useContext(AuthContext);
  const { pathname } = useLocation();
  const standalone = ["/", "/banks", "/dashboard"].includes(pathname);
  return (
    <div className={user ? "ft-shell ft-workspace" : "ft-shell"}>
      <a className="ft-skip" href="#main-content">Skip to content</a>
      <Navbar key={user?.id || "public"} />
      <main id="main-content" className={standalone ? "ft-main" : user ? "ft-main ft-legacy" : "ft-main ft-auth"}>
        {children}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Shell>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/banks" element={<Banks />} />
              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/transactions"
                element={
                  <PrivateRoute>
                    <Transactions />
                  </PrivateRoute>
                }
              />
              <Route
                path="/accounts"
                element={
                  <PrivateRoute>
                    <Accounts />
                  </PrivateRoute>
                }
              />
              <Route
                path="/budgets"
                element={
                  <PrivateRoute>
                    <Budgets />
                  </PrivateRoute>
                }
              />
              <Route
                path="/recurring"
                element={
                  <PrivateRoute>
                    <Bills />
                  </PrivateRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <PrivateRoute>
                    <Reports />
                  </PrivateRoute>
                }
              />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/reset-password-confirm" element={<ResetPasswordConfirm />} />
              <Route path="/paid-bills" element={<PaidBills />} />
              <Route path="/waiting-for-verification" element={<WaitingForVerification />} />
              <Route
                path="/notifications"
                element={
                  <PrivateRoute>
                    <Notifications />
                  </PrivateRoute>
                }
              />


              <Route
                path="/categories"
                element={
                  <PrivateRoute>
                    <Categories />
                  </PrivateRoute>
                }
              />

                   <Route
                path="/profile"
                element={
                  <PrivateRoute>
                    <Profile />
                  </PrivateRoute>
                }
              />
              
              <Route
                path="/settings"
                element={
                  <PrivateRoute>
                    <Settings />
                  </PrivateRoute>
                }
              />
            </Routes>
        </Shell>
        <Toaster position="top-right" reverseOrder={false} /> {/* ⭐ Halkaan ku dar */}
      </Router>
    </AuthProvider>
  );
}

export default App;
