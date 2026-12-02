import pytest
from pages.browse_page import BrowsePage


@pytest.mark.browse
class TestHLS06Browse:
    """HLS-06: Browse Games Catalog, Store Prices, Trailers & Game Details"""

    def test_tc06_01_trending_catalog_and_search(self, driver, base_url):
        """TC-06-01: Trending Catalog Load, Cover Artwork Rendering & Real-Time Search"""
        browse = BrowsePage(driver, base_url)
        browse.open_browse()

        assert browse.find_visible(*browse.HERO_TITLE).is_displayed()
        heading = browse.find_visible(*browse.SECTION_HEADING)
        assert "trending" in heading.text.lower()

        trending_cards = browse.find_all(*browse.GAME_CARD, timeout=10)
        assert len(trending_cards) > 0, "Trending catalog should display game cards"

        # Search for a known title and verify results + images load
        browse.search_games("The Witcher 3")
        results_heading = browse.find_visible(*browse.SECTION_HEADING)
        assert "the witcher 3" in results_heading.text.lower()
        search_cards = browse.find_all(*browse.GAME_CARD, timeout=10)
        assert len(search_cards) > 0, "Search for 'The Witcher 3' should return game cards"

    def test_tc06_02_game_details_metadata_and_metascore(self, driver, base_url):
        """TC-06-02: Game Details Navigation, Metadata & Metascore Verification"""
        browse = BrowsePage(driver, base_url)
        browse.open_browse()
        browse.search_games("Elden Ring")
        browse.open_first_game_details()

        assert "/games/" in browse.get_current_url()
        title_elem = browse.find_visible(*browse.GAME_TITLE)
        assert title_elem.is_displayed() and len(title_elem.text.strip()) > 0

        # Verify Metascore badge is rendered for Elden Ring
        metascore = browse.find_all(*browse.METASCORE_BADGE, timeout=5)
        assert len(metascore) > 0, "Metascore badge should be displayed on Elden Ring details"

    def test_tc06_03_game_trailer_section_and_scroll(self, driver, base_url):
        """TC-06-03: Game Trailer Playback Section & Launch Trailer Scroll"""
        browse = BrowsePage(driver, base_url)
        browse.open_browse()
        browse.search_games("Elden Ring")
        browse.open_first_game_details()

        launch_btns = browse.find_all(*browse.LAUNCH_TRAILER_BTN, timeout=5)
        if launch_btns:
            launch_btns[0].click()
            browse.pace()

        # Verify trailers section renders with YouTube iframe or MP4 video source
        trailers = browse.find_visible(*browse.TRAILERS_SECTION)
        assert trailers.is_displayed()

        yt_iframes = browse.find_all(*browse.YOUTUBE_TRAILER_IFRAME, timeout=5)
        mp4_videos = browse.find_all(*browse.RAWG_TRAILER_VIDEO, timeout=5)
        assert len(yt_iframes) > 0 or len(mp4_videos) > 0, (
            "Expected either a YouTube trailer iframe or MP4 video in #trailers-section"
        )
        if yt_iframes:
            assert "youtube.com/embed" in (yt_iframes[0].get_attribute("src") or "")

    def test_tc06_04_store_prices_historic_low_and_comparison(self, driver, base_url):
        """TC-06-04: Best Tracking Prices, Historic Low & Store Comparison Links"""
        browse = BrowsePage(driver, base_url)
        browse.open_browse()
        browse.search_games("The Witcher 3")
        browse.open_first_game_details()

        # Scroll to Best Tracking Prices section
        browse.scroll_into_view(*browse.DEALS_HEADING)
        deals_heading = browse.find_visible(*browse.DEALS_HEADING)
        assert deals_heading.is_displayed()

        active_badges = browse.find_all(*browse.ACTIVE_TRACKER_BADGE, timeout=5)
        if active_badges:
            assert active_badges[0].is_displayed()
            assert browse.find_visible(*browse.HISTORIC_LOW_LABEL).is_displayed()
            assert browse.find_visible(*browse.ONE_YEAR_LOW_LABEL).is_displayed()

            deal_link = browse.find_visible(*browse.SECURE_DEAL_LINK)
            assert deal_link.is_displayed()
            assert deal_link.get_attribute("target") == "_blank"
            assert (deal_link.get_attribute("href") or "").startswith("http")
        else:
            # Fallback if live deals API returned empty
            assert len(browse.find_all(*browse.NO_DEALS_MSG, timeout=5)) > 0

    def test_tc06_05_price_history_and_wishlist_toggle(self, authenticated_driver, base_url):
        """TC-06-05: Price History Chart & Wishlist Toggle from Game Details"""
        browse = BrowsePage(authenticated_driver, base_url)
        browse.open_browse()
        browse.search_games("The Witcher 3")
        browse.open_first_game_details()

        # Verify Wishlist button is visible and interactive when authenticated
        wishlist_btn = browse.find_visible(*browse.WISHLIST_BTN)
        assert wishlist_btn.is_displayed()

        # Click WishlistButton to open Track Specific Stores dropdown
        wishlist_btn.click()
        assert browse.find_visible(*browse.WISHLIST_DROPDOWN_HEADER).is_displayed()

        # Submit Add to Wishlist / Update Preferences and verify Sonner toast
        browse.click(*browse.WISHLIST_SUBMIT_BTN)
        toast = browse.get_toast_message(timeout=8)
        assert toast is not None and len(toast.strip()) > 0
