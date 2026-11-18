from selenium.webdriver.common.by import By
from .base_page import BasePage

class SocialPage(BasePage):
    # Public Profile & Spotify
    SPOTIFY_IFRAME = (By.CSS_SELECTOR, "iframe[src*='spotify']")
    SPOTIFY_DISMISS_BTN = (By.CSS_SELECTOR, "button[title='Close Player'], button[aria-label='Close Spotify Player']")
    PROFILE_GAMERTAG = (By.CSS_SELECTOR, "h1, h2, .profile-name")

    # Friends Hub
    FRIENDS_SEARCH_INPUT = (By.CSS_SELECTOR, "input[placeholder*='friend'], input[placeholder*='Search']")
    ADD_FRIEND_BTN = (By.XPATH, "//button[contains(., 'Add Friend') or contains(., 'Requested')]")

    # Browse & Wishlist
    CATALOG_SEARCH_INPUT = (By.CSS_SELECTOR, "input[placeholder*='Search games'], input[type='search']")
    WISHLIST_ADD_BTN = (By.XPATH, "//button[contains(., 'Wishlist') or contains(@title, 'Wishlist')]")
    WISHLIST_REMOVE_BTN = (By.XPATH, "//button[contains(., 'Remove') or contains(@title, 'Remove')]")
    WISHLIST_TABLE = (By.CSS_SELECTOR, ".wishlist-container, table, div.grid")

    # Mobile Drawer Navigation
    MOBILE_HAMBURGER_BTN = (By.CSS_SELECTOR, "button:has(.fa-bars), button svg.lucide-menu, button[aria-label='Open Menu'], div.lg\\:hidden button")
    MOBILE_DRAWER = (By.CSS_SELECTOR, "aside.fixed, div.fixed.inset-y-0.left-0")
    MOBILE_DRAWER_LINK = (By.XPATH, "//aside//a[contains(@href, 'library') or contains(@href, 'wishlist')]")

    def open_public_profile(self, user_handle):
        return self.open(f"profile/{user_handle}")

    def open_friends(self):
        return self.open("friends")

    def open_browse(self):
        return self.open("browse")

    def open_wishlist(self):
        return self.open("wishlist")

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
