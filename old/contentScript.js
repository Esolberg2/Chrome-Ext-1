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

  // button functionality
  document
    .getElementById("drawPolygonButton")
    .addEventListener("click", drawPolygonOnMap);
  document
    .getElementById("closeToolbarButton")
    .addEventListener("click", () => {
      toolbar.remove();
    });
}

function drawPolygonOnMap() {
  console.log("Attempting to draw polygon...");

  if (
    window._sharedMapInstanceCache &&
    window._sharedMapInstanceCache.loadFinished
  ) {
    console.log("Google Maps instance found.");

    const mapInstance = window._sharedMapInstanceCache.instances[0]; // First map instance
    if (!mapInstance) {
      console.error("No valid map instance detected.");
      return;
    }

    const polygonCoords = [
      { lat: 42.685668, lng: -72.19827 }, // Example area
      { lat: 42.655814, lng: -71.431658 },
      { lat: 42.635159, lng: -71.412343 },
      { lat: 42.62, lng: -71.5 },
      { lat: 42.685668, lng: -72.19827 }, // Closing the shape
    ];

    const polygon = new google.maps.Polygon({
      paths: polygonCoords,
      strokeColor: "#FF0000",
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: "#FF0000",
      fillOpacity: 0.35,
    });

    polygon.setMap(mapInstance);
    console.log("Polygon added to Zillow's map.");
  } else {
    console.warn("Google Maps is not yet fully loaded. Retrying...");
    setTimeout(drawPolygonOnMap, 500); // Retry after 500ms
  }
}
// Run the toolbar injection when the page loads
injectToolbar();
