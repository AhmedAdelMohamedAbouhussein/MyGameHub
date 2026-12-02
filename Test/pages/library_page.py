from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select
from .base_page import BasePage

class LibraryPage(BasePage):
    # Metrics
    TOTAL_GAMES_STAT = (By.XPATH, "//*[contains(text(), 'Games')]/following-sibling::* | //*[contains(@class, 'stat-count')]")
    TOTAL_HOURS_STAT = (By.XPATH, "//*[contains(text(), 'Hours') or contains(text(), 'Playtime')]")

    # Search & Filters
    SEARCH_INPUT = (By.CSS_SELECTOR, "input[placeholder*='Search your library'], input[placeholder*='Search'], input[type='search']")
    PLATFORM_PILL_ALL = (By.XPATH, "//button[contains(., 'All Games') or (contains(., 'All') and not(contains(., 'Platforms')))]")
    PLATFORM_PILL_STEAM = (By.XPATH, "//button[contains(., 'Steam')]")
    PLATFORM_PILL_XBOX = (By.XPATH, "//button[contains(., 'Xbox')]")
    PLATFORM_PILL_PSN = (By.XPATH, "//button[contains(., 'PlayStation') or contains(., 'PSN')]")
    PLATFORM_PILL_EPIC = (By.XPATH, "//button[contains(., 'Epic')]")

    # Sort
    SORT_SELECT = (By.CSS_SELECTOR, "select")

    # Game Cards & Empty State (exclude the col-span-full Library Empty placeholder)
    GAME_CARD = (By.CSS_SELECTOR, "div.grid.pb-20 > div.animate-in:not(.col-span-full)")
    GAME_CARD_TITLE = (By.CSS_SELECTOR, "h3, h4, .game-title")
    EMPTY_STATE = (By.XPATH, "//h3[contains(., 'Library Empty')] | //button[contains(., 'Clear Filters')]")

    # Backlog Roulette
    ROULETTE_TRIGGER_BTN = (By.CSS_SELECTOR, "button[title*='Roulette']")
    ROULETTE_MODAL = (By.XPATH, "//h2[contains(., 'Backlog Roulette')]//ancestor::div[contains(@class, 'fixed')]")
    ROULETTE_SPIN_BTN = (By.XPATH, "//button[contains(., 'Spin') or contains(., 'Re-Spin') or contains(., 'Roll')]")
    ROULETTE_CLOSE_BTN = (By.CSS_SELECTOR, "button[aria-label='Close']")

    # Share GamerCard Trigger — matches the button title="Export Shareable Gamer Card"
    SHARE_GAMERCARD_BTN = (By.CSS_SELECTOR, "button[title='Export Shareable Gamer Card'], button[title*='Gamer Card']")

    def open_library(self):
        self.open("library")
        # Wait for library search bar (and any fetched game cards) then wait for cover images
        self.find_visible(*self.SEARCH_INPUT)
        if self.find_all(*self.GAME_CARD, timeout=2):
            self.wait_for_images("div.grid.pb-20 img", require_images=True)
        self.pace()
        return self

    def search_game(self, query):
        self.type(*self.SEARCH_INPUT, query)
        return self

    def filter_by_platform(self, platform_name):
        p = platform_name.lower()
        if "steam" in p:
            self.click(*self.PLATFORM_PILL_STEAM)
        elif "xbox" in p:
            self.click(*self.PLATFORM_PILL_XBOX)
        elif "psn" in p or "playstation" in p:
            self.click(*self.PLATFORM_PILL_PSN)
        elif "epic" in p:
            self.click(*self.PLATFORM_PILL_EPIC)
        else:
            self.click(*self.PLATFORM_PILL_ALL)
        return self

    def get_game_cards(self):
        return self.find_all(*self.GAME_CARD, timeout=3)

    def select_sort(self, value):
        select_elem = self.find_visible(*self.SORT_SELECT)
        Select(select_elem).select_by_value(value)
        self.pace()
        return self

    def open_backlog_roulette(self):
        self.click(*self.ROULETTE_TRIGGER_BTN)
        return self

    def spin_roulette(self):
        self.click(*self.ROULETTE_SPIN_BTN)
        return self

    def open_gamercard_modal(self):
        self.scroll_into_view(*self.SHARE_GAMERCARD_BTN)
        self.click(*self.SHARE_GAMERCARD_BTN)
        self.find_visible(By.CSS_SELECTOR, "div.rounded-3xl.shadow-2xl[style*='background']")
        self.wait_for_images("div.rounded-3xl img", require_images=True)
        self.pace()
        return self
