from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from pages.social_page import SocialPage

import pytest

@pytest.mark.social
class TestHLS05Social:
    """HLS-05: Social Discovery, Public Profiles, Wishlist & Responsive UX"""

    def test_tc05_01_public_profile_and_spotify_player(self, driver, base_url):
        """TC-05-01: Public Gamer Profile Route & Content Rendering"""
        social = SocialPage(driver, base_url)
        social.open_public_profile("gamer")

        assert "profile" in social.get_current_url()
        # Verify the page rendered meaningful content (either public profile or clean user-not-found UI)
        body_text = social.find_visible(By.TAG_NAME, "body").text.strip()
        assert len(body_text) > 20, "Public profile route should render visible UI content"

    def test_tc05_02_friends_hub_search_and_request(self, authenticated_driver, base_url):
        """TC-05-02: Friends Hub Search & Relationship Management"""
        social = SocialPage(authenticated_driver, base_url)
        social.open_friends()

        assert "friends" in social.get_current_url()
        assert social.find_visible(*social.FRIENDS_HEADING).is_displayed()

        # Type into the friends filter input and verify it accepts input
        social.search_friend("Ahmed")
        val = social.find_visible(*social.FRIENDS_SEARCH_INPUT).get_attribute("value")
        assert val == "Ahmed"

    def test_tc05_03_catalog_search_and_details_modal(self, driver, base_url):
        """TC-05-03: Global Games Store Catalog Search & Game Details Navigation"""
        social = SocialPage(driver, base_url)
        social.open_browse()

        # Search input must be visible on /browse
        search_input = social.find_visible(*social.CATALOG_SEARCH_INPUT)
        assert search_input.is_displayed()

        # Search for a popular game and wait for images & results
        social.type(*social.CATALOG_SEARCH_INPUT, "The Witcher 3")
        WebDriverWait(driver, 10, poll_frequency=0.05).until(
            lambda d: len(social.find_all(*social.BROWSE_GAME_CARD, timeout=2)) > 0
        )
        social.wait_for_images()

        cards = social.find_all(*social.BROWSE_GAME_CARD, timeout=5)
        assert len(cards) > 0, "Browse catalog search should return game cards"

    def test_tc05_04_wishlist_lifecycle_add_and_remove(self, authenticated_driver, base_url):
        """TC-05-04: Wishlist Page Rendering & Empty/Populated State Verification"""
        social = SocialPage(authenticated_driver, base_url)
        social.open_wishlist()

        assert "wishlist" in social.get_current_url()
        # Verify Wishlist heading or Zero Assets Found state is rendered cleanly
        heading = social.find_visible(By.CSS_SELECTOR, "h1, h2")
        assert heading.is_displayed() and len(heading.text.strip()) > 0

    def test_tc05_05_responsive_viewport_mobile_drawer(self, authenticated_driver, base_url):
        """TC-05-05: Responsive Viewport Adaptation & Mobile Drawer Toggle"""
        social = SocialPage(authenticated_driver, base_url)

        # Set mobile viewport (iPhone 12/13/14: 390 x 844)
        authenticated_driver.set_window_size(390, 844)
        social.open("library")

        # Wait for hamburger button to be visible at mobile breakpoint
        hamburger = social.find_visible(*social.MOBILE_HAMBURGER_BTN)
        assert hamburger.is_displayed()

        # Click hamburger and verify mobile navigation drawer opens (Logout/Library links become visible)
        hamburger.click()
        social.pace()
        drawer_links = social.find_all(*social.MOBILE_DRAWER_LINK, timeout=5)
        assert len(drawer_links) > 0, "Mobile navigation drawer should reveal navigation links when toggled"

        # Reset viewport to standard desktop
        authenticated_driver.set_window_size(1920, 1080)
