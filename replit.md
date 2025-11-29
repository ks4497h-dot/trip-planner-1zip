# Overview

This is a **Trip Planner** application designed for organizing travel to Japan (initially focused on Osaka). It's a React-based single-page application with a cute, 3D bubble-style UI that helps users manage flights, accommodations, daily itineraries, budgets, checklists, and restaurant lists. The app integrates with Google's Gemini AI for features like flight ticket OCR analysis and uses external tools for translation assistance.

The application is built with modern React (v19), TypeScript, Vite, and Tailwind CSS for styling. It features smooth animations via Framer Motion and uses Lucide React for iconography.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Technology Stack:**
- **React 19.2** with TypeScript for type safety
- **Vite** as the build tool and dev server
- **Tailwind CSS** for utility-first styling with custom animations
- **Framer Motion** for smooth transitions and animations
- **Lucide React** for consistent iconography

**Component Structure:**
The application follows a component-based architecture with clear separation of concerns:

1. **Main App Component** (`App.tsx`): Manages global state and tab navigation
2. **Tab Components**: Each major feature has its own tab component
   - `ScheduleTab.tsx` - Flight info, accommodations, and daily itineraries
   - `BudgetTab.tsx` - Expense tracking and budget monitoring
   - `ChecklistTab.tsx` - Pre-trip checklist with affiliate recommendations
   - `RestaurantTab.tsx` - Restaurant and cafe bookmarks
3. **UI Components** (`components/ui/`): Reusable bubble-styled UI primitives
   - `BubbleComponents.tsx` - Buttons, cards, inputs with 3D bubble aesthetic
   - `TranslationFAB.tsx` - Floating action button for translation tools
4. **Feature Components**:
   - `FlightSection.tsx` - Flight management with OCR capabilities
   - `ConversationHelper.tsx` - Japanese phrase guide modal

**State Management:**
- Uses React hooks (useState, useEffect) for local state management
- Props drilling for state sharing between components
- No external state management library (Redux, Zustand, etc.)

**Design Philosophy:**
- Mobile-first responsive design
- "Cute 3D bubble" aesthetic with soft shadows and gradients
- Smooth animations and transitions for better UX
- Korean language UI targeting Korean travelers to Japan

## Data Architecture

**Type System** (`types.ts`):
Strongly typed interfaces for all data structures:
- `TripSettings` - Overall trip configuration (destination, dates, duration)
- `FlightInfo` - Flight details with OCR support
- `Accommodation` - Lodging information with voucher storage
- `ItineraryItem` - Individual schedule entries with categorization
- `Expense` - Budget tracking entries
- `CheckItem` - Checklist items
- `Restaurant` - Restaurant/cafe bookmarks

**Data Storage:**
- **Client-side only** - No database integration currently
- State persists only during session (no localStorage implementation visible)
- Future consideration: Could add Drizzle ORM for data persistence

**Data Flow:**
1. User inputs → Component state updates
2. Parent components manage shared state
3. Child components receive data via props
4. State updates trigger re-renders with animations

## Integration Points

**Google Gemini AI Integration:**
- Used for OCR analysis of flight tickets
- Structured JSON response parsing for ticket information extraction
- API key configured via environment variables (`GEMINI_API_KEY`)

**External Services (via links):**
- Google Lens - Menu translation via camera
- Papago - Voice translation
- Klook - Affiliate links for tour bookings, SIM cards, transportation passes
- Weather APIs - City-based weather information (coordinates defined for major Japanese cities)

**Build Configuration:**
- Vite config handles environment variable injection
- Port 5000 with host `0.0.0.0` for network access
- Path aliasing for cleaner imports (`@/` maps to project root)

## Key Architectural Decisions

**Why React without a state management library?**
- Application state is relatively simple and localized
- Props drilling is manageable for current component depth
- Reduces bundle size and complexity
- Trade-off: May need refactoring if app grows significantly

**Why client-side only storage?**
- Simplifies deployment and reduces infrastructure needs
- Faster initial development
- Trade-off: Data loss on page refresh, no cross-device sync

**Why Gemini for OCR?**
- Multimodal capabilities handle image + text analysis
- Structured JSON output simplifies parsing
- Lower barrier to entry than dedicated OCR services
- Trade-off: Requires API key management, potential costs at scale

**Component architecture rationale:**
- Tab-based navigation keeps features organized
- Each tab is self-contained for easier maintenance
- Shared UI components enforce consistent design
- Trade-off: Some code duplication in state management

# External Dependencies

## Core Framework Dependencies
- **React 19.2.0** - UI framework
- **React DOM 19.2.0** - React rendering
- **TypeScript ~5.8.2** - Type safety

## UI & Animation Libraries
- **Lucide React ^0.554.0** - Icon library
- **Framer Motion ^12.23.24** - Animation library
- **Tailwind CSS** - Utility-first CSS (loaded via CDN in production)

## AI Integration
- **@google/genai ^1.30.0** - Google Gemini API client for OCR and AI features

## Build Tools
- **Vite ^6.2.0** - Build tool and dev server
- **@vitejs/plugin-react ^5.0.0** - React plugin for Vite
- **@types/node ^22.14.0** - Node.js type definitions

## Third-Party Services (External Links)
- **Klook** - Travel booking affiliate links (tours, passes, SIM cards)
- **Google Lens** - Camera-based menu translation
- **Naver Papago** - Voice translation service

## Environment Variables
- `GEMINI_API_KEY` - Required for AI-powered OCR features
- Configured in `.env.local` and injected via Vite config

## Future Considerations
- **Database**: Currently no database; could integrate Drizzle ORM with PostgreSQL for data persistence
- **Authentication**: No user authentication system currently
- **Backend**: Pure frontend app; could add Express/Node backend for data storage and API proxy