"""
復唱課題 (Repetition) 用の高品質ニューラル音声ファイル生成スクリプト

js/tasks/repetition.js の刺激データ（実在語30語・非語30語）を読み取り、
Microsoft Edge のニューラル音声 (ja-JP-NanamiNeural) で mp3 を生成して
assets/audio/rep/<刺激ID>.mp3 に保存します。

標準語（東京式）アクセントを安定させるため、実在語には漢字・標準表記を使用し、
読み違いが起きやすい語は TTS_OVERRIDES で最適な表記を指定しています。

使い方:
    pip install edge-tts
    python tools/generate_rep_audio.py            # 未生成のものだけ作成
    python tools/generate_rep_audio.py --force    # 全て作り直し
    python tools/generate_rep_audio.py --only rep_w01 rep_w02
    python tools/generate_rep_audio.py --voice ja-JP-KeitaNeural --rate=-10%

※ 生成時のみネットワーク接続が必要です。生成後のアプリは完全オフラインで再生できます。
"""
import argparse
import asyncio
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
JS_PATH = ROOT / "js" / "tasks" / "repetition.js"
OUT_DIR = ROOT / "assets" / "audio" / "rep"

ITEM_RE = re.compile(
    r'\{\s*id:\s*"(rep_(?:w|nw)\d+)",\s*reading:\s*"([^"]+)",\s*'
    r'display:\s*"([^"]+)",\s*moraGuide:\s*"[^"]+",\s*mora:\s*(\d+),\s*'
    r'wordType:\s*"(word|nonword)"',
)

# 実在語で漢字のままだと誤読・アクセント崩れが起きやすい語のTTS用表記
TTS_OVERRIDES = {
    "rep_w03": "メガネ",      # 眼鏡 -> がんきょう誤読防止
    "rep_w04": "クルマ",      # 車 -> しゃ誤読防止
    "rep_w05": "みかん",      # 蜜柑 -> 一般的表記で頭高[1]
    "rep_w07": "ハサミ",      # 鋏 -> 誤読防止
    "rep_w10": "リンゴ",      # 林檎 -> 一般的表記で平板[0]
    "rep_w17": "カミナリ",    # 雷 -> らい誤読防止
}


def load_items():
    src = JS_PATH.read_text(encoding="utf-8")
    items = []
    for item_id, reading, display, mora, word_type in ITEM_RE.findall(src):
        if item_id in TTS_OVERRIDES:
            text = TTS_OVERRIDES[item_id]
        elif word_type == "word":
            # 実在語は漢字・標準表記を使うことで標準語アクセント辞書を正確に適用する
            text = display
        else:
            # 非語はひらがな表記を使用
            text = reading
        items.append((item_id, text, reading, word_type, int(mora)))
    return items


async def synth(item_id, text, voice, rate, pitch, force):
    out = OUT_DIR / f"{item_id}.mp3"
    if out.exists() and not force:
        print(f"skip   {item_id}")
        return
    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await communicate.save(str(out))
    print(f"create {item_id}: {text}")


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", default="ja-JP-NanamiNeural")
    parser.add_argument("--rate", default="-10%")
    parser.add_argument("--pitch", default="+0Hz")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--only", nargs="*", help="指定したIDのみ生成する")
    args = parser.parse_args()

    items = load_items()
    if not items:
        print("刺激データが抽出できませんでした。", file=sys.stderr)
        sys.exit(1)

    if args.only:
        only_set = set(args.only)
        items = [it for it in items if it[0] in only_set]
        if not items:
            print("指定されたIDに一致する刺激がありませんでした。", file=sys.stderr)
            sys.exit(1)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for item_id, text, _reading, _word_type, _mora in items:
        await synth(item_id, text, args.voice, args.rate, args.pitch, args.force)
    print(f"完了: {len(items)} 件 → {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
