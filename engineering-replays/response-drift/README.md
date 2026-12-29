# Response Drift

Infer field checks from baseline responses. Catch new nulls, changed units and missing fields. Export the checks for the next run.

**[Open the demo](https://etherstrings.github.io/engineering-replays/response-drift/#lang=en)** · [中文演示](https://etherstrings.github.io/engineering-replays/response-drift/) · [All projects](https://etherstrings.github.io/engineering-replays/#lang=en)

从一组旧响应提取字段约束，识别新增空值、单位变化与字段消失。导出约束供下一轮自动检查。

![From zero to null. Is the API still compatible?](preview.png)

## Run locally

Open **index.html** in a modern browser, or use Node.js 24 with no package installation.

```sh
node run.mjs examples/1.json
node --test
```

## Freeze and replay a field contract

Build a baseline from an array of representative JSON objects. A path present in every baseline record is required. Observed types, including null, are tracked separately. Only specifically designated unit paths compare values. Object paths escape slashes and tildes using JSON Pointer rules. This is a shallow contract for arrays. Nested fields under optional parents are optional.

Choose **Save contract** in the browser. Use the saved JSON with an array of fresh records.

    node assert.mjs contract.json observed.json
    node run.mjs examples/1.json --strict

Exit 1 signals review, exit 2 malformed data. New fields are listed separately. Review inferred constraints before enforcing them. Collect representative nullable and optional records so a small sample does not define a misleading contract.

与固定请求回放不同，这里允许数值正常变化。将旧样本生成的约束单独保存，下次只要提供新一批响应即可在本机检查。

## Inputs and limits

These are sample-derived rules. Arrays are checked as one type. Specify unit fields using JSON Pointer paths. Additions are informational.

基于样本推断，结果需要人工确认。数组按整体类型检查，单位必须通过 JSON Pointer 指定。新字段默认只作提示。

The browser processes imported data on your device. Check identifiers and free text before sharing exports. Each sample uses invented data unless a source is explicitly linked. The CLI reads one JSON file (up to 8 MB). Invalid input exits 2. With `--strict` a report with `review: true` exits 1.

## Development

Edit the core in [analyze.mjs](analyze.mjs) and the presentation in [view.js](view.js). Run `node rebuild.mjs` and `node --test` before publishing. The rebuild packs the core, interface, and fixtures into the local page. Keep personal data out of the example files.
