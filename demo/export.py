"""Copy the supplied static wrapper and replace only its encoded component."""
from html import escape
from pathlib import Path

DEMO = Path(__file__).resolve().parent


def embed(wrapper, fragment):
    start_tag = '&lt;div id=&quot;smoodh-grip-view&quot;&gt;'
    if wrapper.count(start_tag) != 1 or fragment.count('<script>') != 1:
        raise ValueError("Expected the cap comparison and one component script")
    start = wrapper.index(start_tag)
    end_tag = '&lt;/script&gt;'
    end = wrapper.index(end_tag, start) + len(end_tag)
    # The host's data-srcdoc attribute is double quoted. Match its escaping.
    encoded = escape(fragment.strip(), quote=False).replace('"', '&quot;')
    if not encoded.startswith(start_tag) or not encoded.endswith(end_tag):
        raise ValueError("Unexpected fragment boundaries")
    return wrapper[:start] + encoded + wrapper[end:]


if __name__ == "__main__":
    wrapper = (DEMO / "index.html").read_text(encoding="utf-8")
    source = (DEMO / "src/comparison.html").read_text(encoding="utf-8")
    output = DEMO.parent / "build/demo/index.html"
    output.parent.mkdir(exist_ok=True, parents=True)
    output.write_bytes(embed(wrapper, source).encode("utf-8"))
    print(output)
