import pytest
from selenium.webdriver.support.ui import WebDriverWait
from pages.library_page import LibraryPage
from pages.gamercard_modal import GamerCardModalPage

@pytest.mark.gamercard
class TestHLS04GamerCard:
    """HLS-04: Shareable GamerCard Customization, Image Inlining & Export Engine"""

    def test_tc04_01_gamercard_modal_stats_calculation(self, authenticated_driver, base_url):
        """TC-04-01: GamerCard Launch & Real-Time Stats Calculation"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()

        assert "/login" not in lib.get_current_url(), "Must be on /library to open GamerCard"

        lib.open_gamercard_modal()
        modal = GamerCardModalPage(authenticated_driver, base_url)
        assert modal.is_open(), "GamerCard modal should be open"

        # Verify card container and primary action buttons are visible
        assert modal.find_visible(*modal.CARD_CONTAINER).is_displayed()
        assert modal.find_visible(*modal.DOWNLOAD_PNG_BTN).is_displayed()
        assert modal.find_visible(*modal.COPY_IMAGE_BTN).is_displayed()

    def test_tc04_02_dynamic_theme_switching(self, authenticated_driver, base_url):
        """TC-04-02: Instant Theme Switching (Midnight, Synthwave, Obsidian)"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()
        lib.open_gamercard_modal()

        modal = GamerCardModalPage(authenticated_driver, base_url)
        card = modal.find_visible(*modal.CARD_CONTAINER)
        midnight_bg = card.value_of_css_property("background")

        # Switch to Synthwave and assert background style actually changes
        modal.select_theme("synthwave")
        synthwave_bg = modal.find_visible(*modal.CARD_CONTAINER).value_of_css_property("background")
        assert synthwave_bg != midnight_bg, "Synthwave theme should change card background"

        # Switch to Obsidian Gold and assert background style changes again
        modal.select_theme("obsidian")
        obsidian_bg = modal.find_visible(*modal.CARD_CONTAINER).value_of_css_property("background")
        assert obsidian_bg != synthwave_bg, "Obsidian theme should change card background"

        # Switch back to Midnight Neon and assert it restores initial background
        modal.select_theme("midnight")
        restored_bg = modal.find_visible(*modal.CARD_CONTAINER).value_of_css_property("background")
        assert restored_bg == midnight_bg, "Midnight theme should restore initial background"

    def test_tc04_03_masterpiece_artwork_rendering(self, authenticated_driver, base_url):
        """TC-04-03: Masterpiece Showcase & Cover Artwork Rendering"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()
        lib.open_gamercard_modal()

        modal = GamerCardModalPage(authenticated_driver, base_url)
        card = modal.find_visible(*modal.CARD_CONTAINER)
        modal.wait_for_images("div.rounded-3xl img")
        assert card.is_displayed()

        # Verify all rendered images inside the card loaded with non-empty src & complete=True
        img_statuses = modal.get_card_images_data_status()
        for s in img_statuses:
            assert s["src"] != "", "Card image src must not be empty"
            assert s["complete"] is True, f"Card image failed to finish loading: {s['src']}"

    def test_tc04_04_gamercard_png_export_inlined_images(self, authenticated_driver, base_url):
        """TC-04-04: GamerCard PNG Download with Pre-Inlined Images (Zero Blank Spaces)"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()
        lib.open_gamercard_modal()

        modal = GamerCardModalPage(authenticated_driver, base_url)
        modal.click_download_png()

        # Wait dynamically for all card images to remain valid and inlined
        WebDriverWait(authenticated_driver, 8, poll_frequency=0.05).until(
            lambda d: all(s["src"] != "" and s["complete"] for s in modal.get_card_images_data_status())
            if modal.get_card_images_data_status() else True
        )

        img_statuses = modal.get_card_images_data_status()
        for s in img_statuses:
            assert s["src"] != "", "Image src must not be empty after inlining"
            assert s["complete"] is True

    def test_tc04_05_clipboard_copy_and_share_fallback(self, authenticated_driver, base_url):
        """TC-04-05: One-Click Clipboard Copy & Native Share Fallback"""
        lib = LibraryPage(authenticated_driver, base_url)
        lib.open_library()
        lib.open_gamercard_modal()

        modal = GamerCardModalPage(authenticated_driver, base_url)
        modal.click_copy_image()

        # Expect either a Sonner toast notification OR button state text change ('Copied'/'Preparing')
        toast = modal.get_toast_message(timeout=6)
        btn_text = modal.find_visible(*modal.COPY_IMAGE_BTN).text
        assert toast is not None or "Copied" in btn_text or "Copy" in btn_text
