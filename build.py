"""Join src/ into index.html, the single file the app is served from."""
from pathlib import Path

root = Path(__file__).parent
part = lambda name: (root / "src" / name).read_text(encoding="utf-8")

(root / "index.html").write_text(
    part("head.html") + "<style>" + part("style.css") + "</style></head><body>"
    + part("body.html") + "<script>{\n" + part("app.js") + "}</script></body></html>\n",
    encoding="utf-8",
)
