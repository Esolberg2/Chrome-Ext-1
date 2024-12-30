// Listen for the extension icon click
chrome.action.onClicked.addListener((tab) => {
  // Inject the toolbar script into the current tab
  chrome.scripting.executeScript(
    {
      target: { tabId: tab.id },
      files: ["toolbar.js"],
    },
    () => {
      if (chrome.runtime.lastError) {
        console.error("Error injecting toolbar:", chrome.runtime.lastError);
      }
    }
  );
});
