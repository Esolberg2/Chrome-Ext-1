(function () {
  // Store original page state
  let originalStyles = {};
  let scrollPosition = 0;
  let toolbarHeight = 0;

  function injectToolbar() {
    // Check if toolbar already exists
    if (document.getElementById("customToolbar")) {
      console.log("Toolbar already injected");
      return;
    }

    // Save current scroll position and styles
    scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
    saveOriginalStyles();

    // Create toolbar container with Shadow DOM
    const toolbarContainer = document.createElement("div");
    toolbarContainer.id = "customToolbar";
    
    // Use a wrapper approach that's less invasive
    toolbarContainer.style.cssText = `
      position: sticky;
      top: 0;
      left: 0;
      right: 0;
      z-index: 9999;
      width: 100%;
      height: auto;
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    `;

    // Create shadow root for style isolation
    const shadowRoot = toolbarContainer.attachShadow({ mode: "open" });

    // Insert toolbar at the very beginning of body
    if (document.body.firstChild) {
      document.body.insertBefore(toolbarContainer, document.body.firstChild);
    } else {
      document.body.appendChild(toolbarContainer);
    }

    // Load toolbar HTML
    fetch(chrome.runtime.getURL("toolbar.html"))
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load toolbar.html: ${response.statusText}`);
        }
        return response.text();
      })
      .then((html) => {
        // Create wrapper for toolbar content
        const wrapper = document.createElement("div");
        wrapper.innerHTML = html;
        
        // Add Zillow-matching styles
        const style = document.createElement("style");
        style.textContent = `
          :host {
            display: block;
            width: 100%;
            font-family: "Open Sans", Gotham, gotham, Tahoma, Geneva, sans-serif;
          }
          
          #toolbarContent {
            background: linear-gradient(to bottom, #006AFF, #0058D6);
            color: white;
            padding: 1rem;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          
          button {
            font-family: inherit;
            transition: all 0.2s ease;
            border-radius: 8px;
            font-weight: 500;
          }
          
          button:hover {
            transform: translateY(-1px);
            box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          }
          
          #closeToolbarButton {
            background: #fff;
            color: #006AFF;
            border: 2px solid #006AFF;
          }
          
          #closeToolbarButton:hover {
            background: #f7f7f7;
          }
          
          input, select {
            transition: border-color 0.2s ease;
          }
          
          input:focus, select:focus {
            outline: none;
            border-color: #006AFF;
            box-shadow: 0 0 0 3px rgba(0, 106, 255, 0.1);
          }
        `;
        
        shadowRoot.appendChild(style);
        shadowRoot.appendChild(wrapper);

        // Setup event listeners after content is loaded
        setupEventListeners(shadowRoot, toolbarContainer);
        
        // Adjust page with safer method
        adjustPageSafely(toolbarContainer);
      })
      .catch((error) => {
        console.error("Error loading toolbar:", error);
        toolbarContainer.remove();
      });
  }

  function adjustPageSafely(toolbarContainer) {
    // Use requestAnimationFrame for smoother adjustment
    requestAnimationFrame(() => {
      toolbarHeight = toolbarContainer.offsetHeight;
      
      if (toolbarHeight > 0) {
        // Create a spacer element instead of modifying body directly
        const spacer = document.createElement("div");
        spacer.id = "customToolbarSpacer";
        spacer.style.cssText = `
          height: ${toolbarHeight}px;
          width: 100%;
          pointer-events: none;
          position: relative;
          z-index: -1;
        `;
        
        // Insert spacer after toolbar
        toolbarContainer.insertAdjacentElement('afterend', spacer);
        
        // Maintain scroll position
        window.scrollTo(0, scrollPosition + toolbarHeight);
        
        // Watch for Zillow's dynamic content changes
        observePageChanges();
      } else {
        // Retry if height not yet calculated
        setTimeout(() => adjustPageSafely(toolbarContainer), 50);
      }
    });
  }

  function observePageChanges() {
    // Monitor for Zillow's dynamic content updates
    const observer = new MutationObserver((mutations) => {
      // Check if Zillow's main content containers are being modified
      const hasSignificantChange = mutations.some(mutation => {
        const target = mutation.target;
        return target.classList && (
          target.classList.contains('search-page-container') ||
          target.classList.contains('map-container') ||
          target.classList.contains('list-container')
        );
      });
      
      if (hasSignificantChange) {
        // Ensure our spacer is still in place
        const spacer = document.getElementById('customToolbarSpacer');
        const toolbar = document.getElementById('customToolbar');
        if (toolbar && !spacer) {
          adjustPageSafely(toolbar);
        }
      }
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: false
    });
    
    // Store observer reference for cleanup
    window.customToolbarObserver = observer;
  }

  function saveOriginalStyles() {
    // Save minimal set of original styles
    originalStyles = {
      bodyPaddingTop: document.body.style.paddingTop || '',
      htmlScrollBehavior: document.documentElement.style.scrollBehavior || ''
    };
  }

  function restorePageLayout() {
    // Remove spacer
    const spacer = document.getElementById('customToolbarSpacer');
    if (spacer) {
      spacer.remove();
    }
    
    // Restore original styles
    document.body.style.paddingTop = originalStyles.bodyPaddingTop;
    document.documentElement.style.scrollBehavior = originalStyles.htmlScrollBehavior;
    
    // Adjust scroll position
    if (scrollPosition > 0) {
      window.scrollTo(0, Math.max(0, scrollPosition - toolbarHeight));
    }
    
    // Clean up observer
    if (window.customToolbarObserver) {
      window.customToolbarObserver.disconnect();
      delete window.customToolbarObserver;
    }
  }

  function setupEventListeners(shadowRoot, toolbarContainer) {
    // Close button handler
    const closeButton = shadowRoot.querySelector("#closeToolbarButton");
    if (closeButton) {
      closeButton.addEventListener("click", () => {
        toolbarContainer.remove();
        restorePageLayout();
      });
    }

    // Draw polygon button handler
    const drawButton = shadowRoot.querySelector("#drawPolygonButton");
    if (drawButton) {
      drawButton.addEventListener("click", () => {
        // For now, just log - integration with Zillow maps needs more work
        console.log("Draw polygon clicked - Zillow integration pending");
        // TODO: Implement Zillow-specific region drawing
        tryZillowIntegration();
      });
    }

    // Search form handler
    const searchForm = shadowRoot.querySelector("form");
    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        handleTravelTimeSearch(shadowRoot);
      });
    }
  }

  function handleTravelTimeSearch(shadowRoot) {
    const destination = shadowRoot.querySelector("#destination").value;
    const travelTime = shadowRoot.querySelector("#travelTime").value;
    const arrivalTime = shadowRoot.querySelector("#arrivalTime").value;
    
    if (!destination) {
      alert("Please enter a destination");
      return;
    }
    
    console.log("Travel time search:", { destination, travelTime, arrivalTime });
    // TODO: Implement actual travel time search
    // This would integrate with mapping APIs and Zillow's search
  }

  function tryZillowIntegration() {
    // Try to detect Zillow's map implementation
    // Zillow uses different map providers on different pages
    
    // Check for Mapbox (used on some Zillow pages)
    if (window.mapboxgl && document.querySelector('.mapboxgl-map')) {
      console.log("Detected Mapbox implementation");
      // TODO: Implement Mapbox polygon drawing
      return;
    }
    
    // Check for Google Maps (used on other Zillow pages)
    if (window.google && window.google.maps) {
      console.log("Detected Google Maps implementation");
      // TODO: Implement Google Maps polygon drawing
      return;
    }
    
    console.warn("Could not detect map implementation");
  }

  // Initialize toolbar injection
  injectToolbar();
})();