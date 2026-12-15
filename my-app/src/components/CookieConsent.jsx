import { useState } from "react";

const COOKIE_CONSENT_KEY = "njala_cookie_consent";

const CookieConsent = () => {
  const [visible, setVisible] = useState(
    () => localStorage.getItem(COOKIE_CONSENT_KEY) === null
  );

  const saveConsent = (value) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, value);
    setVisible(false);
  };

  if (!visible) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-4 shadow-2xl sm:flex sm:items-center sm:justify-between sm:gap-5">
      <p className="text-sm leading-6 text-slate-600">
        This website uses essential cookies to keep you signed in and remember cookie preferences.
      </p>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <button
          type="button"
          onClick={() => saveConsent("declined")}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700"
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => saveConsent("accepted")}
          className="rounded-lg bg-[#102a43] px-4 py-2 text-sm font-bold text-white"
        >
          Accept
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;
