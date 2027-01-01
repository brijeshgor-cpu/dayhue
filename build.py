"""Join src/ into index.html, the single file the app is served from, and write CHANGELOG.md."""
import json
from pathlib import Path

root = Path(__file__).parent
part = lambda name: (root / "src" / name).read_text(encoding="utf-8")
versions = json.loads(part("versions.json"))

(root / "index.html").write_text(
    part("head.html") + "<style>" + part("style.css") + "</style></head><body>"
    + part("body.html") + "<script>{\nconst VERSIONS=" + json.dumps(versions, ensure_ascii=False).replace("<", "\\u003c") + ";\n" + part("app.js") + "}</script></body></html>\n",
    encoding="utf-8",
)

(root / "CHANGELOG.md").write_text(
    "# Version history\n\nGenerated from `src/versions.json`; don't edit it directly.\n"
    + "".join(
        f"\n## {x['v']} {x['name']} ({x['date']})\n\n" + "".join(f"- {c}\n" for c in x["changes"])
        for x in versions
    ),
    encoding="utf-8",
)
