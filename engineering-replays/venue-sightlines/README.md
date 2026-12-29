# Venue Sightlines

Pick a seat and inspect its perspective. Change the row rise, spacing or central aisle to compare two fictional venues.

**[Open the demo](https://etherstrings.github.io/engineering-replays/venue-sightlines/#lang=en)** · [中文演示](https://etherstrings.github.io/engineering-replays/venue-sightlines/) · [All projects](https://etherstrings.github.io/engineering-replays/#lang=en)

点选座位，切换第一人称透视。改动排距、阶高或中央过道，比较两个虚构场馆的舞台视角。

![How does the stage look from row six?](preview.png)

## Run locally

Open **index.html** in a modern browser, or use Node.js 24 with no package installation.

```sh
node run.mjs examples/1.json
node --test
```

## Model a different hall

Choose a layout and select a seat on the top-down map. The stage preview uses three-dimensional coordinates, a camera at the seated eye position, a 76-degree horizontal field of view and a pinhole projection. The plan and perspective use the same metre-based model. The reported stage angle is the difference between the bearings to the two stage edges.

The seat gap is a single centre aisle. All rows use the same seat count. Rows and seats start at 1. The unoccluded angle is a geometric measure. The preview includes simplified seats and head silhouettes. No venue plans or audience data are needed.

输入 rows、seats、aisle、pitch、seatWidth、rise、front、stageWidth、stageHeight、eye、row 和 seat 即可更换场馆。视图指向台口中央上方 1.5 米处。左右转头不改变舞台的几何张角。

## Inputs and limits

Dimensions are in metres. Rows are straight with uniform rise. The camera faces centre stage. Simplified geometry is for illustration only.

长度单位为米。假定直排、相同阶高，视线指向舞台中心。座椅与观众是简化模型，不能用于精确选座或建筑验收。

The browser processes imported data on your device. Check identifiers and free text before sharing exports. Each sample uses invented data unless a source is explicitly linked. The CLI reads one JSON file (up to 8 MB). Invalid input exits 2. With `--strict` a report with `review: true` exits 1.

## Development

Edit the core in [analyze.mjs](analyze.mjs) and the presentation in [view.js](view.js). Run `node rebuild.mjs` and `node --test` before publishing. The rebuild packs the core, interface, and fixtures into the local page. Keep personal data out of the example files.
