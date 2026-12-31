import ErrorBoundary from "./components/ErrorBoundary";
import { FirebaseAuthProvider } from "./contexts/FirebaseAuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { isShellRoute, mapLegacyHashToHub } from "./lib/siteNav";
import Home from "./pages/Home";
import ClientPortalPage from "./pages/ClientPortalPage";
import HubPage from "./pages/HubPage";
import ProgressPlaceholder from "./pages/ProgressPlaceholder";
import { Suspense, lazy, useEffect, useRef, useState } from "react";

const PortfolioPage = lazy(() => import("./pages/PortfolioPage"));
const PortfolioAdminPage = lazy(() => import("./pages/PortfolioAdminPage"));

function useHashRoute() {
  const [hashRoute, setHashRoute] = useState(() => window.location.hash.replace(/^#/, ""));
  const previousRouteRef = useRef(hashRoute);

  useEffect(() => {
    const refreshRoute = () => {
      const nextRoute = window.location.hash.replace(/^#/, "");
      // 整理介面（根路由／#/hub）內的既有頁面元件用舊 hash 跳轉時（漂浮「委」按鈕、
      // 管理頁頂欄按鈕、進度查詢等），對應回整理頁子路由留在整理頁內切換。
      // 從整理頁外進來的公開連結不受影響，訪客畫面不變。
      if (isShellRoute(previousRouteRef.current) && !isShellRoute(nextRoute)) {
        const hubRoute = mapLegacyHashToHub(nextRoute);
        if (hubRoute) {
          previousRouteRef.current = hubRoute;
          window.history.replaceState(null, "", `#${hubRoute}`);
          setHashRoute(hubRoute);
          return;
        }
      }
      previousRouteRef.current = nextRoute;
      setHashRoute(nextRoute);
    };
    window.addEventListener("hashchange", refreshRoute);
    return () => window.removeEventListener("hashchange", refreshRoute);
  }, []);

  return hashRoute;
}

function App() {
  const hashRoute = useHashRoute();
  const isShell = isShellRoute(hashRoute);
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
            {isShell && !isShareRoute ? (
              <HubPage hashRoute={hashRoute} />
            ) : isPortfolioAdminRoute ? (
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
