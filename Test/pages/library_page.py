from selenium.webdriver.common.by import By
from .base_page import BasePage

class LibraryPage(BasePage):
    # Metrics
    TOTAL_GAMES_STAT = (By.XPATH, "//*[contains(text(), 'Games')]/following-sibling::* | //*[contains(@class, 'stat-count')]")
    TOTAL_HOURS_STAT = (By.XPATH, "//*[contains(text(), 'Hours') or contains(text(), 'Playtime')]")

    # Search & Filters
    SEARCH_INPUT = (By.CSS_SELECTOR, "input[placeholder*='Search your library'], input[placeholder*='Search'], input[type='search']")
    PLATFORM_PILL_ALL = (By.XPATH, "//button[contains(., 'All') and not(contains(., 'Platforms'))]")
    PLATFORM_PILL_STEAM = (By.XPATH, "//button[contains(., 'Steam')]")
    PLATFORM_PILL_XBOX = (By.XPATH, "//button[contains(., 'Xbox')]")
    PLATFORM_PILL_PSN = (By.XPATH, "//button[contains(., 'PlayStation') or contains(., 'PSN')]")
    PLATFORM_PILL_EPIC = (By.XPATH, "//button[contains(., 'Epic')]")

    # Sort
    SORT_SELECT = (By.CSS_SELECTOR, "select[name='sort'], select")

    # Game Cards
    GAME_CARD = (By.CSS_SELECTOR, "[data-testid='game-card'], .game-card, div.group.cursor-pointer")
    GAME_CARD_TITLE = (By.CSS_SELECTOR, "h3, h4, .game-title")

    # Backlog Roulette
    ROULETTE_TRIGGER_BTN = (By.XPATH, "//button[contains(., 'Roulette') or contains(., 'Spin') or contains(@title, 'Roulette')]")
    ROULETTE_MODAL = (By.XPATH, "//*[contains(., 'Roulette')]//ancestor::div[contains(@class, 'fixed')]")
    ROULETTE_SPIN_BTN = (By.XPATH, "//button[contains(., 'Spin') or contains(., 'Roll')]")

    # Share GamerCard Trigger — matches the button title="Export Shareable Gamer Card"
    SHARE_GAMERCARD_BTN = (By.CSS_SELECTOR, "button[title='Export Shareable Gamer Card'], button[title*='Gamer Card']")

    def open_library(self):
        return self.open("library")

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
        return self.find_all(*self.GAME_CARD)

    def open_backlog_roulette(self):
        self.click(*self.ROULETTE_TRIGGER_BTN)
        return self

    def spin_roulette(self):
        self.click(*self.ROULETTE_SPIN_BTN)
        return self

    def open_gamercard_modal(self):
        self.scroll_into_view(*self.SHARE_GAMERCARD_BTN)
        self.click(*self.SHARE_GAMERCARD_BTN)
        return self
