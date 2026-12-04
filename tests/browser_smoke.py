"""Exercise the built science explorer at a project subpath in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / "dist", Path(temporary) / "example-tool")
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch()
                page = browser.new_page(viewport={"width": 1280, "height": 1000})
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/")
                page.locator('#loading').wait_for(state='hidden')
                assert page.locator('#bin option:checked').inner_text() == '3.00–3.10'
                assert '4,512' in page.locator('#result').inner_text()
                assert '558' in page.locator('#result').inner_text()
                page.locator('#bin').select_option(label='3.10–3.20')
                assert '3,336' in page.locator('#result').inner_text()
                page.locator('#charge').select_option('same')
                assert not page.locator('#legend-opposite').is_visible()
                page.locator('#bin').select_option(label='3.00–3.10')
                assert 'opposite-charge' not in page.locator('#result').inner_text()
                page.locator('#scale').select_option('share')
                assert 'percentage' in page.locator('#caption').inner_text()
                assert '37,786' in page.locator('#result').inner_text()
                assert '1.4767%' in page.locator('#result').inner_text()
                for view, count in [('ups', '1,362'), ('z', '44'), ('low', '8,272'), ('psi', '4,512')]:
                    page.locator(f'[data-view="{view}"]').click()
                    assert count in page.locator('#result').inner_text()
                    assert page.locator('#scale').input_value() == 'counts'
                page.locator('#prev').click()
                assert '1,081' in page.locator('#result').inner_text()
                page.locator('#next').click()
                page.locator('#plot').click(position={'x': 60, 'y': 150})
                assert page.locator('#prev').is_disabled()
                page.locator('#scale').select_option('share')
                expected = page.locator('#result').inner_text()
                page.goto(page.locator('#link').evaluate('(a) => a.href'))
                page.reload()
                page.locator('#loading').wait_for(state='hidden')
                assert page.locator('#result').inner_text() == expected
                assert '%' in page.locator('#rows').text_content()
                page.screenshot(path=str(screenshots / "desktop.png"), full_page=True)
                page.set_viewport_size({"width": 390, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.locator('[data-view="ups"]').click()
                assert '1,362' in page.locator('#result').inner_text()
                page.set_viewport_size({"width": 320, "height": 700})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.screenshot(path=str(screenshots / "mobile.png"), full_page=True)
                assert not errors, errors
                browser.close()
            print("Browser checks passed: project subpath, filters, source evidence and mobile layout")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
