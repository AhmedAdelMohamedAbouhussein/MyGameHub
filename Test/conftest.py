import os
import pytest
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.service import Service as ChromeService
from selenium.webdriver.chrome.options import Options as ChromeOptions
from selenium.webdriver.edge.service import Service as EdgeService
from selenium.webdriver.edge.options import Options as EdgeOptions
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.by import By
from webdriver_manager.chrome import ChromeDriverManager
from webdriver_manager.microsoft import EdgeChromiumDriverManager
from config import Config


def pytest_addoption(parser):
    parser.addoption("--env", action="store", default="prod", help="Environment: 'local' or 'prod'")
    parser.addoption("--browser-name", action="store", default=Config.BROWSER, help="Browser: 'chrome' or 'edge'")
    parser.addoption("--headless", action="store", default=str(Config.HEADLESS), help="Headless: 'true' or 'false'")


@pytest.fixture(scope="session")
def base_url(request):
    env_choice = request.config.getoption("--env").lower()
    if env_choice == "local":
        return Config.LOCAL_FRONTEND_URL
    return Config.FRONTEND_URL


@pytest.fixture(scope="session")
def backend_url(request):
    env_choice = request.config.getoption("--env").lower()
    if env_choice == "local":
        return Config.LOCAL_BACKEND_URL
    return Config.BACKEND_URL


def _build_driver(request):
    """Factory — builds a WebDriver with clean startup (no data: ghost tabs)."""
    browser = request.config.getoption("--browser-name").lower()
    headless = request.config.getoption("--headless").lower() in ("true", "1", "yes")

    if browser == "edge":
        options = EdgeOptions()
        if headless:
            options.add_argument("--headless=new")
        options.add_argument("--window-size=1920,1080")
        options.add_argument("--disable-gpu")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        options.add_argument("--no-first-run")
        options.add_argument("--no-default-browser-check")
        options.add_argument("--disable-extensions")
        options.add_argument("--homepage=about:blank")
        try:
            service = EdgeService(EdgeChromiumDriverManager().install())
            drv = webdriver.Edge(service=service, options=options)
        except Exception:
            drv = webdriver.Edge(options=options)
    else:
        options = ChromeOptions()
        if headless:
            options.add_argument("--headless=new")
        options.add_argument("--window-size=1920,1080")
        options.add_argument("--disable-gpu")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        options.add_argument("--disable-blink-features=AutomationControlled")
        options.add_argument("--no-first-run")
        options.add_argument("--no-default-browser-check")
        options.add_argument("--disable-extensions")
        options.add_argument("--disable-popup-blocking")
        options.add_argument("--homepage=about:blank")
        options.add_experimental_option("excludeSwitches", ["enable-automation"])
        options.add_experimental_option("useAutomationExtension", False)
        options.add_experimental_option("prefs", {
            "profile.default_content_setting_values.notifications": 2,
            "credentials_enable_service": False,
            "profile.password_manager_enabled": False,
        })
        try:
            service = ChromeService(ChromeDriverManager().install())
            drv = webdriver.Chrome(service=service, options=options)
        except Exception:
            drv = webdriver.Chrome(options=options)

    drv.implicitly_wait(Config.IMPLICIT_WAIT)
    return drv


def _capture_screenshot(drv, test_name):
    """Save screenshot on test failure."""
    try:
        screenshots_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "screenshots")
        os.makedirs(screenshots_dir, exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        screenshot_path = os.path.join(screenshots_dir, f"{test_name}_{timestamp}.png")
        drv.save_screenshot(screenshot_path)
        print(f"\n[Screenshot captured]: {screenshot_path}")
    except Exception as e:
        print(f"Failed to capture screenshot: {e}")


# ---------------------------------------------------------------------------
# Function-scoped unauthenticated driver
# Independent fresh browser started and closed for EACH test.
# ---------------------------------------------------------------------------
@pytest.fixture(scope="function")
def driver(request):
    drv = _build_driver(request)
    yield drv
    if hasattr(request.node, "rep_call") and request.node.rep_call.failed:
        _capture_screenshot(drv, request.node.name)
    drv.quit()


# ---------------------------------------------------------------------------
# Function-scoped authenticated driver
# Independent fresh browser started, logged in, and closed for EACH test.
# ---------------------------------------------------------------------------
@pytest.fixture(scope="function")
def authenticated_driver(request, base_url):
    drv = _build_driver(request)

    email = Config.TEST_EMAIL
    password = Config.TEST_PASSWORD

    if not email or not password:
        drv.quit()
        pytest.skip(
            "TEST_EMAIL and TEST_PASSWORD must be set in config.py or as "
            "environment variables to run authenticated tests."
        )

    # Navigate to login and authenticate
    drv.get(f"{base_url.rstrip('/')}/login")
    wait = WebDriverWait(drv, Config.EXPLICIT_WAIT)

    # Wait for LoadingScreen if present
    try:
        WebDriverWait(drv, 15).until(
            EC.invisibility_of_element_located((By.XPATH, "//*[contains(text(), 'Loading your game universe')]"))
        )
    except Exception:
        pass

    email_input = wait.until(EC.presence_of_element_located(("name", "email")))
    email_input.clear()
    email_input.send_keys(email)
    drv.find_element("name", "password").send_keys(password)
    drv.find_element("css selector", "button[type='submit']").click()

    try:
        wait.until(lambda d: "/login" not in d.current_url)
    except Exception:
        drv.quit()
        pytest.skip(
            f"Login failed for '{email}'. "
            "Check TEST_EMAIL / TEST_PASSWORD in config.py."
        )

    # Wait for target post-login page to finish loading
    try:
        WebDriverWait(drv, 20).until(
            EC.invisibility_of_element_located((By.XPATH, "//*[contains(text(), 'Loading your game universe')]"))
        )
    except Exception:
        pass

    yield drv

    if hasattr(request.node, "rep_call") and request.node.rep_call.failed:
        _capture_screenshot(drv, request.node.name)
    drv.quit()


# ---------------------------------------------------------------------------
# Test report hook
# ---------------------------------------------------------------------------
@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()
    setattr(item, "rep_" + rep.when, rep)
