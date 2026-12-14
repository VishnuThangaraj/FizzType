import { lazy, Suspense, useEffect, useState, type CSSProperties } from "react";
import {
  Link,
  Outlet,
  Route,
  Routes,
  useSearchParams,
} from "react-router-dom";
import Navbar from "./shared/components/layout/navbar/Navbar";
import Footer from "./shared/components/layout/footer/Footer";
import {
  CommandLineProvider,
  useCommandLine,
  useTheme,
} from "./shared/context";
import { CommandLineModal } from "./shared/components/ui/modal/CommandLineModal";
import { ShareTestSettingsModal } from "./modules/typing/components/modals/ShareTestSettingsModal";
import {
  decodeTestSettings,
  payloadToConfigPatch,
} from "./modules/typing/url-actions";
import useTyping from "./modules/typing/hooks/use-typing";

const Typing = lazy(() => import("./modules/typing/pages/Typing"));
const PrivacyPolicy = lazy(() => import("./modules/legal/pages/PrivacyPolicy"));
const Security = lazy(() => import("./modules/legal/pages/Security"));
const TermsOfService = lazy(
  () => import("./modules/legal/pages/TermsOfService"),
);
const NotFoundPage = lazy(() => import("./shared/pages/NotFoundPage"));

interface StyleElementProps {
  elementStyle?: CSSProperties;
}

const RoutePlaceholder = ({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) => (
  <main className="flex-1 flex flex-col items-center justify-center text-center py-16 px-4 font-mono">
    <h1
      className="text-2xl font-medium mb-2"
      style={{ color: "var(--text-color, #d1d0c5)" }}
    >
      {title}
    </h1>
    <p className="text-sm mb-6" style={{ color: "var(--sub-color, #646669)" }}>
      {detail}
    </p>
    <Link
      to="/"
      className="px-4 py-2 rounded-lg text-sm font-medium"
      style={{
        backgroundColor: "var(--main-color, #e2b714)",
        color: "var(--bg-color, #323437)",
      }}
    >
      Back to test
    </Link>
  </main>
);

const UrlTestSettingsSync = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { updateConfig, setCustomText } = useTyping();
  const [warning, setWarning] = useState<string | null>(null);

  const encodedSettings = searchParams.get("testSettings");

  useEffect(() => {
    if (!encodedSettings) return;

    const decoded = decodeTestSettings(encodedSettings);
    if (decoded.ok) {
      const { patch, customText } = payloadToConfigPatch(decoded.data);
      if (customText) {
        setCustomText(customText);
      }
      if (Object.keys(patch).length > 0) {
        updateConfig(patch);
      }
    } else {
      queueMicrotask(() => setWarning(decoded.error));
    }

    const next = new URLSearchParams(searchParams);
    next.delete("testSettings");
    next.delete("customTheme");
    setSearchParams(next, { replace: true });
  }, [encodedSettings, searchParams, setSearchParams, setCustomText, updateConfig]);

  if (!warning) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 right-4 z-50 rounded-lg px-4 py-2 text-xs font-mono shadow-lg border flex items-center gap-3"
      style={{
        backgroundColor: "var(--sub-alt-color, #2c2e31)",
        borderColor: "var(--error-color, #ca4754)",
        color: "var(--error-color, #ca4754)",
      }}
    >
      <span>{warning}</span>
      <button
        type="button"
        onClick={() => setWarning(null)}
        className="cursor-pointer underline"
      >
        dismiss
      </button>
    </div>
  );
};

const CommandLineSharePortal = () => {
  const { shareModalOpen, closeShareModal } = useCommandLine();
  return (
    <ShareTestSettingsModal
      open={shareModalOpen}
      onClose={closeShareModal}
    />
  );
};

// Layout with Navbar and Footer
const MainLayout = ({ elementStyle }: StyleElementProps) => {
  const { isTypingStarted } = useTyping();

  return (
    <div
      className="min-h-screen flex flex-col justify-between px-[10%] py-[2%] transition-colors duration-200"
      style={elementStyle}
    >
      <Navbar />
      <div key="content-holder" className="flex-1 flex flex-col">
        <Outlet />
      </div>
      <div
        className={`w-full transition-opacity duration-200 ${
          isTypingStarted ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <Footer />
      </div>
    </div>
  );
};

// Layout without Navbar and Footer (for legal, auth, and future standalone pages)
const PlainLayout = ({ elementStyle }: StyleElementProps) => {
  return (
    <div
      className="min-h-screen px-[10%] py-[2%] transition-colors duration-200"
      style={elementStyle}
    >
      <Outlet />
    </div>
  );
};

const App = () => {
  const { background, primary } = useTheme();

  const elementStyle: CSSProperties = {
    backgroundColor: background,
    color: primary,
  };

  return (
    <CommandLineProvider>
      <UrlTestSettingsSync />
      <Suspense fallback={null}>
        <Routes>
          {/* Pages WITH Navbar and Footer */}
          <Route element={<MainLayout elementStyle={elementStyle} />}>
            <Route path="/" element={<Typing />} />
            <Route
              path="/settings"
              element={
                <RoutePlaceholder
                  title="Settings"
                  detail="Full settings and theme customization will be completed in Phase 6."
                />
              }
            />
            <Route
              path="/leaderboards"
              element={
                <RoutePlaceholder
                  title="Leaderboards"
                  detail="Global and daily XP leaderboards will be completed in Phase 9."
                />
              }
            />
            <Route
              path="/about"
              element={
                <RoutePlaceholder
                  title="About FizzType"
                  detail="Platform overview and aggregate stats will be completed in Phase 11."
                />
              }
            />
            <Route
              path="/login"
              element={
                <RoutePlaceholder
                  title="Sign in"
                  detail="Authentication and account sign-in will be completed in Phase 7."
                />
              }
            />
            <Route
              path="/account"
              element={
                <RoutePlaceholder
                  title="Account"
                  detail="User profile, stats, and history will be completed in Phase 8."
                />
              }
            />
            <Route
              path="/profile/:username"
              element={
                <RoutePlaceholder
                  title="Public Profile"
                  detail="Public profiles will be completed in Phase 10."
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Pages WITHOUT Navbar and Footer */}
          <Route element={<PlainLayout elementStyle={elementStyle} />}>
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/security-policy" element={<Security />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
          </Route>
        </Routes>
      </Suspense>
      <CommandLineModal />
      <CommandLineSharePortal />
    </CommandLineProvider>
  );
};

export default App;
