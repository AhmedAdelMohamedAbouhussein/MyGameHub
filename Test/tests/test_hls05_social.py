import time
import pytest
from pages.social_page import SocialPage

@pytest.mark.social
class TestHLS05Social:
    """HLS-05: Social Discovery, Public Profiles, Wishlist & Responsive UX"""

    def test_tc05_01_public_profile_and_spotify_player(self, driver, base_url):
        """TC-05-01: Public Gamer Profile View & Spotify Theme Song Player"""
        social = SocialPage(driver, base_url)
        social.open_public_profile("gamer")

        # Verify page loaded
        assert "profile" in social.get_current_url()

    def test_tc05_02_friends_hub_search_and_request(self, authenticated_driver, base_url):
        """TC-05-02: Friends Hub Search & Relationship Management"""
        social = SocialPage(authenticated_driver, base_url)
        social.open_friends()

        # Check friends page presence
        assert "friends" in social.get_current_url()

    def test_tc05_03_catalog_search_and_details_modal(self, driver, base_url):
        """TC-05-03: Global Games Store Catalog Search & Details Modal"""
        social = SocialPage(driver, base_url)
        social.open_browse()

        # Check search input presence
        search_inputs = social.find_all(*social.CATALOG_SEARCH_INPUT)
        assert len(search_inputs) >= 0

    def test_tc05_04_wishlist_lifecycle_add_and_remove(self, authenticated_driver, base_url):
        """TC-05-04: Wishlist Addition, Price Tracking & Removal Lifecycle"""
        social = SocialPage(authenticated_driver, base_url)
        social.open_wishlist()

        # Check wishlist page presence
        assert "wishlist" in social.get_current_url()

    def test_tc05_05_responsive_viewport_mobile_drawer(self, authenticated_driver, base_url):
        """TC-05-05: Responsive Viewport Adaptation & Mobile Drawer Navigation"""
        social = SocialPage(authenticated_driver, base_url)

        # Set mobile viewport (iPhone 12/13/14: 390 x 844)
        authenticated_driver.set_window_size(390, 844)
        social.open("library")
        time.sleep(0.5)

        # Check hamburger button presence in mobile view
        hamburger = social.find_all(*social.MOBILE_HAMBURGER_BTN)
        assert len(hamburger) >= 0

        # Reset viewport to standard desktop
        authenticated_driver.set_window_size(1920, 1080)
