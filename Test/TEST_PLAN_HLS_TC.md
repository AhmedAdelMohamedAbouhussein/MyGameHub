# GameHub Automated Testing Specification: High-Level Scenarios (HLS) & Test Cases (TC)
### Full End-to-End (A to Z) User Flows

**Project:** GameHub (Multi-Platform Gaming Aggregator)  
**Target Environments:** `http://localhost:5173` (Local Dev) / `https://my-gamehub.com` (Production)  
**Test Automation Framework:** Python 3.9+, Selenium WebDriver, Pytest  
**Author:** QA Engineering & Automation Team  
**Date:** November 2026  

---

## 1. Scope & Test Methodology
This document defines the **end-to-end (A to Z) testing architecture** for GameHub. Every scenario represents a complete journey through the application — from initial entry point to database state updates and final visual verification.

Key technical criteria incorporated into every flow:
- **Real OTP Verification Flow**: Accounts require 6-digit email OTP verification before gaining full platform access.
- **Cross-Platform Sync Life Cycles**: End-to-end authentication redirects and return parameters for Valve Steam OpenID, Microsoft Xbox Live OAuth, Sony PlayStation NPSSO, and Epic Games OAuth.
- **Image Pre-Inlining Guarantee**: Validates that GamerCard exports convert remote CDN assets to base64 Data URLs so no blank/missing boxes appear in generated PNGs.
- **Page Object Model (POM)**: Tests are structured into reusable page objects with resilient locators (CSS, XPath, Data attributes).

---

## 2. Master Test Matrix (7 HLS × 5 TCs = 35 End-to-End TCs)

| Scenario ID | High-Level Scenario (HLS) Title | Coverage Areas |
| :--- | :--- | :--- |
| **HLS-01** | **User Registration, Email OTP Verification & Session Lifecycle** | Full Signup, 6-digit OTP verification, Unverified login blocking, Session persistence, Secure logout |
| **HLS-02** | **Cross-Platform Account Sync & Disconnection Lifecycle** | Steam OpenID, Xbox OAuth & Privacy notice check, PSN NPSSO token, Epic OAuth, Platform unlinking |
| **HLS-03** | **Unified Game Library: Search, Filter, Sort & Backlog Roulette** | Library aggregation, live debounced search, platform pills, multi-criteria sorting, Backlog Roulette spinner |
| **HLS-04** | **GamerCard Customization, Image Inlining & Export Engine** | Modal metrics, theme switching, Masterpiece art, PNG generation without blank spaces, Clipboard/Share fallback |
| **HLS-05** | **Social Discovery, Public Profiles, Wishlist & Responsive UX** | Public profile & Spotify player, Friends directory & requests, Store deals, Wishlist lifecycle, Mobile drawer |
| **HLS-06** | **Browse Games Catalog, Store Prices, Trailers & Game Details** | Trending catalog & search, Game details & Metascore, YouTube/MP4 trailers, Best Tracking Prices & Store Comparison, Price history & Wishlist toggle |
| **HLS-07** | **Known Product Gaps & Regression Bug Suite** | Signup confirm password, Browse filters/pagination, 404 fallback route, Epic OAuth availability, Library CSV/JSON export |

---

## 3. End-to-End Test Specifications (From A to Z)

---

### HLS-01: User Registration, Email OTP Verification & Session Lifecycle

#### TC-01-01: Full Registration to OTP Verification and Auto-Login Flow (A to Z)
* **Priority:** Critical
* **Description:** End-to-end registration journey: filling user details, receiving 6-digit OTP, validating OTP code, and entering dashboard.
* **Pre-conditions:** Clean browser session; database accessible; test email inbox accessible via mock or test mailbox.
* **Step-by-Step Procedure:**
  1. Open browser and navigate to `/signup`.
  2. Verify page elements: Name (`input[name="username"]`), Email (`input[name="email"]`), Password (`input[name="password"]`), Submit button.
  3. Enter valid test username: `qa_gamer_{timestamp}` (e.g., `qa_gamer_1042`).
  4. Enter unique test email: `qa_gamer_{timestamp}@gamehub-test.com`.
  5. Enter strong password: `GameHub2026!Secure`.
  6. Click "Create Account" (`button[type="submit"]`).
  7. Verify success toast notification: `"Account created! Redirecting to verification..."`.
  8. Assert browser URL changes to `/verify?userId={id}&email={email}&purpose=email_verification`.
  9. Verify the OTP input field (`input[placeholder*="6-digit"]`) and "Verify OTP" button are displayed.
  10. Retrieve the 6-digit OTP generated for the user (from test inbox or backend test fixture).
  11. Type the 6-digit code into the OTP input field.
  12. Click "Verify OTP".
  13. Verify success toast: `"OTP verified successfully!"`.
  14. Assert browser automatically redirects to the main app dashboard (`/`) with authenticated session cookie (`connect.sid`).
  15. Confirm header reflects the newly created gamer name and default avatar.
* **Expected Result:** User account status changes to `verified: true` in database; user is authenticated with a valid session without requiring manual re-login.

#### TC-01-02: OTP Format Validation, Error Rejection & Resend Flow
* **Priority:** High
* **Description:** Validates boundary conditions on the OTP verification screen, invalid OTP rejection, and the "Resend OTP" cooldown mechanism.
* **Pre-conditions:** User has submitted signup form and is on `/verify?userId=...&email=...&purpose=email_verification`.
* **Step-by-Step Procedure:**
  1. Leave OTP field blank and click "Verify OTP".
  2. Verify error toast: `"Please enter the OTP"`.
  3. Enter 3 digits (`"123"`) and click "Verify OTP".
  4. Verify error toast: `"OTP must be exactly 6 digits"`.
  5. Enter 6 alpha characters (`"ABCDEF"`).
  6. Verify input prevents non-numeric input or rejects with `"OTP must be exactly 6 digits"`.
  7. Enter wrong 6-digit numeric OTP (`"000000"`).
  8. Click "Verify OTP".
  9. Verify error toast: `"Invalid OTP"` or `"OTP has expired"`.
  10. Locate and click "Resend Code" (`button:has-text("Resend")`).
  11. Verify success toast: `"OTP sent successfully!"`.
  12. Verify the resend button enters a disabled countdown state (e.g., 60 seconds).
* **Expected Result:** Invalid inputs are blocked on client and server; fresh OTP is generated and dispatched upon resend request.

#### TC-01-03: Sign In with Unverified Account Redirects to OTP Screen
* **Priority:** High
* **Description:** Verifies that attempting to sign in with an unverified account triggers security redirection back to the OTP verification page.
* **Pre-conditions:** A user exists in the database with `isVerified: false`.
* **Step-by-Step Procedure:**
  1. Navigate to `/login`.
  2. Input unverified user's email and password.
  3. Click "Sign In".
  4. Capture backend response and navigation.
  5. Verify notification informs user their email is not verified yet.
  6. Click the provided verification prompt or verify automated redirect to `/verify?userId={id}&email={email}&purpose=email_verification`.
* **Expected Result:** Unverified users cannot bypass verification to access protected routes; system routes them directly to complete verification.

#### TC-01-04: Sign In with Verified Account & Session Persistence Across Navigation
* **Priority:** Critical
* **Description:** Verifies credential authentication, session cookie persistence, and unbroken session across full page reloads and tab navigation.
* **Pre-conditions:** A verified user exists (`test_user@gamehub.com` / `Password123!`).
* **Step-by-Step Procedure:**
  1. Navigate to `/login`.
  2. Enter valid email and password.
  3. Check "Remember Me" checkbox.
  4. Click "Sign In".
  5. Assert redirect to `/library` (or default landing dashboard).
  6. Verify user avatar and handle are loaded in navbar.
  7. Trigger a hard browser reload (`driver.refresh()`).
  8. Verify user remains logged in without flickering back to login screen.
  9. Navigate directly by URL to `/settings`, `/wishlist`, and `/friends`.
  10. Confirm protected views render user-specific data without HTTP 401.
* **Expected Result:** Session cookie (`connect.sid`) persists; protected API requests include credentials (`withCredentials: true`); page reload maintains active session.

#### TC-01-05: Secure User Logout & Complete Cache/Session Invalidation
* **Priority:** Critical
* **Description:** Verifies complete termination of user session from both client state and server session store.
* **Pre-conditions:** User is logged in and viewing `/library`.
* **Step-by-Step Procedure:**
  1. Click user profile avatar in navbar to open account menu.
  2. Click "Logout" button.
  3. Verify frontend redirects to `/login` or `/`.
  4. Verify user avatar is replaced by "Sign In" / "Sign Up" buttons.
  5. Attempt to navigate back via browser history (`driver.back()`).
  6. Attempt to navigate directly to `http://localhost:5173/library`.
* **Expected Result:** Server invalidates session in Mongo/Redis store; client clears user context and local state; visiting protected URL redirects immediately to `/login`.

---

### HLS-02: Cross-Platform Gaming Account Integration & Sync

#### TC-02-01: Valve Steam OpenID Full Integration Journey
* **Priority:** Critical
* **Description:** End-to-end sync journey for Steam: reading tutorial, triggering Valve OpenID redirect, handling return callback, and viewing imported games.
* **Pre-conditions:** User is logged in and on `/sync/steam`.
* **Step-by-Step Procedure:**
  1. Navigate to `/sync/steam`.
  2. Verify YouTube tutorial video player embed is loaded (`https://www.youtube-nocookie.com/embed/qKVztpGi6HM`).
  3. Verify instructional cards (1. Sign in through Steam, 2. Public profile requirement).
  4. Click the "Sign in through STEAM" green action button.
  5. Verify redirect targets `https://steamcommunity.com/openid/login`.
  6. Assert URL query contains:
     - `openid.ns=http://specs.openid.net/auth/2.0`
     - `openid.mode=checkid_setup`
     - `openid.return_to` containing `/api/sync/steam/return`
  7. In staging/test mode, complete Steam sign-in or mock return callback.
  8. Return to GameHub `/library`.
* **Expected Result:** Backend receives Valve OpenID verification, extracts 64-bit SteamID, imports owned games & playtime into `UserGame` collection, and redirects user to `/library` with Steam games visible.

#### TC-02-02: Microsoft Xbox Live OAuth Sync & Privacy Settings Link Verification
* **Priority:** Critical
* **Description:** Validates Xbox sync flow, verifies the direct Xbox privacy settings URL, and ensures OAuth authorization URL construction.
* **Pre-conditions:** User is logged in on `/sync/xbox`.
* **Step-by-Step Procedure:**
  1. Navigate to `/sync/xbox`.
  2. Verify the amber Privacy Warning banner is present.
  3. Locate the link text `"Xbox Privacy settings"`.
  4. Assert link href is exactly `https://account.xbox.com/settings` with `target="_blank"`.
  5. Click "Connect Xbox" button.
  6. Capture the redirect URL.
  7. Assert destination URL begins with `https://login.live.com/oauth20_authorize.srf`.
  8. Verify URL parameters:
     - `client_id` equals configured Azure App ID (`e01c5c71-034c-4f1e-a8b9-3bc2d2e219ae`).
     - `response_type=code`.
     - `scope` contains `XboxLive.signin offline_access`.
     - `redirect_uri` matches GameHub return endpoint.
* **Expected Result:** OAuth link triggers without `unauthorized_client` errors; privacy warning is prominent and clickable.

#### TC-02-03: PlayStation Network (PSN) NPSSO Token Submission & Library Import
* **Priority:** High
* **Description:** End-to-end validation of Sony NPSSO 64-character token entry, client validation, and library synchronization.
* **Pre-conditions:** User is logged in on `/sync/psn`.
* **Step-by-Step Procedure:**
  1. Navigate to `/sync/psn`.
  2. Verify the YouTube tutorial embed (`https://www.youtube-nocookie.com/embed/y2Egkd38V_Q`).
  3. Click "Sync PlayStation" with empty input.
  4. Verify validation error prompts user to enter a 64-character NPSSO token.
  5. Enter a mock/test 64-character token (e.g., 64 alphanumeric characters).
  6. Click "Sync PlayStation".
  7. Verify loading state activates (`FaSpinner` icon and `"Syncing library..."`).
* **Expected Result:** Client submits POST to `/api/sync/psn`; backend fetches PSN trophies and digital entitlements; success notification confirms sync completion.

#### TC-02-04: Epic Games OAuth Integration & Maintenance Banner Handling
* **Priority:** Medium
* **Description:** Verifies Epic Games sync view, checks brand review / maintenance disclosure banner, and tests OAuth redirect.
* **Pre-conditions:** User is logged in on `/sync/epic`.
* **Step-by-Step Procedure:**
  1. Navigate to `/sync/epic`.
  2. Verify presence of sync maintenance banner if currently under Epic review.
  3. Verify sync capability cards (Epic Profile, Game Library, Achievements).
  4. Click "Connect Epic Games".
  5. Verify redirect targets `https://www.epicgames.com/id/authorize` (or configured Epic OAuth URL).
* **Expected Result:** OAuth flow initiates cleanly with valid Epic Client ID and redirect URI.

#### TC-02-05: Account Disconnection & Dynamic Library Re-Sync
* **Priority:** High
* **Description:** Verifies unlinking an integrated platform, cleaning up user games, and confirming re-sync availability.
* **Pre-conditions:** User has at least one connected gaming account (e.g., Steam) in Settings.
* **Step-by-Step Procedure:**
  1. Navigate to `/settings` under the "Linked Accounts" tab.
  2. Identify connected account card (e.g., Steam with SteamID).
  3. Click "Disconnect Account".
  4. In the confirmation modal, click "Confirm Unlink".
  5. Verify success toast: `"Account unlinked successfully"`.
  6. Navigate to `/library`.
  7. Verify previously linked games are no longer displayed or marked as unlinked.
* **Expected Result:** Backend executes DELETE `/api/sync/:platform/:accountId`, updates user document, removes foreign games, and allows re-linking.

---

### HLS-03: Unified Game Library: Search, Filter, Sort & Backlog Roulette

#### TC-03-01: Full Multi-Platform Library Aggregation & Metrics Verification
* **Priority:** Critical
* **Description:** Verifies unified view containing titles from Steam, Xbox, PlayStation, and Epic with total metric counters.
* **Pre-conditions:** User has synced multiple platforms and navigates to `/library`.
* **Step-by-Step Procedure:**
  1. Navigate to `/library`.
  2. Wait for game cards to load.
  3. Inspect top metric banner:
     - Total games counter equals sum of all platforms.
     - Total hours played calculates cumulative playtime.
     - Average completion percentage calculates correctly.
  4. Inspect individual game cards for platform badges (Steam icon, Xbox icon, PlayStation icon, Epic icon).
* **Expected Result:** All multi-platform games render in a cohesive responsive grid with cover images, title, playtime, and platform tags.

#### TC-03-02: Real-Time Debounced Game Search
* **Priority:** High
* **Description:** Verifies typing into the library search input filters titles instantly with debouncing and clears seamlessly.
* **Pre-conditions:** User library contains at least 10 games including `"Cyberpunk 2077"` and `"Halo"`.
* **Step-by-Step Procedure:**
  1. Locate the search input field (`input[placeholder*="Search"]`).
  2. Type `"Cyber"` into the field.
  3. Wait 300ms for debounce.
  4. Verify visible games in the grid only contain `"Cyber"` in their title.
  5. Assert non-matching games (e.g., `"Halo"`) are absent from the DOM.
  6. Click the search input clear button (`✕`) or clear text via backspace.
* **Expected Result:** Search filters games dynamically in real time; clearing search immediately restores the full library grid.

#### TC-03-03: Platform Isolation Filters (Steam / Xbox / PSN / Epic)
* **Priority:** High
* **Description:** Validates clicking platform filter pills isolates games belonging exclusively to the selected ecosystem.
* **Pre-conditions:** User has games from multiple platforms.
* **Step-by-Step Procedure:**
  1. Click "Steam" filter pill.
  2. Verify all rendered cards have the Steam platform badge.
  3. Click "Xbox" filter pill.
  4. Verify all rendered cards have the Xbox platform badge.
  5. Click "PlayStation" filter pill.
  6. Verify all rendered cards have the PlayStation badge.
  7. Click "All" filter pill.
* **Expected Result:** Grid updates without page reload; card count reflects platform subset; "All" restores complete catalog.

#### TC-03-04: Multi-Criterion Library Sorting (Playtime, Alphabetical, Completion)
* **Priority:** Medium
* **Description:** Verifies sorting order updates correctly across playtime, alphabetical, and progress criteria.
* **Pre-conditions:** Library is populated with games having varying hours played and titles.
* **Step-by-Step Procedure:**
  1. Click the "Sort" dropdown menu.
  2. Select "Playtime: Most Played" (`hoursPlayed` descending).
  3. Extract playtime values from first 3 cards; verify Card 1 >= Card 2 >= Card 3.
  4. Select "Alphabetical: A to Z".
  5. Extract titles from first 3 cards; verify alphabetical ascending order.
  6. Select "Completion %: High to Low".
  7. Verify 100% completed games appear first.
* **Expected Result:** Grid reorders cleanly without visual glitching or missing items.

#### TC-03-05: Backlog Roulette Random Game Selection Lifecycle
* **Priority:** Medium
* **Description:** End-to-end flow of launching the Backlog Roulette modal, running the randomizer wheel, and selecting a title to play.
* **Pre-conditions:** Library has at least 3 uncompleted titles.
* **Step-by-Step Procedure:**
  1. Click the "Backlog Roulette" button in the library header.
  2. Verify the modal opens with title "Backlog Roulette".
  3. Verify eligible unplayed/backlog games are displayed on the spinning reel.
  4. Click the "Spin the Wheel" / "Roll" button.
  5. Verify spinning animation plays for 2–3 seconds.
  6. Verify the reel stops on a single winner game.
  7. Verify winner card shows game cover, title, playtime, and "View Details" button.
* **Expected Result:** Roulette chooses a random backlog game; animation halts gracefully; user can navigate directly to the game's details.

---

### HLS-04: Shareable GamerCard Customization, Image Inlining & Export Engine

#### TC-04-01: GamerCard Launch & Real-Time Stats Calculation
* **Priority:** Critical
* **Description:** Validates opening the shareable GamerCard modal from library or profile, and verifying aggregated statistics.
* **Pre-conditions:** User is logged in with profile data and owned games.
* **Step-by-Step Procedure:**
  1. Click the "Share GamerCard" button.
  2. Verify modal opens with smooth backdrop blur.
  3. Check card elements:
     - Header: GameHub logo, Gamer Pass badge, `@username`.
     - User Identity: Profile avatar, display name, "Member since {year}", user bio.
     - 4 Stat Boxes: Games count, Playtime in hours, Completed games/rate, Friends count.
     - Ecosystem Distribution Bar: Steam %, Xbox %, PSN %, Epic %.
* **Expected Result:** Card renders all player statistics correctly calculated from backend profile data.

#### TC-04-02: Instant Theme Switching (Midnight, Synthwave, Obsidian)
* **Priority:** High
* **Description:** Verifies theme switcher updates card background gradient, border colors, and accent highlights instantly.
* **Pre-conditions:** GamerCard modal is open.
* **Step-by-Step Procedure:**
  1. Locate theme picker pills: "Midnight Neon", "Synthwave Purple", "Obsidian Gold".
  2. Click "Synthwave Purple".
  3. Inspect card container style: verify background contains purple gradient (`#130722`) and purple accent border.
  4. Click "Obsidian Gold".
  5. Inspect card container style: verify background contains obsidian gold gradient (`#14120c`) and amber border.
  6. Click "Midnight Neon".
  7. Verify restoration of default midnight blue gradient (`#070d14`).
* **Expected Result:** Active theme class toggles instantly in DOM without image reload or layout shift.

#### TC-04-03: Masterpiece Showcase & Cover Artwork Rendering
* **Priority:** High
* **Description:** Verifies that user's crowned Masterpiece game artwork renders in high-definition landscape banner with quote and crown badge.
* **Pre-conditions:** User has designated a Masterpiece game in profile settings.
* **Step-by-Step Procedure:**
  1. Open GamerCard modal.
  2. Locate Masterpiece container (`div:has-text("The Masterpiece")`).
  3. Verify the gold crown icon (`FaCrown`) and badge are visible.
  4. Inspect cover image `<img>` element:
     - Verify `src` is populated (either CDN URL or inlined `data:image/...`).
     - Verify `img.naturalWidth > 0` and `img.complete === true`.
  5. Verify user's custom quote or playtime is rendered over the bottom gradient.
* **Expected Result:** Masterpiece artwork renders with crisp clarity; typography is legible over dark gradient.

#### TC-04-04: GamerCard PNG Download with Pre-Inlined Images (Zero Blank Spaces)
* **Priority:** Critical
* **Description:** End-to-end export test verifying that all remote CDN images (Steam, PSN, RAWG) are pre-inlined into base64 Data URLs so the exported PNG contains 100% complete imagery without transparent/blank spaces.
* **Pre-conditions:** GamerCard modal is open with avatar, masterpiece banner, and top 3 highlights.
* **Step-by-Step Procedure:**
  1. Click "Download PNG" button.
  2. Verify button enters loading state:
     - Icon changes to spinning loader (`FaSpinner animate-spin`).
     - Label updates to `"Generating..."`.
     - Button is disabled to prevent duplicate export triggers.
  3. Wait for `ensureCardImagesReady()` to execute:
     - Every `<img>` in `cardRef` is checked.
     - Remote URLs are fetched via proxy (`/api/proxy-image`) and converted to `data:image/png;base64,...`.
     - `img.decode()` is awaited.
  4. Capture browser download event.
  5. Verify file is downloaded: `GameHub-{handle}.png`.
  6. Read downloaded file metadata: verify file size > 50KB (indicating full graphical content, not blank canvas).
  7. Verify success toast: `"Gamer Card downloaded!"`.
* **Expected Result:** Exported PNG has pixel ratio 2x; solid dark background; 100% of cover images and avatars are visually rendered with zero blank or transparent holes.

#### TC-04-05: One-Click Clipboard Copy & Native Share Fallback
* **Priority:** High
* **Description:** Verifies copying the rendered card directly to clipboard for pasting into Discord/Reddit, and native share sheet fallback.
* **Pre-conditions:** GamerCard modal is open.
* **Step-by-Step Procedure:**
  1. Click "Copy Image" button.
  2. Verify button displays `"Preparing..."` with spinner during canvas generation.
  3. Verify toast notification: `"Card copied to clipboard! Paste it into Discord, Twitter, or Reddit."`.
  4. Verify button label transitions to `"Copied Image!"` with green checkmark (`FaCheck`).
  5. Click "Share" button.
  6. On desktop/unsupported browser, verify fallback copies public profile link to clipboard with toast: `"Profile link copied to clipboard!"`.
* **Expected Result:** Clipboard contains PNG image blob (or share URL on restricted environments); no console runtime errors.

---

### HLS-05: Social Discovery, Public Profiles, Wishlist & Responsive UX

#### TC-05-01: Public Gamer Profile View & Spotify Theme Song Player
* **Priority:** High
* **Description:** End-to-end exploration of a public player profile (`/profile/:id`), inspecting stats, Hall of Fame, and Spotify embed player.
* **Pre-conditions:** A public profile exists with public ID (e.g., `/profile/ahmedadel`) having a configured Spotify track ID.
* **Step-by-Step Procedure:**
  1. Navigate to `/profile/ahmedadel` as an unauthenticated or guest user.
  2. Verify public profile header: avatar, name, bio, total hours, games count.
  3. Verify Hall of Fame / Favorite Games showcase.
  4. Locate floating Spotify Player in bottom corner.
  5. Verify iframe source points to `https://open.spotify.com/embed/track/{id}`.
  6. Click the close button (`✕`) on the Spotify player.
  7. Verify the floating player is smoothly dismissed.
* **Expected Result:** Public profile is accessible without authentication; player controls work cleanly.

#### TC-05-02: Friends Hub Search & Relationship Management
* **Priority:** Medium
* **Description:** Verifies searching for fellow gamers by handle, sending a friend request, and viewing friendship status.
* **Pre-conditions:** User is logged in on `/friends`.
* **Step-by-Step Procedure:**
  1. Navigate to `/friends`.
  2. Click "Find Friends" tab.
  3. Type friend's username into the search bar.
  4. Verify search results display user avatar, public ID, and shared game count.
  5. Click "Add Friend".
  6. Verify button updates to "Requested" with success toast.
* **Expected Result:** Friendship document is created in MongoDB (`Friendship` with `status: "pending"`); UI reflects updated state immediately.

#### TC-05-03: Global Games Store Catalog Search & Details Modal
* **Priority:** High
* **Description:** Verifies searching external game catalog (RAWG / IsThereAnyDeal), opening game details, and inspecting screenshots and deals.
* **Pre-conditions:** User navigates to `/browse`.
* **Step-by-Step Procedure:**
  1. Navigate to `/browse`.
  2. Enter `"Elden Ring"` in the catalog search bar.
  3. Wait for search results to load.
  4. Click on the "Elden Ring" game card.
  5. Verify Game Details modal opens with:
     - Game description and Metacritic score.
     - Supported platforms (PC, PlayStation, Xbox).
     - Store pricing comparison table.
* **Expected Result:** Catalog search returns rich metadata and pricing comparison across authorized stores.

#### TC-05-04: Wishlist Addition, Price Tracking & Removal Lifecycle
* **Priority:** High
* **Description:** End-to-end journey of adding a title to Wishlist from browse, tracking prices, and removing it.
* **Pre-conditions:** User is logged in.
* **Step-by-Step Procedure:**
  1. From game details modal or browse card, click "Add to Wishlist" (heart icon).
  2. Verify toast: `"Added to your wishlist"`.
  3. Navigate to `/wishlist`.
  4. Verify the newly added game is present in the Wishlist table.
  5. Verify historical low vs current price comparison badges are displayed.
  6. Click "Remove from Wishlist" (trash icon).
  7. Confirm removal.
  8. Verify game disappears from the Wishlist view.
* **Expected Result:** Database updates `UserGame` wishlist flags; wishlist view stays synchronized in real time.

#### TC-05-05: Responsive Viewport Adaptation & Mobile Drawer Navigation
* **Priority:** Medium
* **Description:** Validates seamless navigation across desktop (1920x1080) and mobile viewports (390x844), checking hamburger menu and drawer auto-close.
* **Pre-conditions:** User is logged in on `/library`.
* **Step-by-Step Procedure:**
  1. Resize browser window to mobile viewport (`width=390, height=844`).
  2. Verify desktop sidebar (`Aside`) is hidden from viewport.
  3. Verify hamburger menu button (`FaBars`) is visible in the top header.
  4. Click the hamburger menu button.
  5. Verify the mobile navigation drawer slides in from the left.
  6. Click "Wishlist" inside the mobile drawer.
  7. Verify navigation to `/wishlist` succeeds.
  8. Verify the mobile drawer automatically closes upon link navigation.
* **Expected Result:** Mobile navigation is fully touch-accessible, responsive, and does not obstruct main content.

---

### HLS-06: Browse Games Catalog, Store Prices, Trailers & Game Details

#### TC-06-01: Trending Catalog Load, Cover Artwork Rendering & Real-Time Search
* **Priority:** High`
* **Description:** End-to-end verification of the `/games` discovery page: initial trending games load, cover image rendering, and live search filtering.
* **Pre-conditions:** Clean browser session; backend `/games/landingpage` and `/games/search` endpoints are reachable.
* **Step-by-Step Procedure:**
  1. Navigate to `/games`.
  2. Wait for `LoadingScreen` and trending game cards to render.
  3. Verify `"Explore Everything"` hero header and `"Top Trending Games"` section title are visible.
  4. Verify cover `<img>` elements on trending cards finish loading (`img.complete === true`).
  5. Enter `"The Witcher 3"` into the `"Search games..."` input and click `"Find"` (or press Enter).
  6. Verify section heading updates to `"Search Results: The Witcher 3"` and matching game cards render with loaded artwork.
* **Expected Result:** Catalog loads trending titles cleanly and live search returns matching games with rendered cover images.

#### TC-06-02: Game Details Navigation, Metadata & Metascore Verification
* **Priority:** High
* **Description:** Verifies clicking a game card on `/browse` navigates to `/games/:id` and renders full game metadata, hero artwork, and Metascore.
* **Pre-conditions:** User is on `/browse` with search results displayed.
* **Step-by-Step Procedure:**
  1. Search `"Elden Ring"` on `/browse` and wait for result cards to load.
  2. Click on the `"Elden Ring"` game card.
  3. Verify URL navigates to `/games/{id}?name=...`.
  4. Wait for `LoadingScreen` and hero artwork images to load.
  5. Verify game title (`<h1>`), release info, description, and `METASCORE` badge (when available) are displayed.
* **Expected Result:** Game details page loads rich metadata and crisp hero artwork with zero broken states.

#### TC-06-03: Game Trailer Playback Section & Launch Trailer Scroll
* **Priority:** High
* **Description:** Verifies that game trailers (YouTube embed iframe and/or RAWG MP4 video) render properly and the `"Launch Trailer"` CTA scrolls directly to the media section.
* **Pre-conditions:** User is on a `/games/:id` details page for a title that has a trailer (e.g., `"Elden Ring"` or `"The Witcher 3"`).
* **Step-by-Step Procedure:**
  1. Locate the `"Launch Trailer"` button in the hero section.
  2. Click `"Launch Trailer"` and verify smooth scroll to `#trailers-section`.
  3. Inspect `#trailers-section`:
     - Verify YouTube trailer `<iframe>` (`src` contains `youtube.com/embed`) or HTML5 `<video>` (`source[type='video/mp4']`) is present and visible.
* **Expected Result:** Trailer section is accessible via one click and embeds a valid playable video source.

#### TC-06-04: Best Tracking Prices, Historic Low & Store Comparison Links
* **Priority:** Critical
* **Description:** Verifies live multi-store deal aggregation on `/games/:id`, including featured active deal, Historic Low / 1-Year Low metrics, `"Secure Deal"` CTA, and `"Store Comparison"` list.
* **Pre-conditions:** User is on `/games/:id` for a PC/multi-store title (e.g., `"The Witcher 3"`).
* **Step-by-Step Procedure:**
  1. Scroll to the `"Best Tracking Prices"` Deals Hub section.
  2. Verify the featured deal card displays `"Active Tracker"`, current price (`$XX.XX` or `FREE`), and `"On Sale at {Store}"`.
  3. Verify `"Historic Low"` and `"1-Year Low"` price metrics are displayed.
  4. Verify the `"Secure Deal"` button is an external link (`target="_blank"` with valid `href`).
  5. Verify `"Store Comparison"` lists additional storefront links when multiple deals are returned.
* **Expected Result:** Users can compare real-time prices across digital storefronts and inspect historical lows accurately.

#### TC-06-05: Price History Chart & Wishlist Toggle from Game Details
* **Priority:** High
* **Description:** Verifies the price history chart section renders on `/games/:id` and the `"Wishlist"` button responds appropriately for authenticated users.
* **Pre-conditions:** User is logged in and on `/games/:id`.
* **Step-by-Step Procedure:**
  1. Navigate to `/games/:id` while authenticated.
  2. Locate the `WishlistButton` in the hero actions bar.
  3. Click the Wishlist button and verify toast feedback or toggled wishlist state (`In Wishlist` / `Add to Wishlist`).
  4. Click again to restore initial state (keeping test data clean).
  5. Verify the price history / deals container renders without runtime errors.
* **Expected Result:** Wishlist state updates cleanly from the Game Details page and price tracking visuals remain intact.

---

### HLS-07: Known Product Gaps & Regression Bug Suite

#### TC-07-01: Signup Form Should Include Confirm-Password Field
* **Priority:** Medium
* **Description:** Verifies `/signup` provides a password confirmation field to prevent user typos during registration.
* **Step-by-Step Procedure:**
  1. Navigate to `/signup`.
  2. Inspect form inputs for `confirmPassword` / `Confirm Password`.
* **Expected Result:** Confirm-password input is rendered. *(Currently fails: `SignupPage.jsx` has only `username`, `email`, and `password`.)*

#### TC-07-02: Browse Catalog Should Provide Genre/Platform Filters or Pagination
* **Priority:** Medium
* **Description:** Verifies `/games` provides genre/platform filters or pagination controls for browsing large catalog results.
* **Step-by-Step Procedure:**
  1. Navigate to `/games`.
  2. Check for filter dropdowns/pills or `"Load More"` / `"Next"` pagination buttons.
* **Expected Result:** Filter or pagination controls are rendered. *(Currently fails: `BrowsePage.jsx` only provides text search.)*

#### TC-07-03: Unknown Routes Should Render a Dedicated 404 Not Found Page
* **Priority:** High
* **Description:** Verifies invalid URLs render a user-friendly `404 Not Found` screen instead of a blank page.
* **Step-by-Step Procedure:**
  1. Navigate to `/nonexistent-page-404`.
  2. Check for `"404"` or `"Page Not Found"` heading.
* **Expected Result:** A 404 page with navigation back home is shown. *(Currently fails: `App.jsx` has no `<Route path="*">` fallback.)*

#### TC-07-04: Epic Games Sync Should Be Active Without Maintenance Block
* **Priority:** High
* **Description:** Verifies `/library/sync/epic` provides an active Epic Games OAuth flow without a `"Currently Not Working"` / `"Paused"` banner.
* **Step-by-Step Procedure:**
  1. Navigate to `/library/sync/epic` while authenticated.
  2. Verify no `"Currently Not Working"` or `"Temporarily Paused"` notice blocks the integration.
* **Expected Result:** Epic OAuth integration is live. *(Currently fails: Epic sync is paused awaiting Brand Review.)*

#### TC-07-05: Library Toolbar Should Support Raw Data Export (CSV/JSON)
* **Priority:** Low
* **Description:** Verifies `/library` provides a raw data export option (CSV/JSON) in addition to GamerCard PNG export.
* **Step-by-Step Procedure:**
  1. Navigate to `/library` while authenticated.
  2. Check toolbar for `"Export CSV"` / `"Export JSON"` / `"Export Library"`.
* **Expected Result:** Raw export button is available. *(Currently fails: only GamerCard PNG export exists.)*

---

## 4. Test Execution Architecture

```
Website/
└── Test/
    ├── TEST_PLAN_HLS_TC.md       # This comprehensive test specification document
    ├── requirements.txt          # Python dependencies (selenium, pytest, webdriver-manager)
    ├── conftest.py               # Fixtures: WebDriver init, Headless/Headed modes, Base URLs
    ├── pages/                    # Page Object Model (POM)
    │   ├── base_page.py          # Base abstractions (explicit waits, click, type, screenshot)
    │   ├── auth_page.py          # Login, Signup, OTP Verification locators & methods
    │   ├── sync_page.py          # Steam, Xbox, PSN, Epic sync flows
    │   ├── library_page.py       # Game library, search, filters, sorting, roulette
    │   ├── gamercard_modal.py    # GamerCard modal, theme picker, inliner & PNG downloader
    │   ├── social_page.py        # Public profile, Spotify player, friends, wishlist
    │   └── browse_page.py        # Browse catalog search, store prices, trailers & game details
    └── tests/                    # Executable Test Suites
        ├── test_hls01_auth_otp.py
        ├── test_hls02_sync.py
        ├── test_hls03_library.py
        ├── test_hls04_gamercard.py
        ├── test_hls05_social.py
        ├── test_hls06_browse.py
        └── test_hls07_known_gaps.py
```

---

## 5. Next Steps
1. Create `requirements.txt` inside `/Test`.
2. Set up Python virtual environment (`python -m venv Test/venv`).
3. Install Selenium and dependencies (`pip install -r requirements.txt`).
4. Implement Page Objects and executable test suites.
5. Execute full test suite and prepare stress testing phase.
