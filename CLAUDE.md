# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Extension Overview

This Chrome Extension (Manifest V3) transforms Zillow's "draw custom region" feature into an isochrone-based commute time filter. Users can enter a destination address and maximum commute time, and the extension will:
1. Generate an isochrone polygon (area reachable within specified time) using a third-party API
2. Send this polygon to Zillow's SaveCustomRegion GraphQL endpoint
3. Filter property search results to only show homes within the commute area

The extension uses Shadow DOM for style isolation to prevent breaking Zillow's functionality.

## Key Architecture Decisions

### Shadow DOM Isolation
The extension uses Shadow DOM (`attachShadow({ mode: "open" })`) in toolbar.js to ensure complete style isolation from the host page. This prevents:
- CSS conflicts between the toolbar and the host website (especially Zillow)
- The host website's styles from affecting the toolbar appearance
- The toolbar from inadvertently breaking the host page's layout

### Page Layout Preservation
The extension implements a careful state management system:
- **Original styles are saved** before toolbar injection (saveOriginalStyles function)
- **Page layout is adjusted** dynamically based on toolbar height (adjustPageForToolbar)
- **Full restoration** occurs when toolbar is closed (restorePageLayout)
- Uses `requestAnimationFrame` and dynamic height calculations to ensure smooth transitions

### Communication Pattern
The extension uses message passing for cross-context communication:
- Background service worker (background.js) handles extension icon clicks
- Content script (toolbar.js) is injected via `chrome.scripting.executeScript`
- PostMessage API is used for communication between the toolbar and the page context
- This pattern avoids direct DOM manipulation of critical page elements

## Critical Safety Requirements

### Never Modify These Zillow Elements
- Map container elements
- Search result listings
- Navigation components
- Form submission handlers
- Existing event listeners

### Style Isolation Rules
1. All toolbar styles must be contained within Shadow DOM
2. Only modify document.body styles for spacing (marginTop, height)
3. Save and restore all original styles when toolbar is removed
4. Never use !important flags in injected styles
5. Avoid z-index values that might conflict with Zillow's modal dialogs (keep below 10000)

## Development Commands

```bash
# Load extension in Chrome
1. Open chrome://extensions/
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the project directory

# Test the extension
1. Navigate to zillow.com
2. Click the extension icon in Chrome toolbar
3. Verify toolbar appears without breaking the page
4. Test the close button restores original layout

# Debug issues
- Open Chrome DevTools Console to check for errors
- Check Shadow DOM in Elements panel: #customToolbar > #shadow-root
- Monitor message passing in Console with filter: "message"
```

## File Structure and Responsibilities

- **manifest.json**: Extension configuration, permissions (activeTab, scripting), web accessible resources
- **background.js**: Service worker that listens for extension icon clicks and injects toolbar.js
- **toolbar.js**: Main content script with enhanced safety features including spacer-based layout adjustment, MutationObserver for dynamic content, and scroll position preservation
- **toolbar.html**: Toolbar UI with Zillow-matching styles and travel time search form
- **popup.js**: Alternative popup-based toolbar trigger (currently unused in main flow)
- **old/**: Contains previous implementations for reference:
  - **contentScript.js**: Original direct DOM injection approach
  - **popup.html**: Original popup interface
  - **toolbar-original.js**: Previous Shadow DOM implementation with direct body style modification
  - **toolbar-original.html**: Previous toolbar UI with generic styling

## Zillow Integration Approach

### Isochrone-Based Custom Region Implementation
The extension integrates with Zillow's custom region feature by:
1. **User Input**: Capture destination address, travel time, and transport mode from toolbar
2. **Isochrone Generation**: Call third-party API (TravelTime/Mapbox/HERE) to generate polygon
3. **Polygon Processing**: Format coordinates as pipe-delimited string (lat,lng|lat,lng|...)
4. **Zillow Integration**: Send to SaveCustomRegion GraphQL endpoint at `https://www.zillow.com/zg-graph?operationName=SaveCustomRegion`
5. **Search Update**: Receive customRegionId and update URL/search results

### API Call Format
```javascript
// SaveCustomRegion mutation
{
  "operationName": "SaveCustomRegion",
  "variables": {
    "customRegionToSave": {
      "convertToWkt": true,
      "polygon": "lat1,lng1|lat2,lng2|lat3,lng3|..." // Pipe-delimited coordinates
    }
  },
  "query": "mutation SaveCustomRegion($customRegionToSave: SaveCustomRegionInput!) {
    saveCustomRegion(customRegionToSave: $customRegionToSave) {
      polygon
      customRegionId
    }
  }"
}
```

### Implementation Status
- ✅ Toolbar UI with travel time inputs
- ✅ Safe page injection without breaking Zillow
- ⏳ Isochrone API integration (not yet implemented)
- ⏳ Polygon formatting and submission (not yet implemented)
- ⏳ URL update with customRegionId (not yet implemented)

## Testing Checklist

Before any changes:
1. ✓ Toolbar appears without shifting Zillow's content unexpectedly
2. ✓ All Zillow functionality remains intact (search, filters, map interactions)
3. ✓ Closing toolbar fully restores original page state
4. ✓ No console errors on toolbar injection/removal
5. ✓ Toolbar styles don't leak to host page
6. ✓ Works on different Zillow pages (home search, property details)

## Implementation Roadmap

### Phase 1: Core Isochrone Integration (MVP)
1. **Isochrone API Setup**
   - Choose provider (TravelTime/Mapbox/HERE/OpenRouteService)
   - Implement API key management in background script
   - Create isochrone generation service

2. **Polygon Processing**
   - Convert API response to Zillow's pipe-delimited format (lat,lng|lat,lng|...)
   - Implement polygon simplification using Visvalingam-Whyatt algorithm (primary choice)
   - Limit to ~500 points with 4 decimal precision (7 chars per coordinate)
   - Validate polygon closure and formatting

3. **Zillow SaveCustomRegion Integration**
   - Send formatted polygon to GraphQL endpoint
   - Handle customRegionId response
   - Update search URL with new region ID

### Phase 2: Enhanced Features
1. **Caching Layer**
   - Store isochrone results in IndexedDB
   - Implement cache invalidation strategy
   - Reduce API costs through reuse

2. **Multi-Modal Transport**
   - Support driving, transit, walking, cycling
   - Time-of-day considerations (rush hour)
   - Combined mode polygons

3. **Visual Enhancements**
   - Preview isochrone before applying
   - Allow polygon editing after generation
   - Show travel time heat map overlay

### Phase 3: Smart Features
1. **User Preferences**
   - Save frequent destinations
   - Remember preferred travel modes
   - Suggest optimal commute times

2. **Advanced Filtering**
   - Combine multiple isochrones (partner commutes)
   - Exclude areas (avoid certain neighborhoods)
   - School district overlays

## Technical Considerations

### API Key Security
- Store keys in background script only
- Never expose to content scripts or DOM
- Implement request proxying through background

### Performance Optimization
- Debounce user input (500ms delay)
- Implement request queuing
- Progressive polygon loading for large areas

### Error Handling
- Graceful degradation if APIs unavailable
- User-friendly error messages
- Fallback to manual drawing option

### Polygon Complexity Management

#### Coordinate Format Requirements
- **Format**: `lat,lng|lat,lng|lat,lng|...` (pipe-delimited)
- **Precision**: 4 decimal places (e.g., `42.8045,-70.6180`)
- **Max points**: ~550 coordinate pairs (from testing)
- **Character limit**: 7 characters per coordinate value
- **Closure**: Last point must equal first point

#### Simplification Algorithm Options

1. **Visvalingam-Whyatt** (PRIMARY CHOICE)
   - Best for smooth, natural isochrone boundaries
   - Removes points based on triangle area calculation
   - Preserves overall shape better for curves
   - Library: `simplify-geojson` or `visvalingam` npm package
   - Complexity: O(n log n)

2. **Douglas-Peucker** (Fallback option)
   - Industry standard for GIS applications
   - Excellent for preserving sharp features and corners
   - May create less natural boundaries for isochrones
   - Library: `simplify-js` or `@turf/simplify`
   - Complexity: O(n²) worst case, O(n log n) average

3. **Radial Distance** (For circular isochrones)
   - Fast sampling based on angular sectors
   - Good for roughly circular travel areas
   - Very predictable output size
   - Custom implementation needed
   - Complexity: O(n)

4. **Grid-Based Sampling** (Fast approximation)
   - Removes clustered points using grid cells
   - Extremely fast but less accurate
   - May create jagged edges
   - Complexity: O(n)

5. **Convex Hull** (Emergency fallback)
   - Maximum simplification to convex shape
   - Loses all concave features
   - Guarantees valid, simple polygon
   - Library: `convex-hull` or `@turf/convex`
   - Complexity: O(n log n)

#### Implementation Strategy
```javascript
// Primary approach using Visvalingam-Whyatt
const maxPoints = 500;  // Conservative limit
const precision = 4;    // Decimal places

// Step 1: Simplify with Visvalingam-Whyatt
let simplified = visvalingamWhyatt(isochrone, maxPoints);

// Step 2: Reduce precision
simplified = simplified.map(([lng, lat]) => 
  `${lat.toFixed(precision)},${lng.toFixed(precision)}`
);

// Step 3: Ensure closure
if (simplified[0] !== simplified[simplified.length - 1]) {
  simplified.push(simplified[0]);
}

// Step 4: Join with pipes
const polygonString = simplified.join('|');
```