
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import CookieConsent from "./components/CookieConsent";

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <CookieConsent />
    </BrowserRouter>
  );
}

export default App;
