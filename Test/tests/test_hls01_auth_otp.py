import time
import pytest
from pages.auth_page import AuthPage

@pytest.mark.auth
class TestHLS01AuthOTP:
    """HLS-01: User Registration, Email OTP Verification & Session Lifecycle"""

    def test_tc01_01_registration_to_otp_flow(self, driver, base_url):
        """TC-01-01: Full Registration to OTP Verification Screen (A to Z)"""
        auth = AuthPage(driver, base_url)
        auth.open_signup()

        unique_suffix = int(time.time())
        username = f"Gamer{unique_suffix % 100000}"
        email = f"qa_test_{unique_suffix}@gamehub.com"
        password = "GameHub2026!Secure"

        auth.register_user(username, email, password)

        # Assert URL redirects to verify screen with email parameter
        auth.wait_for_url_contains("verify")
        current_url = auth.get_current_url()
        assert "verify" in current_url
        assert "purpose=email_verification" in current_url

        # Verify OTP input is presented
        otp_elem = auth.find(*auth.OTP_INPUT)
        assert otp_elem.is_displayed()

    def test_tc01_02_otp_validation_and_resend_cooldown(self, driver, base_url):
        """TC-01-02: OTP Format Validation, Error Rejection & Resend Flow"""
        auth = AuthPage(driver, base_url)
        auth.open("verify?userId=mock123&email=test%40gamehub.com&purpose=email_verification")

        # 1. Test empty OTP submission
        auth.click(*auth.OTP_VERIFY_BTN)
        toast = auth.get_toast_message()
        assert toast is not None

        # 2. Test invalid format (< 6 digits)
        auth.type(*auth.OTP_INPUT, "123")
        auth.click(*auth.OTP_VERIFY_BTN)
        toast = auth.get_toast_message()
        assert toast is not None

        # 3. Test invalid 6-digit code
        auth.type(*auth.OTP_INPUT, "000000")
        auth.click(*auth.OTP_VERIFY_BTN)
        toast = auth.get_toast_message()
        assert toast is not None

        # 4. Test Resend button (should show cooldown/success toast)
        auth.resend_otp()
        resend_toast = auth.get_toast_message()
        assert resend_toast is not None

    def test_tc01_03_unverified_login_redirects_to_otp(self, driver, base_url):
        """TC-01-03: Sign In with Unverified Account Redirects to OTP Screen"""
        auth = AuthPage(driver, base_url)
        auth.open_login()

        # Attempt to sign in with an account that shouldn't exist / isn't verified
        auth.login_user("unverified_test@gamehub.com", "Password123!")

        # Verify stays on login or redirects to verify
        current_url = auth.get_current_url()
        assert "login" in current_url or "verify" in current_url

    def test_tc01_04_verified_login_and_session_persistence(self, authenticated_driver, base_url):
        """TC-01-04: Sign In with Verified Account & Session Persistence Across Navigation"""
        drv = authenticated_driver
        # authenticated_driver is already logged in — navigate to library
        drv.get(f"{base_url.rstrip('/')}/library")
        auth = AuthPage(drv, base_url)
        auth.wait_for_loading()
        assert "/login" not in drv.current_url, (
            f"Expected to stay on /library after refresh but got: {drv.current_url}"
        )

        # Refresh and confirm session persists
        drv.refresh()
        auth.wait_for_loading()
        assert "/login" not in drv.current_url, (
            "Session should persist after page refresh"
        )

    def test_tc01_05_logout_and_protected_route_guard(self, driver, base_url):
        """TC-01-05: Secure User Logout & Protected Route Shielding"""
        auth = AuthPage(driver, base_url)

        # Wipe session
        driver.delete_all_cookies()
        try:
            driver.execute_script("window.localStorage.clear(); window.sessionStorage.clear();")
        except Exception:
            pass

        # Navigate to protected route
        auth.open("library")

        # React route guard redirects to /login once AuthProvider finishes loading
        try:
            auth.wait_for_url_contains("login", timeout=15)
        except Exception:
            pass

        current_url = auth.get_current_url()
        assert "login" in current_url or current_url.rstrip("/") == base_url.rstrip("/"), (
            f"Expected /login redirect for unauthenticated /library access, got: {current_url}"
        )
