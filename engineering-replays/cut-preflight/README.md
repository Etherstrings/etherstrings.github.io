# Cut Preflight

Jump to subtitle overlaps and overruns in a player, and flag repeated publication records. Load a local video and an SRT file to try your own cut.

**[Open the demo](https://etherstrings.github.io/engineering-replays/cut-preflight/#lang=en)** · [中文演示](https://etherstrings.github.io/engineering-replays/cut-preflight/) · [All projects](https://etherstrings.github.io/engineering-replays/#lang=en)

在真实播放器里定位字幕重叠、片尾越界和重复发稿记录。可换成本地视频和自己的 SRT 字幕。

![Which subtitle runs past the final frame?](preview.png)

## Run locally

Open **index.html** in a modern browser, or use Node.js 24 with no package installation.

```sh
node run.mjs examples/1.json
node --test
```

## Replay a delivery

The silent 300-frame, 10-second geometric film [Signals](signals.mp4) was rendered with [Storyboard Cut](https://github.com/Etherstrings/storyboard-cut) from four original charts. [Original SRT](signals.srt) is included. The first fixture deliberately changes two timings and adds a second receipt. Titles in the video are burned in. The editable SRT is checked independently.

Select a local clip, then load a UTF-8 SRT file. Use the time buttons to inspect problems. For a CLI run, supply durationMs, srt and a posts array with channel, asset and receipt strings. The checker accepts numbered cues with HH:MM:SS,mmm timestamps. Sorted cues are checked against the longest previous interval. Duplicate receipts are ignored within each channel and asset. Multiple different receipts flag possible reposts for manual review.

选择本地视频后，读取元数据确定实际时长。可进一步导入 SRT，点击检测结果跳转到片段。字幕检查不做语音识别，重复回执不代表实际平台状态。

## Inputs and limits

The `cue` field in both `cues` and timing `issues` is the original SRT number, even after trimming or sorting. Ordinary IDs, including zero, are JSON numbers. IDs with leading zeros or values above `Number.MAX_SAFE_INTEGER` are strings so the exact digits survive export. For example, `31` stays numeric and `0031` becomes `"0031"`. Use the timestamp to distinguish repeated IDs.

字幕列表和时间异常中的 `cue` 均保留 SRT 原编号，剪辑、删段和时间排序不改变编号。普通编号（含 0）导出为 JSON 数字，带前导零或超过安全整数上限的编号导出为字符串。例如 `31` 导出为数字，`0031` 导出为 `"0031"`。原编号重复时可结合时间戳定位。

Posts are grouped by channel and asset. Repeated receipt IDs count once. Seeking is clamped to playback. This demo never publishes media.

上传记录以渠道和素材 ID 分组，同一回执不重复计数。跳转时间限制在可播放区间。不会向任何平台发稿。

The browser processes imported data on your device. Check identifiers and free text before sharing exports. Each sample uses invented data unless a source is explicitly linked. The CLI reads one JSON file (up to 8 MB). Invalid input exits 2. With `--strict` a report with `review: true` exits 1.

## Development

Edit the core in [analyze.mjs](analyze.mjs) and the presentation in [view.js](view.js). Run `node rebuild.mjs` and `node --test` before publishing. The rebuild packs the core, interface, and fixtures into the local page. Keep personal data out of the example files.
