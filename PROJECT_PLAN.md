# Project Plan: Zillow Isochrone Search Extension

## Executive Summary

A Chrome extension that transforms Zillow's "draw custom region" feature into an intelligent commute-time based property search tool. Users log in to their personal account, input a destination address and maximum commute time, and the extension automatically filters Zillow listings to show only properties within that travel time area. All generated isochrones are saved to the user's private cache for cost savings and convenience.

## Project Goals

### Primary Objective

Enable home buyers to search for properties based on actual commute time rather than simple radius distance, making the home search process more practical and efficient.

### Key Deliverables

1. Chrome extension that integrates seamlessly with Zillow.com
2. Isochrone generation based on real travel time data
3. Automatic filtering of Zillow search results using custom regions
4. Support for multiple transportation modes (driving, transit, walking, cycling)

## Technical Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   User Input    │────▶│  Background.js   │────▶│  Proxy Service  │
│  (Toolbar UI)   │     │  (Orchestrator)  │     │  (AWS Lambda)   │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                               │                           │
                               │                           ▼
                               │                    ┌─────────────────┐
                               │                    │   DynamoDB      │
                               │                    │  (Cache Check)  │
                               │                    └─────────────────┘
                               │                           │
                               │                     Cache Miss?
                               │                           ▼
                               │                    ┌─────────────────┐
                               │                    │  Mapbox API     │
                               │                    │  (Isochrone)    │
                               │                    └─────────────────┘
                               │                           │
                               ▼                           ▼
                        ┌──────────────────┐     ┌─────────────────┐
                        │  Content Script  │◀────│ Polygon Data    │
                        │  (toolbar.js)    │     │  (Simplified &  │
                        └──────────────────┘     │   Formatted)    │
                               │                  └─────────────────┘
                               ▼
                        ┌──────────────────┐
                        │ Zillow GraphQL   │
                        │ SaveCustomRegion │
                        └──────────────────┘
```

**Data Flow:**
1. Proxy checks DynamoDB cache first (free after AWS free tier)
2. Cache hit: Return stored polygon with freshness metadata
3. Cache miss: Call Mapbox ($0.005), store in DynamoDB, return polygon
4. All polygons are pre-simplified and Zillow-formatted before storage

## Development Phases

### Phase 0: Foundation Setup ✅ COMPLETED

**Status: Done**

- [x] Chrome extension manifest V3 setup
- [x] Toolbar injection with Shadow DOM
- [x] Safe page adjustment without breaking Zillow
- [x] Basic UI with travel time inputs
- [x] Zillow-matching design system

### Phase 0.5: User Authentication System

**Timeline: 3-4 days**
**Status: Required before Phase 1**

- [ ] Implement user authentication system:
  - Simple email/password or OAuth (Google/GitHub)
  - JWT tokens for API authentication
  - Store auth token in Chrome extension storage
- [ ] Update Chrome extension:
  - Add login/logout UI
  - Include userId in all API requests
  - Handle token refresh
- [ ] Update proxy service:
  - Validate JWT tokens on all requests
  - Scope all DynamoDB operations by userId
  - Implement rate limiting per user

### Phase 1: Core Isochrone Integration (MVP)

**Timeline: 2 weeks**
**Status: Ready to Start**

#### Week 1: Proxy Service & API Integration

- [ ] Register for Mapbox account and obtain API key
- [ ] Set up AWS infrastructure:
  - Create DynamoDB table for isochrone cache
  - Configure Lambda function for proxy service
  - Set up API Gateway for HTTPS endpoints
- [ ] Build proxy service (AWS Lambda) with endpoints:
  - POST /isochrone - Generate or retrieve cached isochrone
  - Service responsibilities:
    - Check DynamoDB cache first (key: hash of parameters)
    - If cached: Return with staleness metadata
    - If not cached: Call Mapbox API
    - Simplify polygon using Visvalingam-Whyatt (500 points max)
    - Format polygon for Zillow (lat,lng|lat,lng format)
    - Store in DynamoDB with metadata
    - Return polygon with cache status
- [ ] DynamoDB schema design:
  ```
  {
    pk: "USER#[userId]#ISO#[hash]",  // Partition key (user-scoped)
    sk: "[timestamp]",                // Sort key for versioning
    userId: "user123",
    destination: "address",
    travelTime: 30,
    mode: "driving",
    polygon: "lat,lng|...",          // Zillow-formatted
    polygonRaw: {...},                // Original from Mapbox
    generatedAt: "2024-01-15",
    lastUsedAt: "2024-01-20",
    usageCount: 1,
    stale: false
  }
  ```
- [ ] Implement Chrome extension integration with proxy
- [ ] Add CORS configuration for extension access

#### Week 2: Chrome Extension & Zillow Integration

- [ ] Implement SaveCustomRegion GraphQL call from content script
- [ ] Handle customRegionId response
- [ ] Update browser URL with custom region parameter
- [ ] Test integration flow:
  - User logs in to extension
  - User enters address in toolbar
  - Extension calls proxy service with userId
  - Proxy returns user's cached or new polygon
  - Extension sends to Zillow SaveCustomRegion
  - Zillow updates search results
- [ ] Test with various destinations and travel times (5, 15, 30, 45, 60 minutes)
- [ ] Verify polygon complexity stays under 550 points

**Success Criteria:**

- Can generate isochrone from any address
- Successfully creates custom region in Zillow
- Search results update to show only properties in region
- Works for at least driving mode

### Phase 2: Core Features & Caching

**Timeline: 1 week**
**Status: Planned**

#### Week 3: User-Scoped Cache Management

- [ ] Implement user-specific cache features:
  - Track per-user search history
  - Show user their cached searches: "Your saved areas"
  - Personal usage analytics: "You've saved $X in search costs"
  - Implement per-user rate limiting
- [ ] Add staleness detection:
  - Mark isochrones > 6 months as "potentially stale"
  - Return freshness confidence with each polygon
  - Option for users to force refresh their own cached data
- [ ] Build user dashboard features:
  - View their cached isochrones
  - See search history with dates
  - Delete individual cached searches
  - Export their data (GDPR compliance)

**Success Criteria:**

- Users can manage their own cached data
- Zero duplicate API calls for same user + parameters
- Per-user cache hit rate > 80%
- Users can track their cost savings

## Optional Future Improvements

**These features are on hold until specifically requested:**

### User Experience Enhancements
- [ ] Add loading states and progress indicators
- [ ] Implement detailed error messages
- [ ] Add "Clear region" button
- [ ] Store recent searches in local storage
- [ ] Add tooltips and help text
- [ ] Implement polygon preview before applying

### Visual Features
- [ ] Display isochrone overlay on map
- [ ] Color-coded travel time zones
- [ ] Interactive polygon editing
- [ ] Animation when applying region

### Advanced Functionality
- [ ] Multiple destination support (partner commutes)
- [ ] Saved locations (Home, Work, School)
- [ ] Combined isochrones (intersection/union)
- [ ] Exclude areas functionality
- [ ] Transit, walking, and cycling modes
- [ ] Time-of-day selection (rush hour considerations)

### Zillow Integration Enhancements
- [ ] Store Zillow region IDs with cached isochrones
  - Track which Zillow customRegionId maps to each isochrone
  - Enable "Resume previous search" by restoring Zillow region
  - Build history of user's Zillow searches with direct links
- [ ] Detect existing Zillow regions in URLs
  - Parse customRegionId from current URL
  - Check if we have the matching isochrone in cache
  - Show origin/parameters for existing regions
- [ ] Region sharing features
  - Generate shareable links with both our ID and Zillow's
  - Allow users to save and name their favorite regions
  - Export/import region collections

### Optimization & Polish
- [ ] Performance optimization
- [ ] Cross-browser testing
- [ ] Accessibility improvements
- [ ] Comprehensive documentation

## Technical Requirements

### APIs & Services

1. **Isochrone Generation**
   - **Mapbox Isochrone API** (selected) - $0.005 per request
   - Includes geocoding in same API
   - Accessed through proxy service only

2. **Proxy Service Infrastructure (AWS)**
   - **Lambda Function:** Hosts Mapbox API key securely
   - **DynamoDB:** Stores cached isochrones permanently
   - **API Gateway:** HTTPS endpoints for Chrome extension
   - Handles polygon simplification (Visvalingam-Whyatt)
   - Formats output for Zillow (lat,lng|lat,lng)
   - Tracks data freshness and usage patterns

### Libraries & Dependencies

```json
{
  "dependencies": {
    "visvalingam": "^1.0.0", // Polygon simplification
    "@turf/helpers": "^6.5.0", // GeoJSON utilities
    "idb": "^7.1.0" // IndexedDB wrapper
  }
}
```

### Browser Support

- Chrome/Edge: Version 100+
- Firefox: Not initially supported (Manifest V3 differences)
- Safari: Not supported (different extension system)

## Testing Strategy

### Unit Tests

- Polygon simplification accuracy
- Coordinate format conversion
- Cache operations
- API error handling

### Integration Tests

- Full flow: Address → Isochrone → Zillow region
- Different transport modes
- Various travel times (5-120 minutes)
- Different geographic areas

### User Acceptance Tests

- Test with real users searching for homes
- Gather feedback on accuracy
- Measure time saved vs manual drawing
- Check Zillow functionality remains intact

## Risk Mitigation

### Technical Risks

| Risk                   | Impact | Mitigation                                       |
| ---------------------- | ------ | ------------------------------------------------ |
| Zillow changes API     | High   | Monitor for changes, implement version detection |
| API rate limits        | Medium | Implement caching, request queuing               |
| Polygon too complex    | Medium | Multiple simplification algorithms               |
| Isochrone API downtime | High   | Support multiple providers, cache aggressively   |

### Business Risks

| Risk                    | Impact | Mitigation                                    |
| ----------------------- | ------ | --------------------------------------------- |
| API costs too high      | Medium | Free tier fallback, user API key option       |
| Zillow blocks extension | High   | Follow best practices, don't overload servers |
| Poor isochrone accuracy | Medium | Allow manual adjustment, clear disclaimers    |

## Success Metrics

### Technical Metrics

- [ ] < 3 second isochrone generation time
- [ ] < 1 second Zillow integration time
- [ ] 99% uptime for core functionality
- [ ] < 10 unique API calls per user per month (due to caching)

### User Metrics

- [ ] 80% of isochrones require no manual adjustment
- [ ] 50% reduction in time to define search area
- [ ] 90% user satisfaction rating
- [ ] 70% weekly active user retention
- [ ] 80%+ cache hit rate per user after first month

## Budget Considerations

### Development Costs

- Developer time: 7 weeks estimated
- API testing: ~$50 in API credits
- User testing: $200 for feedback sessions

### Operational Costs (Monthly)

- **Mapbox API:** $5-25 (with 90%+ cache hit rate)
  - New isochrone: $0.005 each
  - Estimated 1000-5000 new searches/month
- **AWS Infrastructure:**
  - DynamoDB: $0 (free tier: 25GB storage, 25 read/write units)
  - Lambda: $0-5 (free tier: 1M requests, 400K GB-seconds)
  - API Gateway: $0-3.50 (first 1M requests free)
- **Total: $5-35/month** (mostly Mapbox costs)
- Maintenance: 5 hours/month

**Cost Savings Example (100 active users):**
- Without cache: 100 users × 20 searches × $0.005 = $10/month
- With user cache (80% hit rate): 100 users × 4 unique × $0.005 = $2/month
- **Monthly savings: ~$8 per 100 users (80% reduction)**
- At scale (10,000 users): Save ~$800/month

## Launch Strategy

### Beta Launch (Week 8)

- 50 beta users from real estate forums
- Gather feedback for 2 weeks
- Fix critical issues

### Public Launch (Week 10)

- Chrome Web Store submission
- Documentation website
- Demo video creation
- Reddit/forum announcements

## Long-term Vision

### Version 2.0 Features

- School district overlays
- Crime data integration
- Amenity proximity (grocery, healthcare)
- Price prediction based on commute time
- Multi-city search support

### Potential Monetization

- Premium features (unlimited searches)
- Real estate agent partnerships
- White-label for real estate websites
- API service for other developers

## Current Status

### Completed ✅

- Chrome extension foundation
- Safe Zillow integration approach
- UI design and implementation
- Technical architecture planning

### In Progress 🔄

- Isochrone API selection
- Polygon simplification research

### Next Steps 📋

1. Set up AWS account and configure services:
   - Create DynamoDB table with proper schema
   - Set up Lambda function with Node.js runtime
   - Configure API Gateway with CORS
2. Register for Mapbox account and obtain API key
3. Build Lambda function with:
   - DynamoDB cache checking
   - Mapbox API integration
   - Visvalingam-Whyatt simplification
   - Zillow polygon formatting
4. Update Chrome extension to call AWS API Gateway endpoint
5. Implement SaveCustomRegion integration in extension
6. Test end-to-end flow with real addresses

## Team & Resources

### Required Skills

- JavaScript/Chrome Extension development
- GraphQL/API integration
- GIS/Geographic data processing
- UI/UX design
- Testing and QA

### External Resources

- Isochrone API documentation
- Zillow's web interface (reverse engineering)
- Chrome Extension documentation
- Geographic algorithm libraries

## Communication Plan

### Stakeholder Updates

- Weekly progress reports
- Bi-weekly demos
- Monthly metrics review

### Documentation

- Technical: CLAUDE.md (for AI assistance)
- User: README.md and help guides
- API: Inline code documentation

---

_Last Updated: [Current Date]_
_Version: 1.0.0_
_Status: Phase 1 Ready to Begin_
