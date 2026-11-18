from selenium.webdriver.common.by import By
from .base_page import BasePage

class SyncPage(BasePage):
    # Steam Selectors
    STEAM_CONNECT_BTN = (By.XPATH, "//button[contains(., 'Connect with Steam')] | //a[contains(@href, '/api/sync/steam')]")
    STEAM_VIDEO_IFRAME = (By.CSS_SELECTOR, "iframe[src*='youtube.com/embed']")

    # Xbox Selectors
    XBOX_CONNECT_BTN = (By.XPATH, "//button[contains(., 'Connect with Xbox')] | //a[contains(@href, '/api/sync/xbox')]")
    XBOX_PRIVACY_LINK = (By.CSS_SELECTOR, "a[href*='account.xbox.com/settings']")
    XBOX_PRIVACY_BANNER = (By.XPATH, "//*[contains(text(), 'Privacy Notice') or contains(., 'Privacy Notice:')]")

    # PSN Selectors
    PSN_NPSSO_INPUT = (By.CSS_SELECTOR, "input[placeholder*='64-character'], input[placeholder*='NPSSO']")
    PSN_SYNC_BTN = (By.XPATH, "//button[contains(., 'Sync with PlayStation') or contains(., 'Sync')]")
    PSN_SONY_DIRECT_LINK = (By.CSS_SELECTOR, "a[href*='sony'], a[href*='playstation']")

    # Epic Selectors
    EPIC_CONNECT_BTN = (By.XPATH, "//button[contains(., 'Connect with Epic Games')]")
    EPIC_MAINTENANCE_BANNER = (By.XPATH, "//*[contains(., 'temporarily paused') or contains(., 'Brand Review') or contains(., 'Epic Games Sync')]")

    # Settings / Unlink Selectors
    SETTINGS_LINKED_ACCOUNTS_TAB = (By.XPATH, "//button[contains(., 'Linked Accounts') or contains(., 'Accounts')] | //a[contains(@href, 'settings')]")
    DISCONNECT_BTN = (By.XPATH, "//button[contains(., 'Disconnect') or contains(., 'Unlink')]")
    CONFIRM_DISCONNECT_BTN = (By.XPATH, "//button[contains(., 'Confirm') or contains(., 'Yes, Disconnect')]")

    def open_steam_sync(self):
        return self.open("library/sync/steam")

    def open_xbox_sync(self):
        return self.open("library/sync/xbox")

    def open_psn_sync(self):
        return self.open("library/sync/psn")

    def open_epic_sync(self):
        return self.open("library/sync/epic")

    def open_settings(self):
        return self.open("settings")

    def click_connect_steam(self):
        self.click(*self.STEAM_CONNECT_BTN)
        return self

    def click_connect_xbox(self):
        self.click(*self.XBOX_CONNECT_BTN)
        return self

    def enter_psn_npsso(self, npsso_token):
        elem = self.scroll_into_view(*self.PSN_NPSSO_INPUT)
        elem.clear()
        elem.send_keys(npsso_token)
        self.click(*self.PSN_SYNC_BTN)
        return self

    def click_connect_epic(self):
        self.scroll_into_view(*self.EPIC_CONNECT_BTN)
        self.click(*self.EPIC_CONNECT_BTN)
        return self

    def disconnect_platform(self):
        self.click(*self.DISCONNECT_BTN)
        self.click(*self.CONFIRM_DISCONNECT_BTN)
        return self
