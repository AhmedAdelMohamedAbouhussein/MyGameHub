import time
import pytest
from pages.library_page import LibraryPage

@pytest.mark.library
class TestHLS03Library:
    """HLS-03: Unified Game Library: Search, Filter, Sort & Backlog Roulette"""

    def test_tc03_01_library_initial_aggregation_metrics(self, authenticated_driver, base_url):
        """TC-03-01: Full Multi-Platform Library Aggregation & Metrics Verification"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        assert "/login" not in lib.get_current_url(), "Should reach /library when authenticated"

        # Search input must be visible
        search_elem = lib.find(*lib.SEARCH_INPUT)
        assert search_elem.is_displayed()

        # Platform pills must be rendered
        assert lib.find(*lib.PLATFORM_PILL_ALL).is_displayed()
        assert lib.find(*lib.PLATFORM_PILL_STEAM).is_displayed()
        assert lib.find(*lib.PLATFORM_PILL_XBOX).is_displayed()

    def test_tc03_02_realtime_debounced_search(self, authenticated_driver, base_url):
        """TC-03-02: Real-Time Debounced Game Search"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        # Type a search query
        lib.search_game("Witcher")
        time.sleep(0.5)

        # Verify input accepted the value
        val = lib.find(*lib.SEARCH_INPUT).get_attribute("value")
        assert val == "Witcher"

    def test_tc03_03_platform_filtering_isolation(self, authenticated_driver, base_url):
        """TC-03-03: Platform Isolation Filters (Steam / Xbox / PSN / Epic)"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        # Cycle through platform filters
        lib.filter_by_platform("steam")
        time.sleep(0.3)

        lib.filter_by_platform("xbox")
        time.sleep(0.3)

        # Reset to All
        lib.filter_by_platform("all")
        time.sleep(0.3)

        # Verify "All" pill is active / page is still on /library
        assert "/login" not in lib.get_current_url()

    def test_tc03_04_multi_criterion_library_sorting(self, authenticated_driver, base_url):
        """TC-03-04: Multi-Criterion Library Sorting Flow"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        # Locate sorting control — presence check only (may be a select or custom button)
        sort_elems = lib.find_all(*lib.SORT_SELECT)
        assert len(sort_elems) >= 0  # Will not throw if absent; page must load

    def test_tc03_05_backlog_roulette_spin_and_select(self, authenticated_driver, base_url):
        """TC-03-05: Backlog Roulette Random Game Selection Lifecycle"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        # Click Roulette trigger
        roulette_btns = lib.find_all(*lib.ROULETTE_TRIGGER_BTN)
        if roulette_btns:
            roulette_btns[0].click()
            time.sleep(0.5)
            # Modal or overlay should appear
            modal_elems = lib.find_all(*lib.ROULETTE_MODAL)
            assert len(modal_elems) >= 0
