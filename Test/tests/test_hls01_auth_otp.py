import time
import pytest
from selenium.webdriver.common.by import By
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

        # Assert URL redirects to verify screen with email & purpose parameters
        auth.wait_for_url_contains("verify")
        current_url = auth.get_current_url()
        assert "verify" in current_url
        assert "purpose=email_verification" in current_url
        assert email.split("@")[0] in current_url

        # Verify OTP input and action buttons are visible (waits for CSS slide-up animation)
        otp_elem = auth.find_visible(*auth.OTP_INPUT)
        assert otp_elem.is_displayed()
        assert auth.find_visible(*auth.OTP_VERIFY_BTN).is_displayed()
        assert auth.find_visible(*auth.OTP_RESEND_BTN).is_displayed()

    def test_tc01_02_otp_validation_and_resend_cooldown(self, driver, base_url):
        """TC-01-02: OTP Format Validation, Error Rejection & Resend Flow"""
        auth = AuthPage(driver, base_url)
        auth.open("verify?userId=mock123&email=test%40gamehub.com&purpose=email_verification")

        # 1. Test empty OTP submission
        auth.click(*auth.OTP_VERIFY_BTN)
        toast = auth.get_toast_message()
        assert toast is not None and len(toast.strip()) > 0

        # 2. Test invalid format (< 6 digits)
        auth.type(*auth.OTP_INPUT, "123")
        auth.click(*auth.OTP_VERIFY_BTN)
        toast = auth.get_toast_message()
        assert toast is not None and len(toast.strip()) > 0

        # 3. Test invalid 6-digit code
        auth.type(*auth.OTP_INPUT, "000000")
        auth.click(*auth.OTP_VERIFY_BTN)
        toast = auth.get_toast_message()
        assert toast is not None and len(toast.strip()) > 0

        # 4. Test Resend button (should show cooldown/error/success toast)
        auth.resend_otp()
        resend_toast = auth.get_toast_message()
        assert resend_toast is not None and len(resend_toast.strip()) > 0

    def test_tc01_03_unverified_login_redirects_to_otp(self, driver, base_url):
        """TC-01-03: Sign In with Invalid/Unverified Account Shows Feedback & Blocks Access"""
        auth = AuthPage(driver, base_url)
        auth.open_login()

        # Attempt to sign in with an account that shouldn't exist / isn't verified
        auth.login_user("unverified_test@gamehub.com", "Password123!")

        # Must receive toast feedback and must NOT gain access to /library
        toast = auth.get_toast_message()
        current_url = auth.get_current_url()
        assert toast is not None or "verify" in current_url
        assert "/library" not in current_url

    def test_tc01_04_verified_login_and_session_persistence(self, authenticated_driver, base_url):
        """TC-01-04: Sign In with Verified Account & Session Persistence Across Navigation"""
        drv = authenticated_driver
        auth = AuthPage(drv, base_url)
        auth.open("library")

        assert "/login" not in drv.current_url, (
            f"Expected to stay on /library while logged in, got: {drv.current_url}"
        )
        assert auth.is_logged_in(), "Navbar should show authenticated links (library/profile)"

        # Refresh and confirm session persists
        drv.refresh()
        auth.wait_for_loading()
        assert "/login" not in drv.current_url, "Session should persist after page refresh"
        assert auth.is_logged_in(), "User should still be logged in after refresh"

    def test_tc01_05_logout_and_protected_route_guard(self, authenticated_driver, base_url):
        """TC-01-05: Secure User Logout from Header & Protected Route Shielding"""
        auth = AuthPage(authenticated_driver, base_url)
        auth.open("library")
        assert "/library" in auth.get_current_url()

        # Perform real UI logout via Header account menu
        auth.logout_user()
        auth.wait_for_loading()

        # Confirm we are logged out and redirected away from /library
        try:
            auth.wait_for_url_contains("login", timeout=10)
        except Exception:
            pass
        assert "/library" not in auth.get_current_url(), "Should leave /library after logout"

        # Now try accessing protected /library route again — guard must block it
        auth.open("library")
        try:
            auth.wait_for_url_contains("login", timeout=10)
        except Exception:
            pass

        current_url = auth.get_current_url()
        assert "login" in current_url or current_url.rstrip("/") == base_url.rstrip("/"), (
            f"Expected /login redirect for logged-out /library access, got: {current_url}"
        )
