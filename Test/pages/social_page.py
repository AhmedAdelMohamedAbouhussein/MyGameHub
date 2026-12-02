from selenium.webdriver.common.by import By
from .base_page import BasePage

class SocialPage(BasePage):
    # Public Profile & Spotify
    SPOTIFY_IFRAME = (By.CSS_SELECTOR, "iframe[src*='spotify']")
    SPOTIFY_DISMISS_BTN = (By.CSS_SELECTOR, "button[title='Close Player'], button[aria-label='Close Spotify Player']")
    PROFILE_GAMERTAG = (By.CSS_SELECTOR, "h1, h2, .profile-name")

    # Friends Hub
    FRIENDS_HEADING = (By.XPATH, "//h1[contains(., 'Social Hub') or contains(., 'Friends')]")
    FRIENDS_SEARCH_INPUT = (By.CSS_SELECTOR, "input[placeholder*='Filter by name'], input[placeholder*='friend'], input[placeholder*='Search']")
    ADD_FRIEND_BTN = (By.XPATH, "//button[contains(., 'Add Friend') or contains(., 'Requested')]")

    # Browse & Wishlist
    CATALOG_SEARCH_INPUT = (By.CSS_SELECTOR, "input[placeholder*='Search games'], input[type='search']")
    BROWSE_GAME_CARD = (By.CSS_SELECTOR, "div.grid > div.group.cursor-pointer")
    WISHLIST_HEADING = (By.XPATH, "//h1[contains(., 'Wishlist') or contains(., 'Asset')]")
    WISHLIST_ADD_BTN = (By.XPATH, "//button[contains(., 'Wishlist') or contains(@title, 'Wishlist')]")
    WISHLIST_REMOVE_BTN = (By.XPATH, "//button[contains(., 'Remove') or contains(@title, 'Remove')]")
    WISHLIST_TABLE = (By.CSS_SELECTOR, ".wishlist-container, table, div.grid")

    # Mobile Drawer Navigation
    MOBILE_HAMBURGER_BTN = (By.CSS_SELECTOR, "header div.lg\\:hidden button, header button.lg\\:hidden, button[aria-label='Open Menu']")
    MOBILE_DRAWER = (By.CSS_SELECTOR, "aside.fixed, div.fixed.inset-y-0, div.fixed.inset-0")
    MOBILE_DRAWER_LINK = (By.XPATH, "//a[contains(@href, 'library') or contains(@href, 'wishlist')]")

    def open_public_profile(self, user_handle):
        self.open(f"profile/{user_handle}")
        self.wait_for_images()
        return self

    def open_friends(self):
        return self.open("friends")

    def open_browse(self):
        self.open("games")
        # Wait for lazy-loaded BrowseGamesPage chunk & search input to finish mounting
        self.wait_for_loading()
        self.find_visible(*self.CATALOG_SEARCH_INPUT, timeout=20)
        self.find_all(*self.BROWSE_GAME_CARD, timeout=10)
        self.wait_for_images("div.grid img", require_images=True)
        self.pace()
        return self

    def open_wishlist(self):
        self.open("wishlist")
        self.wait_for_images()
        return self

    def dismiss_spotify_player(self):
        self.click(*self.SPOTIFY_DISMISS_BTN)
        return self

    def search_friend(self, query):
        self.type(*self.FRIENDS_SEARCH_INPUT, query)
        return self

    def click_add_friend(self):
        self.click(*self.ADD_FRIEND_BTN)
        return self

    def toggle_mobile_drawer(self):
        self.click(*self.MOBILE_HAMBURGER_BTN)
        return self
