"""Local, development-only Miguru Japanese immersion preview.
Build a temporary web copy; never alter the checkout or bind to a network interface.
"""
import argparse
import functools
import http.server
import pathlib
import shutil
import tempfile
import webbrowser

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOST = "127.0.0.1"
PORT = 8768

def replace_once(path, old, new):
    data = path.read_text(encoding="utf-8")
    if data.count(old) != 1:
        raise RuntimeError(f"Preview source changed: {path.name}; expected exactly one marker")
    path.write_text(data.replace(old, new, 1), encoding="utf-8")

def build(destination):
    for path in ROOT.iterdir():
        if path.is_file() and (path.suffix in {".js", ".css", ".html", ".webmanifest"}):
            shutil.copy2(path, destination / path.name)
    for name in ("assets", "examples", "locales"):
        shutil.copytree(ROOT / name, destination / name)
    locale = destination / "locale-runtime.js"
    replace_once(locale, "const RELEASE_UI_DICTIONARIES=Object.freeze({});",
        "const RELEASE_UI_DICTIONARIES=Object.freeze({ja:JA_UI_DRAFT});")
    replace_once(locale, "approved=RELEASE_LANGUAGE_AVAILABILITY",
        "approved={interface:['en','ja'],explanations:['en','ja']}")
    replace_once(locale, "explanations:Object.freeze(['en'])",
        "explanations:Object.freeze(['en','ja'])")
    locale.write_text("import {JA_UI_DRAFT} from './locales/ja-draft.js';\n" +
        locale.read_text(encoding="utf-8"), encoding="utf-8")
    explanation = destination / "explanation-runtime.js"
    replace_once(explanation, "const RELEASE_EDUCATIONAL_EXPLANATIONS=Object.freeze({});",
        "const RELEASE_EDUCATIONAL_EXPLANATIONS=Object.freeze({ja:Object.freeze({version:1,locale:'ja',entries:Object.freeze({...JA_EDUCATION_DRAFT_A.entries,...JA_EDUCATION_DRAFT_B.entries})})});")
    replace_once(explanation, "approved=[],ownership=null",
        "approved=['ja'],ownership=null")
    explanation.write_text(
        "import {JA_EDUCATION_DRAFT_A} from './locales/ja-education-draft-a.js';\n"
        "import {JA_EDUCATION_DRAFT_B} from './locales/ja-education-draft-b.js';\n" +
        explanation.read_text(encoding="utf-8"), encoding="utf-8")
    # Explicit title and banner; no installation/service worker on this origin.
    index = destination / "index.html"
    replace_once(index, "<title>Miguru</title>", "<title>Miguru — JAPANESE TEST PREVIEW</title>")
    replace_once(index, '<link rel="manifest" href="manifest.webmanifest">', "")
    replace_once(index, '<script type="module" src="pwa.js?v=5"></script>', "")
    replace_once(index, '<main id="homeLayout">', '<main id="homeLayout"><p id="previewNotice" style="font-size:.8rem;text-align:center;margin:.3rem 0">LOCAL TEST PREVIEW · テスト版 · Separate save / テスト用セーブ</p>')
    replace_once(index, 'data-i18n="language.note"', 'id="previewLanguageNote"')
    replace_once(index, 'Only reviewed and available languages appear here. More languages are planned. Japanese study content and progress are unchanged.',
        'TEST ONLY: Japanese is a draft. 日本語は確認中のテスト版です。')
    (destination / "sw.js").unlink(missing_ok=True)
    (destination / "manifest.webmanifest").unlink(missing_ok=True)

class PreviewHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true", help="Do not open a browser (automated QA)")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="miguru-japanese-preview-") as temp:
        build(pathlib.Path(temp))
        handler = functools.partial(PreviewHandler, directory=temp)
        try:
            server = http.server.ThreadingHTTPServer((HOST, PORT), handler)
        except OSError as error:
            raise SystemExit(f"Could not open test port {PORT}. Close the previous preview or check the port. {error}")
        with server:
            url = f"http://{HOST}:{PORT}/"
            print(f"\nMiguru JAPANESE TEST PREVIEW\n{url}\n"
                "Separate browser save. Do not import your real save for initial tests.\n"
                "Keep this window open; Ctrl+C to stop.\n", flush=True)
            if not args.no_browser:
                webbrowser.open(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                print("\nPreview stopped. Your test save remains in the browser.")

if __name__ == "__main__":
    main()
