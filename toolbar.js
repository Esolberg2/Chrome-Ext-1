// // Inject toolbar HTML and CSS into the page
// function injectToolbar() {
//   // Check if toolbar is already injected
//   if (!document.getElementById("customToolbar")) {
//     // Create toolbar container
//     const toolbar = document.createElement("div");
//     toolbar.id = "customToolbar";

//     // Toolbar content with input and button
//     toolbar.innerHTML = `
//         <div id="toolbarContent" class="d-flex align-items-center justify-content-between px-3" style="width: 100vw; background-color: #333; color: white; height: 50px;">
//           <input type="text" class="form-control me-2" placeholder="Search here..." style="width: 200px; max-width: 30%;">
//           <button id="closeToolbarButton" class="btn btn-danger btn-sm">Close</button>
//         </div>
//       `;

//     // Append the toolbar to the body
//     document.body.prepend(toolbar);

//     // Inject CSS to ensure toolbar is styled correctly
//     const style = document.createElement("style");
//     style.innerHTML = `
//         #customToolbar {
//           position: fixed;
//           top: 0;
//           left: 0;
//           z-index: 10000;
//           box-shadow: 0px 2px 5px rgba(0, 0, 0, 0.3);
//         }
//       `;
//     document.head.appendChild(style);

//     // Close button functionality
//     document
//       .getElementById("closeToolbarButton")
//       .addEventListener("click", () => {
//         toolbar.remove();
//       });
//   }
// }

// Inject toolbar HTML into the page
function injectToolbar() {
  // Check if toolbar iframe is already injected
  if (!document.getElementById("customToolbarFrame")) {
    // Create iframe container for the toolbar
    const iframe = document.createElement("iframe");
    iframe.id = "customToolbarFrame";
    iframe.style =
      "width: 100vw; height: 50px; position: fixed; top: 0; left: 0; z-index: 10000; border: none;";

    // Load the toolbar HTML from the extension
    iframe.src = chrome.runtime.getURL("toolbar.html");

    // Append the iframe to the body
    document.body.prepend(iframe);
  }
}

// Run the toolbar injection when the page loads
injectToolbar();
