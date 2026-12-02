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

    # Header / Navigation / Profile dropdown (desktop + mobile fallback)
    NAVBAR_USER_AVATAR = (By.CSS_SELECTOR, "img[alt*='User'], img[alt*='Profile'], img[alt*='avatar'], [data-testid='user-avatar']")
    USER_PROFILE_BUTTON = (By.CSS_SELECTOR, "header div.hidden.lg\\:block.relative button")
    MOBILE_MENU_BUTTON = (By.CSS_SELECTOR, "header div.lg\\:hidden button, header button.lg\\:hidden")
    LOGOUT_BTN = (By.XPATH, "//button[.//span[text()='Logout'] or normalize-space(.)='Logout' or contains(., 'Sign Out')]")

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
        # Open desktop account dropdown if visible, otherwise open mobile hamburger menu
        user_btns = [b for b in self.find_all(*self.USER_PROFILE_BUTTON, timeout=2) if b.is_displayed()]
        if user_btns:
            user_btns[0].click()
            self.pace()
        else:
            mobile_btns = [b for b in self.find_all(*self.MOBILE_MENU_BUTTON, timeout=2) if b.is_displayed()]
            if mobile_btns:
                mobile_btns[0].click()
                self.pace()
        self.click(*self.LOGOUT_BTN)
        return self
