/* global jsPDF */
var doc = new jsPDF();

doc.advancedAPI(function(pdf) {
  var tiling = new pdf.TilingPattern([0, 0, 10, 10], 5, 5);

  pdf.beginTilingPattern(tiling);
  pdf.setDrawColor("#00FF00");
  pdf.path([
    { op: "m", c: [0, 0] },
    { op: "l", c: [1, 0.5] },
    { op: "l", c: [0, 1] },
    { op: "h", c: [] }
  ]);
  pdf.stroke();
  pdf.endTilingPattern("tiling", tiling);

  pdf.path([
    { op: "m", c: [10, 10] },
    { op: "l", c: [50, 10] },
    { op: "l", c: [50, 50] },
    { op: "l", c: [90, 50] },
    { op: "l", c: [10, 90] },
    { op: "h", c: [] }
  ]);
  pdf.fill({ key: "tiling" });
});

doc.addPage();

doc.advancedAPI(function(pdf) {
  var gradient = new pdf.ShadingPattern(
    "axial",
    [50, 50, 150, 150],
    [
      { offset: 0, color: [255, 0, 0] },
      { offset: 0.5, color: [0, 255, 0] },
      { offset: 1, color: [0, 0, 255] }
    ]
  );

  pdf.addShadingPattern("gradient", gradient);
  pdf.rect(50, 50, 100, 100);
  pdf.fill({
    key: "gradient",
    matrix: pdf.Matrix(1, 0, 0, 1, 0, 0)
  });
});
