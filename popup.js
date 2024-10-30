// Wait for the DOM to be fully loaded
document.addEventListener("DOMContentLoaded", () => {
  // When the button is clicked, inject the toolbar into the current page
  document.getElementById("showToolbarButton").addEventListener("click", () => {
    // Query the current active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      // Check if we got a valid tab
      if (tabs.length > 0) {
        chrome.scripting.executeScript(
          {
            target: { tabId: tabs[0].id },
            files: ["toolbar.js"], // Inject the toolbar.js script
          },
          () => {
            if (chrome.runtime.lastError) {
              console.error(
                "Error executing script: ",
                chrome.runtime.lastError
              );
            }
          }
        );
      } else {
        console.error("No active tab found.");
      }
    });
  });
});
