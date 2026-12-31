import ErrorBoundary from "./components/ErrorBoundary";
import { FirebaseAuthProvider } from "./contexts/FirebaseAuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import ClientPortalPage from "./pages/ClientPortalPage";
import ProgressPlaceholder from "./pages/ProgressPlaceholder";
import { Suspense, lazy, useEffect, useState } from "react";

const PortfolioPage = lazy(() => import("./pages/PortfolioPage"));
const PortfolioAdminPage = lazy(() => import("./pages/PortfolioAdminPage"));

function useHashRoute() {
  const [hashRoute, setHashRoute] = useState(() => window.location.hash.replace(/^#/, ""));

  useEffect(() => {
    const refreshRoute = () => setHashRoute(window.location.hash.replace(/^#/, ""));
    window.addEventListener("hashchange", refreshRoute);
    return () => window.removeEventListener("hashchange", refreshRoute);
  }, []);

  return hashRoute;
}

function App() {
  const hashRoute = useHashRoute();
  const isClientRoute = hashRoute.startsWith("/client") || window.location.pathname.startsWith("/client");
  const isPortfolioAdminRoute = hashRoute === "/portfolio-admin" || hashRoute.startsWith("/portfolio-admin?");
  const isPortfolioRoute =
    hashRoute === "/portfolio" || hashRoute.startsWith("/portfolio/") || hashRoute.startsWith("/portfolio?");
  const isShareRoute = window.location.pathname.startsWith("/progress/");
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        {isPortfolioRoute ? (
          <Suspense fallback={null}>
            <PortfolioPage />
          </Suspense>
        ) : (
          <FirebaseAuthProvider>
            {isPortfolioAdminRoute ? (
              <Suspense fallback={null}>
                <PortfolioAdminPage />
              </Suspense>
            ) : isClientRoute ? (
              <ClientPortalPage />
            ) : isShareRoute ? (
              <ProgressPlaceholder />
            ) : (
              <Home />
            )}
          </FirebaseAuthProvider>
        )}
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
