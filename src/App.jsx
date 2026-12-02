import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import HomePage from "./pages/HomePage.jsx";
import PortfolioPreloader from "./components/PortfolioPreloader.jsx";

const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioPreloader />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/admin/*"
            element={
              <Suspense
                fallback={
                  <div className="site-shell page-status" role="status">
                    <div className="loader-ring" aria-hidden="true" />
                    <p>Loading admin panel...</p>
                  </div>
                }
              >
                <AdminPage />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
