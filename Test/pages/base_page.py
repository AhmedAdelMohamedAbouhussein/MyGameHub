import time
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.by import By
from config import Config

class BasePage:
    def __init__(self, driver, base_url="https://my-gamehub.com"):
        self.driver = driver
        self.base_url = base_url.rstrip("/")
        self.wait = WebDriverWait(self.driver, Config.EXPLICIT_WAIT)

    def wait_for_loading(self, timeout=25):
        """Wait for GameHub full-screen LoadingScreen ('Loading your game universe...') to disappear."""
        time.sleep(0.3)
        try:
            WebDriverWait(self.driver, timeout).until(
                EC.invisibility_of_element_located((By.XPATH, "//*[contains(text(), 'Loading your game universe')]"))
            )
        except Exception:
            pass

    def open(self, path=""):
        target = f"{self.base_url}/{path.lstrip('/')}" if path else self.base_url
        self.driver.get(target)
        self.wait_for_loading()
        return self

    def find(self, by, locator, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT)
        return w.until(EC.presence_of_element_located((by, locator)))

    def find_visible(self, by, locator, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT)
        return w.until(EC.visibility_of_element_located((by, locator)))

    def find_all(self, by, locator, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT)
        try:
            w.until(EC.presence_of_element_located((by, locator)))
            return self.driver.find_elements(by, locator)
        except Exception:
            return []

    def click(self, by, locator, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT)
        element = w.until(EC.element_to_be_clickable((by, locator)))
        element.click()
        return element

    def type(self, by, locator, text, timeout=None, clear=True):
        element = self.find_visible(by, locator, timeout)
        if clear:
            element.clear()
        element.send_keys(text)
        return element

    def get_text(self, by, locator, timeout=None):
        return self.find_visible(by, locator, timeout).text

    def get_attribute(self, by, locator, attr, timeout=None):
        return self.find(by, locator, timeout).get_attribute(attr)

    def wait_for_url_contains(self, substring, timeout=None):
        w = WebDriverWait(self.driver, timeout or Config.EXPLICIT_WAIT)
        return w.until(EC.url_contains(substring))

    def get_current_url(self):
        return self.driver.current_url

    def get_toast_message(self, timeout=7):
        """Sonner toast notification reader"""
        try:
            w = WebDriverWait(self.driver, timeout)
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
