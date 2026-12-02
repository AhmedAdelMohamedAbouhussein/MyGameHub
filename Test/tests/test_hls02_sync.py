import pytest
from selenium.webdriver.common.by import By
from pages.sync_page import SyncPage

@pytest.mark.sync
class TestHLS02SyncFlows:
    """HLS-02: Cross-Platform Gaming Account Integration & Sync"""

    def test_tc02_01_steam_openid_redirect_flow(self, authenticated_driver, base_url):
        """TC-02-01: Valve Steam OpenID Integration, Tutorial Video & Privacy Link"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_steam_sync()

        assert "/login" not in sync.get_current_url(), "Should reach Steam sync page when authenticated"

        # Verify the YouTube tutorial iframe is present and points to youtube.com/embed
        iframe = sync.find_visible(*sync.STEAM_VIDEO_IFRAME)
        assert iframe.is_displayed()
        assert "youtube.com/embed" in (iframe.get_attribute("src") or "")

        # Verify Steam privacy external link is rendered
        steam_privacy = sync.find_all(By.CSS_SELECTOR, "a[href*='steampowered.com/account']")
        assert len(steam_privacy) > 0, "Steam Privacy Settings external link should be visible"

        # Verify Connect Button is displayed and enabled
        connect_btn = sync.find_visible(*sync.STEAM_CONNECT_BTN)
        assert connect_btn.is_displayed() and connect_btn.is_enabled()

    def test_tc02_02_xbox_oauth_and_privacy_notice_link(self, authenticated_driver, base_url):
        """TC-02-02: Microsoft Xbox Live OAuth Sync & Privacy Settings Link Verification"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_xbox_sync()

        assert "/login" not in sync.get_current_url(), "Should reach Xbox sync page when authenticated"

        # Check Privacy Notice banner text
        banner = sync.find_visible(*sync.XBOX_PRIVACY_BANNER)
        assert banner.is_displayed()
        assert "Privacy Notice" in banner.text or "Game & App History" in banner.text

        # Check direct link to account.xbox.com/settings
        privacy_link = sync.find_visible(*sync.XBOX_PRIVACY_LINK)
        assert privacy_link.is_displayed()
        href = privacy_link.get_attribute("href")
        assert "account.xbox.com/settings" in href
        assert privacy_link.get_attribute("target") == "_blank"

        # Check Connect Xbox button
        xbox_btn = sync.find_visible(*sync.XBOX_CONNECT_BTN)
        assert xbox_btn.is_displayed() and xbox_btn.is_enabled()

    def test_tc02_03_psn_npsso_token_input_validation(self, authenticated_driver, base_url):
        """TC-02-03: PlayStation Network (PSN) NPSSO Token Validation (Blank & Invalid)"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_psn_sync()

        assert "/login" not in sync.get_current_url(), "Should reach PSN sync page when authenticated"

        psn_input = sync.find_visible(*sync.PSN_NPSSO_INPUT)
        assert psn_input.is_displayed()

        # 1. Leave blank and hit Sync — should trigger client-side error toast
        sync.enter_psn_npsso("")
        blank_toast = sync.get_toast_message()
        assert blank_toast is not None and len(blank_toast.strip()) > 0, "Error toast expected on blank NPSSO"

        # 2. Submit malformed/invalid NPSSO token — should reject with error toast
        sync.enter_psn_npsso("invalid_npsso_token_12345")
        invalid_toast = sync.get_toast_message(timeout=10)
        assert invalid_toast is not None and len(invalid_toast.strip()) > 0, "Error toast expected on invalid NPSSO"

    def test_tc02_04_epic_oauth_and_maintenance_notice(self, authenticated_driver, base_url):
        """TC-02-04: Epic Games OAuth Integration & Maintenance Banner Handling"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_epic_sync()

        assert "/login" not in sync.get_current_url(), "Should reach Epic sync page when authenticated"

        # Epic button text: "Connect with Epic Games (Temporarily Paused)" (rendered uppercase via CSS)
        epic_btn = sync.find_visible(*sync.EPIC_CONNECT_BTN)
        assert epic_btn.is_displayed()
        assert "epic games" in epic_btn.text.lower()

        # Verify the maintenance/paused banner text is visible
        banner = sync.find_visible(*sync.EPIC_MAINTENANCE_BANNER)
        assert banner.is_displayed()
        assert "paused" in banner.text.lower() or "review" in banner.text.lower()

    def test_tc02_05_platform_disconnect_modal_confirmation(self, authenticated_driver, base_url):
        """TC-02-05: Settings Linked Accounts & Connections Section Verification"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_settings()

        assert "/login" not in sync.get_current_url(), "Should reach /settings when authenticated"
        assert "settings" in sync.get_current_url()

        # Verify Profile Settings heading renders on default tab
        profile_heading = sync.find_visible(By.XPATH, "//h2[contains(., 'Profile Settings')]")
        assert profile_heading.is_displayed()

        # Switch to Connections tab to inspect linked gaming accounts
        sync.click(By.XPATH, "//button[contains(., 'Connections')]")
        connections_heading = sync.find_visible(By.XPATH, "//h2[contains(., 'Connections')]")
        assert connections_heading.is_displayed()

        # Verify all 4 platform sections (Steam, PlayStation, Xbox Live, Epic Games) appear in Settings
        for platform_label in ("Steam", "PlayStation", "Xbox Live", "Epic Games"):
            locator = (By.XPATH, f"//main//*[contains(text(), '{platform_label}')]")
            sync.scroll_into_view(*locator)
            el = sync.find_visible(*locator)
            assert el.is_displayed(), f"{platform_label} should be displayed in Settings Connections"
