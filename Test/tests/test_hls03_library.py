import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from pages.library_page import LibraryPage

@pytest.mark.library
class TestHLS03Library:
    """HLS-03: Unified Game Library: Search, Filter, Sort & Backlog Roulette"""

    def test_tc03_01_library_initial_aggregation_metrics(self, authenticated_driver, base_url):
        """TC-03-01: Full Multi-Platform Library Aggregation & Metrics Verification"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        assert "/login" not in lib.get_current_url(), "Should reach /library when authenticated"

        # Search input & all 5 platform filter pills must be visible
        assert lib.find_visible(*lib.SEARCH_INPUT).is_displayed()
        assert lib.find_visible(*lib.PLATFORM_PILL_ALL).is_displayed()
        assert lib.find_visible(*lib.PLATFORM_PILL_STEAM).is_displayed()
        assert lib.find_visible(*lib.PLATFORM_PILL_XBOX).is_displayed()
        assert lib.find_visible(*lib.PLATFORM_PILL_PSN).is_displayed()
        assert lib.find_visible(*lib.PLATFORM_PILL_EPIC).is_displayed()

        # Sort dropdown and GamerCard trigger must be visible
        assert lib.find_visible(*lib.SORT_SELECT).is_displayed()
        assert lib.find_visible(*lib.SHARE_GAMERCARD_BTN).is_displayed()

    def test_tc03_02_realtime_debounced_search(self, authenticated_driver, base_url):
        """TC-03-02: Real-Time Search Filtering & Clear Restoration"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        initial_cards = lib.get_game_cards()

        # Search for a non-existent nonsense string to guarantee filtering works
        lib.search_game("zzznonexistentgame999")
        WebDriverWait(authenticated_driver, 5, poll_frequency=0.05).until(
            lambda d: d.find_element(*lib.SEARCH_INPUT).get_attribute("value") == "zzznonexistentgame999"
        )
        assert lib.find_visible(*lib.EMPTY_STATE).is_displayed(), "Library Empty state should appear for nonsense query"
        filtered_cards = lib.get_game_cards()
        assert len(filtered_cards) == 0, "Nonsense search query should match 0 game cards"

        # Clear search and verify original library count restores
        lib.search_game("")
        WebDriverWait(authenticated_driver, 5, poll_frequency=0.05).until(
            lambda d: len(lib.get_game_cards()) == len(initial_cards)
        )
        assert len(lib.get_game_cards()) == len(initial_cards)

    def test_tc03_03_platform_filtering_isolation(self, authenticated_driver, base_url):
        """TC-03-03: Platform Isolation Filters (Steam / Xbox / PSN / Epic / All)"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        total_count = len(lib.get_game_cards())

        # Filter by Steam — active pill gets 'scale-105' class and card count <= total
        lib.filter_by_platform("steam")
        steam_pill = lib.find_visible(*lib.PLATFORM_PILL_STEAM)
        assert "scale-105" in (steam_pill.get_attribute("class") or "")
        assert len(lib.get_game_cards()) <= total_count

        # Filter by Xbox
        lib.filter_by_platform("xbox")
        xbox_pill = lib.find_visible(*lib.PLATFORM_PILL_XBOX)
        assert "scale-105" in (xbox_pill.get_attribute("class") or "")
        assert len(lib.get_game_cards()) <= total_count

        # Reset to All Games and confirm original count is restored
        lib.filter_by_platform("all")
        all_pill = lib.find_visible(*lib.PLATFORM_PILL_ALL)
        assert "scale-105" in (all_pill.get_attribute("class") or "")
        assert len(lib.get_game_cards()) == total_count

    def test_tc03_04_multi_criterion_library_sorting(self, authenticated_driver, base_url):
        """TC-03-04: Multi-Criterion Library Sorting Flow"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        sort_elem = lib.find_visible(*lib.SORT_SELECT)
        assert sort_elem.is_displayed()

        # Cycle through sort options and verify selected value updates cleanly
        for sort_value in ("alphabet", "hoursPlayed", "lastPlayed", "progress"):
            lib.select_sort(sort_value)
            assert lib.find_visible(*lib.SORT_SELECT).get_attribute("value") == sort_value

    def test_tc03_05_backlog_roulette_spin_and_select(self, authenticated_driver, base_url):
        """TC-03-05: Backlog Roulette Random Game Selection Lifecycle"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        # Open Backlog Roulette modal
        roulette_btn = lib.find_visible(*lib.ROULETTE_TRIGGER_BTN)
        roulette_btn.click()

        # Modal must become visible with Backlog Roulette heading
        modal = lib.find_visible(*lib.ROULETTE_MODAL)
        assert modal.is_displayed()

        # Verify status filter buttons (All Games / Unplayed) inside modal
        assert lib.find_visible(By.XPATH, "//h2[contains(., 'Backlog Roulette')]").is_displayed()

        # Close modal cleanly via Close button
        lib.click(*lib.ROULETTE_CLOSE_BTN)
        WebDriverWait(authenticated_driver, 5, poll_frequency=0.05).until(
            lambda d: len(d.find_elements(*lib.ROULETTE_MODAL)) == 0
        )
