from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from .base_page import BasePage


class BrowsePage(BasePage):
    # /browse Catalog Selectors
    HERO_TITLE = (By.XPATH, "//h1[contains(., 'Explore')]")
    SECTION_HEADING = (By.CSS_SELECTOR, "section h2")
    SEARCH_INPUT = (By.CSS_SELECTOR, "input[placeholder*='Search games'], input[type='search']")
    FIND_BTN = (By.XPATH, "//button[contains(., 'Find')]")
    GAME_CARD = (By.CSS_SELECTOR, "div.grid > div.group.cursor-pointer")
    GAME_CARD_IMG = (By.CSS_SELECTOR, "div.grid > div.group.cursor-pointer img")

    # /games/:id Details Page Selectors
    GAME_TITLE = (By.CSS_SELECTOR, "h1")
    METASCORE_BADGE = (By.XPATH, "//*[contains(., 'METASCORE')]")
    LAUNCH_TRAILER_BTN = (By.XPATH, "//button[contains(., 'Launch Trailer')]")
    TRAILERS_SECTION = (By.ID, "trailers-section")
    YOUTUBE_TRAILER_IFRAME = (By.CSS_SELECTOR, "#trailers-section iframe[src*='youtube.com/embed']")
    RAWG_TRAILER_VIDEO = (By.CSS_SELECTOR, "#trailers-section video")

    # Deals Hub & Store Prices Selectors
    DEALS_HEADING = (By.XPATH, "//h2[contains(., 'Best Tracking Prices')]")
    ACTIVE_TRACKER_BADGE = (By.XPATH, "//*[contains(text(), 'Active Tracker')]")
    NO_DEALS_MSG = (By.XPATH, "//*[contains(text(), 'No active deals found')]")
    HISTORIC_LOW_LABEL = (By.XPATH, "//*[contains(text(), 'Historic Low')]")
    ONE_YEAR_LOW_LABEL = (By.XPATH, "//*[contains(text(), '1-Year Low')]")
    SECURE_DEAL_LINK = (By.XPATH, "//a[contains(., 'Secure Deal')]")
    STORE_COMPARISON_HEADING = (By.XPATH, "//h3[contains(., 'Store Comparison')]")

    # Wishlist button & store-selector dropdown on Game Details ('Add to Wishlist' or 'Target Acquired')
    WISHLIST_BTN = (
        By.XPATH,
        "//button[contains(., 'Wishlist') or contains(., 'Target Acquired') or contains(., 'TARGET ACQUIRED') or contains(@aria-label, 'Wishlist') or contains(@title, 'Wishlist')]",
    )
    WISHLIST_DROPDOWN_HEADER = (By.XPATH, "//*[contains(text(), 'Track Specific Stores')]")
    WISHLIST_SUBMIT_BTN = (
        By.XPATH,
        "//p[contains(., 'Track Specific Stores')]/ancestor::div[contains(@class, 'rounded-2xl')]//button[contains(., 'Add to Wishlist') or contains(., 'Update Preferences')]",
    )
    WISHLIST_REMOVE_BTN = (By.XPATH, "//button[contains(., 'Remove')]")

    def open_browse(self):
        self.open("games")
        self.wait_for_loading()
        self.find_visible(*self.SEARCH_INPUT, timeout=20)
        self.find_all(*self.GAME_CARD, timeout=12)
        self.wait_for_images("div.grid img", require_images=True)
        self.pace()
        return self

    def search_games(self, query):
        elem = self.type(*self.SEARCH_INPUT, query)
        # Trigger immediate search via Enter (bypasses 2s debounce) and click Find if visible
        elem.send_keys(Keys.ENTER)
        find_btns = self.find_all(*self.FIND_BTN, timeout=2)
        if find_btns and find_btns[0].is_displayed():
            find_btns[0].click()
        WebDriverWait(self.driver, 15, poll_frequency=0.05).until(
            lambda d: query.lower() in (self.find_visible(*self.SECTION_HEADING).text or "").lower()
        )
        self.find_all(*self.GAME_CARD, timeout=12)
        self.wait_for_images("div.grid img", require_images=True)
        self.pace()
        return self

    def open_first_game_details(self):
        # Retry once if React's 2s debounce re-renders the card grid mid-click
        for attempt in range(2):
            try:
                cards = self.find_all(*self.GAME_CARD, timeout=12)
                assert len(cards) > 0, "Expected at least one game card on /games"
                cards[0].click()
                break
            except Exception:
                if attempt == 1:
                    raise
        self.wait_for_url_contains("/games/", timeout=15)
        self.wait_for_loading()
        self.find_visible(*self.GAME_TITLE, timeout=20)
        self.wait_for_images(require_images=True)
        self.pace()
        return self
