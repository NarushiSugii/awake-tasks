"""
聴性理解課題 (Auditory Comprehension) 用の音声ファイル生成スクリプト

js/tasks/auditory-comprehension.js の問題文を読み取り、
Microsoft Edge のニューラル音声 (ja-JP-NanamiNeural) で mp3 を生成して
assets/audio/ac/<問題ID>.mp3 に保存します。

使い方:
    pip install edge-tts
    python tools/generate_ac_audio.py            # 未生成のものだけ作成
    python tools/generate_ac_audio.py --force    # 全て作り直し
    python tools/generate_ac_audio.py --voice ja-JP-KeitaNeural --rate=-10%

※ 生成時のみネットワーク接続が必要です。生成後のアプリは完全オフラインで再生できます。
"""
import argparse
import asyncio
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
JS_PATH = ROOT / "js" / "tasks" / "auditory-comprehension.js"
OUT_DIR = ROOT / "assets" / "audio" / "ac"

ITEM_RE = re.compile(
    r'id:\s*"(ac_[a-z0-9]+)",\s*subtask:\s*"(\w+)",\s*name:\s*"[^"]*",\s*'
    r'prompt:\s*"([^"]*)",\s*speechText:\s*"([^"]*)"',
    re.S,
)


def load_items():
    src = JS_PATH.read_text(encoding="utf-8")
    items = []
    for item_id, subtask, prompt, speech in ITEM_RE.findall(src):
        # 単語は読み間違い防止のためひらがな表記、文は漢字かな交じりの方が自然な抑揚になる
        text = speech if subtask == "word" else prompt
        items.append((item_id, text))
    return items


async def synth(item_id, text, voice, rate, pitch, force):
    out = OUT_DIR / f"{item_id}.mp3"
    if out.exists() and not force:
        print(f"skip   {item_id}")
        return
    # 文頭・文末に短い無音を入れて聞き取りやすくする（句点でポーズ）
    spoken = f"{text}"
    communicate = edge_tts.Communicate(spoken, voice, rate=rate, pitch=pitch)
    await communicate.save(str(out))
    print(f"create {item_id}: {text}")


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", default="ja-JP-NanamiNeural")
    parser.add_argument("--rate", default="-10%")
    parser.add_argument("--pitch", default="+0Hz")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    items = load_items()
    if not items:
        print("問題が抽出できませんでした。", file=sys.stderr)
        sys.exit(1)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for item_id, text in items:
        await synth(item_id, text, args.voice, args.rate, args.pitch, args.force)
    print(f"完了: {len(items)} 件 → {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
