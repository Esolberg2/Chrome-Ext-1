// Inject toolbar HTML and CSS into the page
function injectToolbar() {
  // Create toolbar container
  const toolbar = document.createElement("div");
  toolbar.id = "customToolbar";

  // Toolbar content
  toolbar.innerHTML = `
    <div id="toolbarContent">
      <span id="toolbarText">Welcome to the Custom Toolbar!</span>
      <button id="closeToolbarButton">Close</button>
    </div>
  `;

  // Append the toolbar to the body
  document.body.prepend(toolbar);

  // Inject CSS
  const style = document.createElement("style");
  style.innerHTML = `
    #customToolbar {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 50px;
      background-color: #333;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      z-index: 10000;
      box-shadow: 0px 2px 5px rgba(0, 0, 0, 0.3);
    }
    #toolbarText {
      font-size: 16px;
      color: white;
    }
    #closeToolbarButton {
      background-color: #ff5555;
      color: white;
      border: none;
      padding: 8px 12px;
      cursor: pointer;
      border-radius: 3px;
    }
  `;
  document.head.appendChild(style);

  // Close button functionality
  document
    .getElementById("closeToolbarButton")
    .addEventListener("click", () => {
      toolbar.remove();
    });
}

// Run the toolbar injection when the page loads
injectToolbar();
