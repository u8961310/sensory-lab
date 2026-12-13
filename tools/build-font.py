"""注音粉圓（Bpmf Huninn）子集：遞迴掃 repo 裡所有 .html／.js／.json 用到的字，產生 fonts/bpmf-huninn.woff2。

用法（repo 根目錄）：
    python tools/build-font.py <BpmfHuninn-Regular.ttf>
原始字型：https://github.com/ButTaiwan/bpmfvs/tree/master/fonts （SIL OFL 1.1，原檔不進 repo）
需要：pip install fonttools brotli

規則：
- 有字是字型裡沒有的（emoji 與標點符號除外）→ 列出來並以代碼 1 結束（建置失敗），不默默退回沒注音的字型
- 保留 IVS（U+E0100–E01EF），破音字才標得對；做完檢查 cmap14 還在
- 跳過 tools/、.git/（spike 實測頁也要注音，一併掃）
"""
import sys
import unicodedata
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "fonts" / "bpmf-huninn.woff2"
SKIP = {"tools", ".git", "node_modules"}


def wanted(ch):
    # 只要求「漢字」一定要有；emoji、全形標點、符號缺了不算失敗
    return "CJK UNIFIED" in unicodedata.name(ch, "") or "BOPOMOFO" in unicodedata.name(ch, "")


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    chars = {chr(c) for c in range(0x20, 0x7F)}
    files = [p for p in ROOT.rglob("*") if p.suffix in (".html", ".js", ".json")
             and not (set(p.relative_to(ROOT).parts) & SKIP)]
    for p in files:
        chars |= {ch for ch in p.read_text(encoding="utf-8") if ord(ch) > 0x7F}

    f = TTFont(src)
    cmap = f.getBestCmap()
    missing = sorted(c for c in chars if ord(c) not in cmap and wanted(c))
    if missing:
        print("字型裡沒有這些字（建置失敗）：", "".join(missing))
        sys.exit(1)
    used = sorted(c for c in chars if ord(c) in cmap)

    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=[ord(c) for c in used] + list(range(0xFE00, 0xFE10)) + list(range(0xE0100, 0xE01F0)))
    sub.subset(f)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    subset.save_font(f, OUT, opts)

    chk = TTFont(OUT)
    has14 = any(t.format == 14 for t in chk["cmap"].tables)
    print("掃了 %d 個檔、%d 個字；輸出 %s（%d KB）；IVS 表 %s"
          % (len(files), len(used), OUT.relative_to(ROOT), OUT.stat().st_size // 1024, "有" if has14 else "沒有"))
    if not has14:
        sys.exit(1)


if __name__ == "__main__":
    main()
