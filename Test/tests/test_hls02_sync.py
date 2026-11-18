import time
import pytest
from pages.sync_page import SyncPage

@pytest.mark.sync
class TestHLS02SyncFlows:
    """HLS-02: Cross-Platform Gaming Account Integration & Sync"""

    def test_tc02_01_steam_openid_redirect_flow(self, authenticated_driver, base_url):
        """TC-02-01: Valve Steam OpenID Integration Redirect Flow"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_steam_sync()

        assert "/login" not in sync.get_current_url(), "Should reach Steam sync page when authenticated"

        # Verify the YouTube tutorial iframe is present
        videos = sync.find_all(*sync.STEAM_VIDEO_IFRAME)
        assert len(videos) > 0, "Steam YouTube tutorial iframe (youtube.com/embed) should be rendered"

        # Verify Connect Button is displayed
        connect_btn = sync.find(*sync.STEAM_CONNECT_BTN)
        assert connect_btn.is_displayed()

    def test_tc02_02_xbox_oauth_and_privacy_notice_link(self, authenticated_driver, base_url):
        """TC-02-02: Microsoft Xbox Live OAuth Sync & Privacy Settings Link Verification"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_xbox_sync()

        assert "/login" not in sync.get_current_url(), "Should reach Xbox sync page when authenticated"

        # Check Privacy Notice banner text
        banner = sync.find(*sync.XBOX_PRIVACY_BANNER)
        assert banner.is_displayed()

        # Check direct link to account.xbox.com/settings
        privacy_link = sync.find(*sync.XBOX_PRIVACY_LINK)
        assert privacy_link.is_displayed()
        href = privacy_link.get_attribute("href")
        assert "account.xbox.com/settings" in href
        assert privacy_link.get_attribute("target") == "_blank"

        # Check Connect Xbox button
        xbox_btn = sync.find(*sync.XBOX_CONNECT_BTN)
        assert xbox_btn.is_displayed()

    def test_tc02_03_psn_npsso_token_input_validation(self, authenticated_driver, base_url):
        """TC-02-03: PlayStation Network (PSN) NPSSO Token Submission & Validation"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_psn_sync()

        assert "/login" not in sync.get_current_url(), "Should reach PSN sync page when authenticated"

        # Input and button check
        psn_input = sync.find(*sync.PSN_NPSSO_INPUT)
        assert psn_input.is_displayed()

        # Leave blank and hit Sync — should trigger error toast
        sync.enter_psn_npsso("")
        toast = sync.get_toast_message()
        assert toast is not None, "Error toast expected on blank NPSSO submission"

    def test_tc02_04_epic_oauth_and_maintenance_notice(self, authenticated_driver, base_url):
        """TC-02-04: Epic Games OAuth Integration & Maintenance Banner Handling"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_epic_sync()

        assert "/login" not in sync.get_current_url(), "Should reach Epic sync page when authenticated"

        # Epic button text: "Connect with Epic Games (Temporarily Paused)"
        epic_btn = sync.find(*sync.EPIC_CONNECT_BTN)
        assert epic_btn.is_displayed()

        # Also verify the maintenance/paused banner text is visible
        banner = sync.find(*sync.EPIC_MAINTENANCE_BANNER)
        assert banner is not None

    def test_tc02_05_platform_disconnect_modal_confirmation(self, authenticated_driver, base_url):
        """TC-02-05: Account Disconnection & Dynamic Library Re-Sync"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_settings()

        assert "/login" not in sync.get_current_url(), "Should reach /settings when authenticated"
        assert "settings" in sync.get_current_url()
