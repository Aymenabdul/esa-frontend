import React, { useEffect } from "react";

// Ensure the Google Translate script is not loaded multiple times.
let isScriptLoaded = false;

const GoogleTranslateWidget = () => {
  useEffect(() => {
    // Function to programmatically select Tamil as the target language.
    const setLanguageToTamil = () => {
      const selectElement = document.querySelector(".goog-te-combo");
      if (selectElement) {
        // If the dropdown exists, set the value to Tamil ('ta') and trigger the change event.
        selectElement.value = "ta";
        selectElement.dispatchEvent(new Event("change"));
        // We can stop checking once it's set.
        return true;
      }
      // If the dropdown is not yet available, return false.
      return false;
    };

    // This function will be called by the Google Translate script.
    // It's responsible for initializing the widget and then setting the language.
    const initializeWidgetAndSetLanguage = () => {
      // Initialize the Google Translate widget.
      new window.google.translate.TranslateElement(
        {
          // We've removed the pageLanguage property. This tells the widget to
          // auto-detect the page's language and allows our code to set the
          // target language immediately without a jarring flicker.
          includedLanguages: "ta,en", // Languages available in the dropdown.
          layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
        },
        "google_translate_element"
      );

      // We use a simple loop with a timeout to wait for the dropdown to appear.
      // This is necessary because the widget loads asynchronously.
      const maxAttempts = 10;
      let attemptCount = 0;
      const interval = setInterval(() => {
        if (setLanguageToTamil() || attemptCount >= maxAttempts) {
          clearInterval(interval);
        }
        attemptCount++;
      }, 500); // Check every 500ms.
    };

    // Attach our initialization function to the window object so the script can find it.
    window.googleTranslateElementInit = initializeWidgetAndSetLanguage;

    // Load the Google Translate script only once.
    if (!isScriptLoaded) {
      const script = document.createElement("script");
      script.type = "text/javascript";
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
      isScriptLoaded = true;
    }

  }, []); // Empty dependency array means this effect runs once on mount.

  return (
    <div className="p-2">
      <div id="google_translate_element"></div>
    </div>
  );
};

export default GoogleTranslateWidget;