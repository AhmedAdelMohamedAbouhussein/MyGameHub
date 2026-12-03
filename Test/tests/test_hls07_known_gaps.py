import pytest
from selenium.webdriver.common.by import By
from pages.auth_page import AuthPage
from pages.browse_page import BrowsePage
from pages.library_page import LibraryPage
from pages.sync_page import SyncPage


@pytest.mark.gaps
class TestHLS07KnownGaps:
    """HLS-07: Known Product Gaps & Regression Bug Suite (Expected QA Findings)"""

    def test_tc07_01_signup_confirm_password_field(self, driver, base_url):
        """TC-07-01: Signup Form Should Include Confirm-Password Field"""
        auth = AuthPage(driver, base_url)
        auth.open_signup()

        confirm_inputs = auth.find_all(
            By.CSS_SELECTOR,
            "input[name='confirmPassword'], input[name='confirm_password'], input[placeholder*='Confirm']",
            timeout=2,
        )
        assert len(confirm_inputs) > 0, (
            "QA Bug: /signup is missing a 'Confirm Password' input field to prevent registration typos"
        )

    def test_tc07_02_browse_catalog_filters_and_pagination(self, driver, base_url):
        """TC-07-02: Browse Catalog Should Provide Genre/Platform Filters or Pagination"""
        browse = BrowsePage(driver, base_url)
        browse.open_browse()

        filter_or_page_controls = browse.find_all(
            By.XPATH,
            "//button[contains(., 'Load More') or contains(., 'Next') or contains(., 'Genre') or contains(., 'Platform')] | //select",
            timeout=2,
        )
        assert len(filter_or_page_controls) > 0, (
            "QA Bug: /games lacks genre/platform filters and pagination controls for browsing 500,000+ titles"
        )

    def test_tc07_03_missing_404_not_found_fallback_route(self, driver, base_url):
        """TC-07-03: Unknown Routes Should Render a Dedicated 404 Not Found Page"""
        auth = AuthPage(driver, base_url)
        auth.open("nonexistent-page-404")

        not_found_headings = [
            el for el in auth.find_all(
                By.XPATH,
                "//h1[contains(., '404') or contains(., 'Page Not Found') or contains(., 'Not Found')] | //h2[contains(., '404') or contains(., 'Page Not Found')]",
                timeout=2,
            )
            if el.is_displayed()
        ]
        assert len(not_found_headings) > 0, (
            "QA Bug: App.jsx has no catch-all '*' route; unknown URLs render a blank screen instead of a 404 page"
        )

    def test_tc07_04_epic_sync_live_oauth_availability(self, authenticated_driver, base_url):
        """TC-07-04: Epic Games Sync Should Be Active Without Maintenance Block"""
        sync = SyncPage(authenticated_driver, base_url)
        sync.open_epic_sync()

        paused_notices = sync.find_all(
            By.XPATH,
            "//*[contains(., 'Currently Not Working') or contains(., 'Temporarily Paused')]",
            timeout=2,
        )
        assert len(paused_notices) == 0, (
            "QA Bug: Epic Games Sync is currently disabled/paused awaiting Brand Review verification"
        )

    def test_tc07_05_library_raw_data_export_csv_json(self, authenticated_driver, base_url):
        """TC-07-05: Library Toolbar Should Support Raw Data Export (CSV/JSON)"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        export_btns = lib.find_all(
            By.XPATH,
            "//button[contains(., 'CSV') or contains(., 'JSON') or contains(., 'Export Library')]",
            timeout=2,
        )
        assert len(export_btns) > 0, (
            "QA Bug: /library only supports GamerCard PNG export and has no CSV/JSON library data export"
        )
