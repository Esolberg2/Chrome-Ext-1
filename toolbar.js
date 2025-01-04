function injectToolbar() {
  // Check if the toolbar is already injected
  if (!document.getElementById("customToolbar")) {
    // Create a container for the shadow DOM
    const toolbarContainer = document.createElement("div");
    toolbarContainer.id = "customToolbar";
    toolbarContainer.style =
      "width: 100%; position: fixed; top: 0; left: 0; z-index: 10000;";

    // Create a shadow root
    const shadowRoot = toolbarContainer.attachShadow({ mode: "open" });

    // Append the toolbar container to the body
    document.body.insertBefore(toolbarContainer, document.body.firstChild);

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
        // Create a wrapper div for the content
        const toolbarContent = document.createElement("div");
        toolbarContent.innerHTML = html;

        // Append the toolbar content to the shadow DOM
        shadowRoot.appendChild(toolbarContent);

        // Inject the Bootswatch styles into the shadow DOM
        // const styleLink = document.createElement("link");
        // styleLink.rel = "stylesheet";
        // styleLink.href =
        //   "https://cdn.jsdelivr.net/npm/bootswatch@5.3.0/dist/cerulean/bootstrap.min.css";
        // shadowRoot.appendChild(styleLink);

        // Inject additional custom styles
        const style = document.createElement("style");
        style.textContent = `
          /* Custom toolbar styles */
          :host {
            display: block;
            width: 100%;
            background: #337ab7;
            color: white;
          }
          #toolbarContent {
            padding: 1rem;
          }
        `;
        shadowRoot.appendChild(style);

        // Add event listener to the close button in the injected HTML
        const closeButton = toolbarContent.querySelector("#closeToolbarButton");
        if (closeButton) {
          closeButton.addEventListener("click", () => {
            toolbarContainer.remove(); // Remove the toolbar from the DOM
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
