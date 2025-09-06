# MVP Plan: Zillow Isochrone Search Extension

## MVP Goal
Enable users to enter an address in the Chrome extension, generate an isochrone polygon via backend service, and apply it to Zillow search results.

## Architecture Overview

### Frontend (Chrome Extension)
- Accepts user address input with autocomplete
- Validates address using Nominatim (free, no API key)
- Converts address to coordinates
- Sends coordinates to backend service
- Receives polygon and applies to Zillow

### Backend (FastAPI Service)
- Receives coordinates and travel time
- Calls Mapbox Isochrone API
- Simplifies polygon to <500 points
- Formats for Zillow compatibility
- Returns processed polygon

## Task List

### Backend Service Setup

- [ ] Create Python project directory with virtual environment
- [ ] Create requirements.txt with dependencies:
  - FastAPI
  - uvicorn
  - httpx
  - python-dotenv
  - simplification
  - shapely
  - hashlib (for future cache keys)
- [ ] Install all dependencies
- [ ] Create .env file with Mapbox API key
- [ ] Create main.py for FastAPI application
- [ ] Set up basic FastAPI app with root endpoint
- [ ] Add health check endpoint (/health)
- [ ] Configure CORS middleware to allow all origins for local development

### Mapbox Isochrone Integration

- [ ] Create mapbox_service.py module
- [ ] Set up Mapbox API base URL and headers with API key
- [ ] Implement isochrone API call function
  - Accept: latitude, longitude, travel_time, mode (default "driving")
  - Build Mapbox API request
  - Handle API response
  - Extract polygon coordinates from GeoJSON
- [ ] Add error handling for Mapbox API failures
- [ ] Add logging for debugging API calls

### Polygon Processing

- [ ] Create polygon_processor.py module
- [ ] Implement coordinate extraction from Mapbox GeoJSON response
- [ ] Implement Visvalingam-Whyatt simplification
  - Use simplification library
  - Target maximum 500 points
  - Preserve polygon shape accuracy
- [ ] Implement coordinate precision reduction (4 decimal places)
- [ ] Implement Zillow format conversion
  - Convert to lat,lng|lat,lng|lat,lng format
  - Ensure polygon closure (first point = last point)
- [ ] Add validation to ensure output is under 550 points

### API Endpoint Creation

- [ ] Create POST /api/isochrone endpoint in FastAPI
- [ ] Define Pydantic request model:
  - latitude: float
  - longitude: float
  - travel_time: int (minutes)
  - mode: str (optional, default "driving")
- [ ] Define Pydantic response model:
  - polygon: str (Zillow-formatted)
  - point_count: int
  - simplified: bool
- [ ] Implement endpoint logic:
  - Validate input
  - Call Mapbox service
  - Process polygon
  - Return formatted result
- [ ] Add comprehensive error handling
- [ ] Add request/response logging

### Chrome Extension - Address Input

- [ ] Update toolbar.html:
  - Keep existing destination input field
  - Add div for autocomplete dropdown
  - Add hidden fields for latitude/longitude
  - Update submit button behavior
- [ ] Create nominatim_service.js module:
  - Implement address search with Nominatim API
  - Handle autocomplete suggestions
  - Extract coordinates from selected result
  - Add debouncing for autocomplete (500ms)
- [ ] Update toolbar.js:
  - Add event listener for address input
  - Display autocomplete dropdown
  - Handle address selection
  - Store coordinates when address selected
  - Show selected address to user

### Chrome Extension - Backend Integration

- [ ] Update toolbar.js form submission:
  - Prevent submission without valid coordinates
  - Show loading state during API call
  - Build request with coordinates and travel time
- [ ] Implement fetch call to FastAPI backend:
  - POST to http://localhost:8000/api/isochrone
  - Include coordinates and travel_time
  - Handle response
  - Handle errors gracefully
- [ ] Add error display in toolbar UI
- [ ] Add success feedback to user

### Zillow Integration

- [ ] Create zillow_integration.js module
- [ ] Implement SaveCustomRegion GraphQL mutation:
  - Build mutation query
  - Set proper headers
  - Include formatted polygon
- [ ] Handle Zillow API response:
  - Extract customRegionId
  - Handle errors
- [ ] Update browser URL with custom region:
  - Parse current URL
  - Add customRegionId parameter
  - Update window location
- [ ] Ensure page reloads with applied region

### Local Development Setup

- [ ] Create start_backend.sh/bat script for uvicorn
- [ ] Create README with setup instructions
- [ ] Document required environment variables
- [ ] Set up Chrome extension in developer mode
- [ ] Configure VS Code launch.json for debugging

### Testing Checklist

#### Backend Testing
- [ ] Test health endpoint responds
- [ ] Test CORS allows extension requests
- [ ] Test isochrone generation with valid coordinates
- [ ] Test error handling with invalid coordinates
- [ ] Test different travel times (5, 15, 30, 45, 60 minutes)
- [ ] Verify polygon simplification works
- [ ] Verify polygon has <550 points
- [ ] Verify Zillow format is correct
- [ ] Test API error responses

#### Chrome Extension Testing
- [ ] Test Nominatim autocomplete works
- [ ] Test address selection fills coordinates
- [ ] Test form validation prevents invalid submissions
- [ ] Test loading states display correctly
- [ ] Test error messages display
- [ ] Test successful polygon retrieval

#### End-to-End Testing
- [ ] Test complete flow: address → coordinates → isochrone → Zillow
- [ ] Test with various real addresses:
  - Urban addresses (Boston, NYC)
  - Suburban addresses
  - Rural addresses
- [ ] Verify Zillow accepts all generated polygons
- [ ] Verify search results update correctly
- [ ] Test with different travel times
- [ ] Check browser console for errors
- [ ] Verify no memory leaks on repeated use

### Known Limitations (Acceptable for MVP)

- No user authentication
- No caching (every request calls Mapbox)
- No persistence of searches
- No error recovery (user must retry)
- Single transport mode (driving only)
- No polygon preview before applying
- No ability to clear applied region
- Basic UI styling only

## Success Criteria

The MVP is complete when:
1. User can type an address and see autocomplete suggestions
2. Selected address is converted to coordinates
3. Backend successfully generates isochrone from coordinates
4. Polygon is simplified to <550 points
5. Zillow accepts the polygon and updates search results
6. The entire flow works without errors

## Next Steps After MVP

Once MVP is working, consider adding:
1. Caching to reduce API costs
2. User authentication
3. Search history
4. Multiple transport modes
5. Visual preview of polygon
6. Better error handling and recovery