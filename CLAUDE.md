# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Extension Overview

This is a Chrome Extension (Manifest V3) that injects a custom toolbar into web pages, specifically designed for enhancing Zillow's map search functionality with travel-time based search capabilities. The extension uses Shadow DOM for style isolation to prevent breaking host websites.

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

### Custom Region Drawing (Planned Feature)
The extension aims to integrate with Zillow's custom region search by:
1. Detecting when user clicks "Draw Polygon" button
2. Attempting to access google.maps instance via window message passing
3. Creating polygon overlays on the map
4. Eventually integrating with Zillow's SaveCustomRegion GraphQL endpoint

### Current Limitations
- Direct google.maps access is restricted due to context isolation
- The polygon drawing feature (injectPolygon function) needs refactoring to work with Zillow's map implementation
- Custom region IDs need to be passed to Zillow's search API correctly

## Testing Checklist

Before any changes:
1. ✓ Toolbar appears without shifting Zillow's content unexpectedly
2. ✓ All Zillow functionality remains intact (search, filters, map interactions)
3. ✓ Closing toolbar fully restores original page state
4. ✓ No console errors on toolbar injection/removal
5. ✓ Toolbar styles don't leak to host page
6. ✓ Works on different Zillow pages (home search, property details)

## Known Issues & TODOs

1. **Google Maps Integration**: The current approach to access google.maps object needs revision for Zillow compatibility
2. **Travel Time API**: Need to implement actual travel time calculations (currently just UI)
3. **Zillow API Integration**: Need proper integration with Zillow's search state management
4. **Error Handling**: Add graceful fallbacks when toolbar injection fails
5. **Style Consistency**: Consider adopting Zillow's design system colors/fonts for better integration