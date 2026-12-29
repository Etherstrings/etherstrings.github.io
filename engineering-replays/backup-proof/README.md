# Backup Proof

Compare two folders without modifying them. Separate verified copies from pending, mismatched and missing files.

**[Open the demo](https://etherstrings.github.io/engineering-replays/backup-proof/#lang=en)** · [中文演示](https://etherstrings.github.io/engineering-replays/backup-proof/) · [All projects](https://etherstrings.github.io/engineering-replays/#lang=en)

区分已验证、待读回、损坏和缺失。只读比对两个目录，把未通过的文件单独列出来。

![Copied, but verified?](preview.png)

## Run locally

Open **index.html** in a modern browser, or use Node.js 24 with no package installation.

```sh
node run.mjs examples/1.json
node --test
```

## Read back a local backup

Pass two disjoint directories you control. Keep the report outside both directories. Use a quiet filesystem with no concurrent writers.

    node verify.mjs source copy --limit 10 > first.json
    node verify.mjs source copy --resume first.json > second.json
    node run.mjs second.json --strict
    node verify.mjs source copy > full.json

The first pass hashes up to 10 regular files. A later pass reuses a previous match only if both metadata fingerprints are unchanged, including path, inode, device, size, change time and modification time. Treat saved reports as trusted inputs. Cached matches are labeled separately. For independent acceptance, omit --resume and reread everything. The script reports missing destination files, mismatched digests, read errors and skipped symbolic links. Extra destination files are outside the one-way check. It never follows links inside the trees. Directory traversal failures abort the scan. The tool assumes ordinary trusted local directories and is not designed for adversarial filesystems.

把首次和续查的报告放在两个目录以外。网页导入核验脚本输出即可查看清单。首次核验可用 --limit 限制数量，最终验收不带 --resume，以便全部重新读取。报告可能含文件名，只在自己设备上保留。

## Inputs and limits

The page reads a verification report. The CLI compares regular files by size and SHA-256 locally. It never copies or deletes anything.

网页只分析核验报告。命令行在本机逐个读取普通文件，比对大小和 SHA-256。不会复制或删除文件。

The browser processes imported data on your device. Check identifiers and free text before sharing exports. Each sample uses invented data unless a source is explicitly linked. The CLI reads one JSON file (up to 8 MB). Invalid input exits 2. With `--strict` a report with `review: true` exits 1.

## Development

Edit the core in [analyze.mjs](analyze.mjs) and the presentation in [view.js](view.js). Run `node rebuild.mjs` and `node --test` before publishing. The rebuild packs the core, interface, and fixtures into the local page. Keep personal data out of the example files.
