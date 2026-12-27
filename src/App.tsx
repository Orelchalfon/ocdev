import { LanguageContextProvider, ThemeContextProvider } from "./contexts";
import AppRoutes from "./router";
import { initAnalytics } from "./utils/Analytics/analytics";

initAnalytics();

const App = () => (
  <ThemeContextProvider>
    <LanguageContextProvider>
      <AppRoutes />
    </LanguageContextProvider>
  </ThemeContextProvider>
);

export default App;
