(function () {
  // Declare the originalStyles variable inside this scope
  let originalStyles = {};

  function injectToolbar() {
    // Check if the toolbar is already injected
    if (!document.getElementById("customToolbar")) {
      // Save the original styles of the page
      saveOriginalStyles();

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

          // Dynamically adjust the page content after the toolbar is rendered
          adjustPageForToolbar(toolbarContainer);

          // Add event listener to the close button in the injected HTML
          const closeButton = toolbarContent.querySelector(
            "#closeToolbarButton"
          );
          if (closeButton) {
            closeButton.addEventListener("click", () => {
              // Remove the toolbar
              toolbarContainer.remove();

              // Restore the original layout
              restorePageLayout();
            });
          }
        })
        .catch((error) => {
          console.error("Error loading toolbar:", error);
        });
    }
  }

  // Adjust the webpage layout based on the toolbar's height
  function adjustPageForToolbar(toolbarContainer) {
    // Wait for the toolbar to fully render
    requestAnimationFrame(() => {
      const toolbarHeight = toolbarContainer.offsetHeight;

      if (toolbarHeight > 0) {
        // Add margin to the body to move the content below the toolbar
        document.body.style.marginTop = `${toolbarHeight}px`;
        document.body.style.height = `calc(100vh - ${toolbarHeight}px)`;
        document.documentElement.style.height = `calc(100vh - ${toolbarHeight}px)`;
        document.body.style.overflow = "auto";
      } else {
        // Retry if the height is not yet available
        setTimeout(() => adjustPageForToolbar(toolbarContainer), 50);
      }
    });
  }

  // Save the original styles of the page
  function saveOriginalStyles() {
    originalStyles = {
      marginTop: document.body.style.marginTop,
      height: document.body.style.height,
      overflow: document.body.style.overflow,
      htmlHeight: document.documentElement.style.height,
    };
  }

  // Restore the original layout when the toolbar is removed
  function restorePageLayout() {
    document.body.style.marginTop = originalStyles.marginTop || "";
    document.body.style.height = originalStyles.height || "";
    document.body.style.overflow = originalStyles.overflow || "";
    document.documentElement.style.height = originalStyles.htmlHeight || "";
  }

  // Run the toolbar injection function
  injectToolbar();
})();
