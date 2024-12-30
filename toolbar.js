function injectToolbar() {
  // Check if toolbar is already injected
  if (!document.getElementById("customToolbar")) {
    // Create toolbar container
    const toolbar = document.createElement("div");
    toolbar.id = "customToolbar";
    toolbar.style = "background: gray; width: 100%;"; // Optional: set a width

    // Fetch the toolbar HTML content from toolbar.html
    fetch(chrome.runtime.getURL("toolbar.html"))
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Failed to load toolbar.html: ${response.statusText}`
          );
        }
        return response.text();
      })
      .then((html) => {
        // Inject the HTML content into the toolbar
        toolbar.innerHTML = html;

        // Append the toolbar to the body
        document.body.insertBefore(toolbar, document.body.firstChild); // Insert at the top

        // Inject inline CSS to ensure toolbar is styled correctly
        const style = document.createElement("style");
        style.innerHTML = `
          #customToolbar {
            background: gray; /* Example background */
            width: 100%; /* Full width */
            box-shadow: 0px 2px 5px rgba(0, 0, 0, 0.3); /* Optional styling */
            padding: 1rem; /* Optional padding */
          }
        `;
        document.head.appendChild(style);

        // Add event listener to the close button in the injected HTML
        const closeButton = toolbar.querySelector("#closeToolbarButton");
        if (closeButton) {
          closeButton.addEventListener("click", () => {
            toolbar.remove(); // Remove the toolbar from the DOM
          });
        }
      })
      .catch((error) => {
        console.error("Error loading toolbar:", error);
      });
  }
}

// Run the toolbar injection function
injectToolbar();
