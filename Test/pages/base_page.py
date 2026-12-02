import time
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.by import By
from config import Config

class BasePage:
    def __init__(self, driver, base_url="https://my-gamehub.com"):
        self.driver = driver
        self.base_url = base_url.rstrip("/")
        self.wait = WebDriverWait(self.driver, Config.EXPLICIT_WAIT, poll_frequency=0.05)

    def pace(self):
        """Apply configurable SLOW_MO delay so actions are easy to follow in headed mode."""
        if Config.SLOW_MO > 0:
            time.sleep(Config.SLOW_MO)

    def wait_for_loading(self, timeout=20):
        """Wait dynamically until document is ready and LoadingScreen has finished. No arbitrary sleep."""
        # 1. Document ready state
        try:
            WebDriverWait(self.driver, timeout, poll_frequency=0.05).until(
                lambda d: d.execute_script("return document.readyState") in ("interactive", "complete")
            )
        except Exception:
            pass

        # 2. LoadingScreen ('Loading your game universe...') disappears from DOM
        try:
            WebDriverWait(self.driver, timeout, poll_frequency=0.05).until(
                lambda d: len(d.find_elements(By.XPATH, "//*[contains(text(), 'Loading your game universe')]")) == 0
            )
        except Exception:
            pass

    def open(self, path=""):
        target = f"{self.base_url}/{path.lstrip('/')}" if path else self.base_url
        self.driver.get(target)
        self.wait_for_loading()
        self.wait_for_images()
        self.pace()
        return self

    def find(self, by, locator, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT, poll_frequency=0.05)
        return w.until(EC.presence_of_element_located((by, locator)))

    def find_visible(self, by, locator, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT, poll_frequency=0.05)
        return w.until(EC.visibility_of_element_located((by, locator)))

    def find_all(self, by, locator, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT, poll_frequency=0.05)
        try:
            w.until(EC.presence_of_element_located((by, locator)))
            return self.driver.find_elements(by, locator)
        except Exception:
            return []

    def wait_for_images(self, selector="img", timeout=15):
        """Wait dynamically until all visible/eager images matching selector finish loading (complete)."""
        try:
            WebDriverWait(self.driver, timeout, poll_frequency=0.05).until(
                lambda d: d.execute_script(
                    """
                    const imgs = Array.from(document.querySelectorAll(arguments[0]));
                    if (imgs.length === 0) return true;
                    return imgs.every(img => {
                        const rect = img.getBoundingClientRect();
                        const inViewport = rect.width > 0 && rect.height > 0 &&
                                           rect.top < window.innerHeight && rect.bottom > 0;
                        if (!inViewport && img.loading === 'lazy') return true;
                        return img.complete;
                    });
                    """,
                    selector,
                )
            )
        except Exception:
            pass

    def click(self, by, locator, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT, poll_frequency=0.05)
        element = w.until(EC.element_to_be_clickable((by, locator)))
        has_image = self.driver.execute_script(
            "return arguments[0].tagName === 'IMG' || arguments[0].querySelector('img') !== null;",
            element,
        )
        element.click()
        if has_image:
            self.wait_for_images()
        self.pace()
        return element

    def type(self, by, locator, text, timeout=None, clear=True):
        element = self.find_visible(by, locator, timeout)
        if clear:
            element.clear()
        element.send_keys(text)
        self.pace()
        return element

    def get_text(self, by, locator, timeout=None):
        return self.find_visible(by, locator, timeout).text

    def get_attribute(self, by, locator, attr, timeout=None):
        return self.find(by, locator, timeout).get_attribute(attr)

    def wait_for_url_contains(self, substring, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT, poll_frequency=0.05)
        return w.until(EC.url_contains(substring))

    def get_current_url(self):
        return self.driver.current_url

    def get_toast_message(self, timeout=5):
        """Sonner toast notification reader - polls fast"""
        try:
            w = WebDriverWait(self.driver, timeout, poll_frequency=0.05)
            toast = w.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "[data-sonner-toast], div[role='status'], .sonner-toast")))
            return toast.text
        except Exception:
            return None

    def scroll_into_view(self, by, locator):
        element = self.find(by, locator)
        self.driver.execute_script("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", element)
        return element

    def execute_script(self, script, *args):
        return self.driver.execute_script(script, *args)
