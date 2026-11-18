from selenium.webdriver.common.by import By
from .base_page import BasePage

class AuthPage(BasePage):
    # Registration Selectors
    SIGNUP_NAME_INPUT = (By.NAME, "username")
    SIGNUP_EMAIL_INPUT = (By.NAME, "email")
    SIGNUP_PASSWORD_INPUT = (By.NAME, "password")
    SIGNUP_SUBMIT_BTN = (By.CSS_SELECTOR, "button[type='submit']")

    # Login Selectors
    LOGIN_EMAIL_INPUT = (By.NAME, "email")
    LOGIN_PASSWORD_INPUT = (By.NAME, "password")
    LOGIN_SUBMIT_BTN = (By.CSS_SELECTOR, "button[type='submit']")
    LOGIN_REMEMBER_ME = (By.NAME, "rememberMe")

    # OTP Verification Selectors
    OTP_INPUT = (By.CSS_SELECTOR, "input[placeholder*='6-digit'], input[placeholder*='OTP'], input[type='text']")
    OTP_VERIFY_BTN = (By.XPATH, "//button[contains(., 'Verify OTP') or contains(., 'Verify')]")
    OTP_RESEND_BTN = (By.XPATH, "//button[contains(., 'Resend') or contains(., 'resend')]")

    # Header / Navigation / Profile dropdown
    NAVBAR_USER_AVATAR = (By.CSS_SELECTOR, "img[alt*='User'], img[alt*='Profile'], img[alt*='avatar'], [data-testid='user-avatar']")
    USER_PROFILE_BUTTON = (By.CSS_SELECTOR, "button[aria-label*='profile'], button[aria-label*='user'], [data-testid='user-menu-btn']")
    LOGOUT_BTN = (By.XPATH, "//button[contains(., 'Logout') or contains(., 'Sign Out') or contains(., 'Log out')]")

    # --- Actions ---
    def open_signup(self):
        return self.open("signup")

    def open_login(self):
        return self.open("login")

    def register_user(self, username, email, password):
        self.type(*self.SIGNUP_NAME_INPUT, username)
        self.type(*self.SIGNUP_EMAIL_INPUT, email)
        self.type(*self.SIGNUP_PASSWORD_INPUT, password)
        self.click(*self.SIGNUP_SUBMIT_BTN)
        return self

    def enter_otp_and_verify(self, code):
        self.type(*self.OTP_INPUT, code)
        self.click(*self.OTP_VERIFY_BTN)
        return self

    def resend_otp(self):
        self.click(*self.OTP_RESEND_BTN)
        return self

    def login_user(self, email, password, remember_me=False):
        self.type(*self.LOGIN_EMAIL_INPUT, email)
        self.type(*self.LOGIN_PASSWORD_INPUT, password)
        if remember_me:
            try:
                self.click(*self.LOGIN_REMEMBER_ME)
            except Exception:
                pass
        self.click(*self.LOGIN_SUBMIT_BTN)
        return self

    def is_logged_in(self):
        return len(self.find_all(By.XPATH, "//a[contains(@href, 'library')] | //a[contains(@href, 'profile')]")) > 0

    def logout_user(self):
        # Open user menu if present
        try:
            user_btns = self.find_all(*self.USER_PROFILE_BUTTON)
            if user_btns:
                user_btns[0].click()
        except Exception:
            pass
        self.click(*self.LOGOUT_BTN)
        return self
