from selenium.webdriver.common.by import By
from .base_page import BasePage

class GamerCardModalPage(BasePage):
    # Modal root & themes
    MODAL_TITLE = (By.XPATH, "//h2[contains(., 'Shareable Gamer Card')]")
    THEME_MIDNIGHT = (By.XPATH, "//button[contains(., 'Midnight')]")
    THEME_CYBERPUNK = (By.XPATH, "//button[contains(., 'Synthwave')]")
    THEME_OBSIDIAN = (By.XPATH, "//button[contains(., 'Obsidian')]")

    # Card Elements
    CARD_CONTAINER = (By.CSS_SELECTOR, "div.rounded-3xl.shadow-2xl[style*='background']")
    MASTERPIECE_BANNER = (By.XPATH, "//*[contains(., 'The Masterpiece')]//ancestor::div[contains(@class, 'rounded-2xl')]")
    MASTERPIECE_IMG = (By.CSS_SELECTOR, "div.h-52 img, div.h-60 img")
    TOP_GAMES_IMGS = (By.CSS_SELECTOR, ".grid-cols-3 img")

    # Actions
    DOWNLOAD_PNG_BTN = (By.XPATH, "//button[contains(., 'Download PNG') or contains(., 'Generating...')]")
    COPY_IMAGE_BTN = (By.XPATH, "//button[contains(., 'Copy Image') or contains(., 'Copied Image!') or contains(., 'Preparing...')]")
    SHARE_BTN = (By.XPATH, "//button[contains(., 'Share') and not(contains(., 'GamerCard'))]")
    CLOSE_MODAL_BTN = (By.CSS_SELECTOR, "button[aria-label='Close']")

    def is_open(self):
        return len(self.find_all(*self.MODAL_TITLE)) > 0

    def select_theme(self, theme_name):
        t = theme_name.lower()
        if "synth" in t or "purple" in t or "cyber" in t:
            self.click(*self.THEME_CYBERPUNK)
        elif "gold" in t or "obsidian" in t:
            self.click(*self.THEME_OBSIDIAN)
        else:
            self.click(*self.THEME_MIDNIGHT)
        return self

    def click_download_png(self):
        self.click(*self.DOWNLOAD_PNG_BTN)
        return self

    def click_copy_image(self):
        self.click(*self.COPY_IMAGE_BTN)
        return self

    def click_share(self):
        self.click(*self.SHARE_BTN)
        return self

    def close_modal(self):
        self.click(*self.CLOSE_MODAL_BTN)
        return self

    def get_card_images_data_status(self):
        """Inspects all <img> in the card to verify none have broken or transparent srcs"""
        script = """
        const imgs = Array.from(document.querySelectorAll("div.rounded-3xl img"));
        return imgs.map(img => ({
            src: img.src,
            isDataUrl: img.src.startsWith('data:'),
            complete: img.complete,
            naturalWidth: img.naturalWidth
        }));
        """
        return self.execute_script(script)
