/* global describe, it, jsPDF, expect */
/**
 * Standard spec tests
 *
 */

describe("Module: split_text_to_size", () => {
  beforeAll(loadGlobals);
  it("getStringUnitWidth", () => {
    var doc = new jsPDF();
    doc.setFont("Courier");

    expect(doc.getStringUnitWidth("Lorem Ipsum")).toEqual(6.599999999999999);
    expect(
      doc.getStringUnitWidth(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua."
      )
    ).toEqual(92.99999999999983);

    doc.setFont("Helvetica");

    expect(doc.getStringUnitWidth("Lorem Ipsum")).toEqual(5.8);
    expect(
      doc.getStringUnitWidth(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua."
      )
    ).toEqual(69.5499999999999);
  });

  it("uses the effective character spacing to choose line breaks", () => {
    const doc = new jsPDF({ unit: "pt" });
    doc.setFont("Courier");
    doc.setFontSize(10);
    expect(doc.splitTextToSize("aa aa", 35, { charSpace: 2 })).toEqual([
      "aa",
      "aa"
    ]);
    // 5 glyphs at 6 pt and 4 gaps at 2 pt fit in 39 pt.
    expect(doc.splitTextToSize("aa aa", 39, { charSpace: 2 })).toEqual([
      "aa aa"
    ]);
    doc.setCharSpace(2);
    expect(doc.splitTextToSize("aa aa", 35)).toEqual(["aa", "aa"]);
    expect(doc.splitTextToSize("aa aa", 35, { charSpace: 0 })).toEqual([
      "aa aa"
    ]);
    expect(doc.splitTextToSize("aa aa", 27, { charSpace: -1 })).toEqual([
      "aa aa"
    ]);
    expect(doc.splitTextToSize("abcdefghij", 25, { charSpace: 2 })).toEqual([
      "abc",
      "def",
      "ghi",
      "j"
    ]);
  });

  it("respects character spacing in document units with both font types", () => {
    const doc = new jsPDF({ unit: "mm" });
    doc.setFontSize(12);
    doc.addFileToVFS("PTSans.ttf", loadBinaryResource("reference/PTSans.ttf"));
    doc.addFont("PTSans.ttf", "PTSans", "normal");

    for (const font of ["Courier", "PTSans"]) {
      doc.setFont(font);
      const maxWidth =
        (doc.getStringUnitWidth("abc abc", { charSpace: 0 }) * 12) /
          doc.internal.scaleFactor +
        4;
      expect(
        doc.splitTextToSize("abc abc", maxWidth, { charSpace: 2 })
      ).toEqual(["abc", "abc"]);
      doc.setCharSpace(2);
      expect(doc.splitTextToSize("abc abc", maxWidth)).toEqual(["abc", "abc"]);
      expect(
        doc.splitTextToSize("abc abc", maxWidth, { charSpace: 0 })
      ).toEqual(["abc abc"]);
      doc.setCharSpace(0);
    }
  });

  it("getTextWidth", () => {
    var doc = new jsPDF();
    doc.setFont("Courier");

    expect(doc.getTextWidth("Lorem Ipsum")).toEqual(37.25333333333332);
    expect(
      doc.getTextWidth(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua."
      )
    ).toEqual(524.9333333333324);

    doc.setFont("Helvetica");

    expect(doc.getTextWidth("Lorem Ipsum")).toEqual(32.73777777777777);
    expect(
      doc.getTextWidth(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua."
      )
    ).toEqual(392.5711111111105);
  });

  it("getCharWidthsArray", () => {
    var doc = new jsPDF();
    doc.setFont("Courier");

    for (var i = 0; i < "Lorem Ipsum".length; i++) {
      expect(doc.getCharWidthsArray("Lorem Ipsum")[i]).toEqual(0.6);
    }

    doc.setFont("Helvetica");

    expect(doc.getCharWidthsArray("Lorem Ipsum")[0]).toEqual(0.55);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[1]).toEqual(0.55);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[2]).toEqual(0.33);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[3]).toEqual(0.55);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[4]).toEqual(0.83);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[5]).toEqual(0.28);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[6]).toEqual(0.28);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[7]).toEqual(0.55);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[8]).toEqual(0.5);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[9]).toEqual(0.55);
    expect(doc.getCharWidthsArray("Lorem Ipsum")[10]).toEqual(0.83);
  });

  it("getCharWidthsArray with kerning", () => {
    var doc = new jsPDF();
    // check fixed width font
    doc.setFont("Courier");

    // verify sizes for string without kerning
    expect(doc.getCharWidthsArray("uesday")).toEqual([
      0.6,
      0.6,
      0.6,
      0.6,
      0.6,
      0.6
    ]);

    // add a character that could normally be kerned in other fonts (but not in fixed width font)
    // we expect all characters should stay the same size
    expect(doc.getCharWidthsArray("Tuesday")).toEqual([
      0.6,
      0.6,
      0.6,
      0.6,
      0.6,
      0.6,
      0.6
    ]);

    // change to non fixed width font and try again
    doc.setFont("Helvetica");

    // verify sizes for string without kerning
    expect(doc.getCharWidthsArray("uesday")).toEqual([
      0.55,
      0.55,
      0.5,
      0.55,
      0.55,
      0.5
    ]);

    // add a character that should be kerned and only the next character should be modified
    expect(doc.getCharWidthsArray("Tuesday")).toEqual([
      0.61,
      0.43000000000000005,
      0.55,
      0.5,
      0.55,
      0.55,
      0.5
    ]);
  });

  it("splitTextToSize", () => {
    var doc = new jsPDF();
    doc.setFont("Courier");

    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      ).length
    ).toEqual(6);
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[0]
    ).toEqual("Lorem ipsum dolor sit amet,");
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[1]
    ).toEqual("consetetur sadipscing elitr,");
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[2]
    ).toEqual("sed diam nonumy eirmod tempor");
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[3]
    ).toEqual("invidunt ut labore et dolore");
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[4]
    ).toEqual("magna aliquyam erat, sed diam");
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[5]
    ).toEqual("voluptua.");

    doc.setFont("Helvetica");

    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      ).length
    ).toEqual(5);
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[0]
    ).toEqual("Lorem ipsum dolor sit amet, consetetur");
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[1]
    ).toEqual("sadipscing elitr, sed diam nonumy");
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[2]
    ).toEqual("eirmod tempor invidunt ut labore et");
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[3]
    ).toEqual("dolore magna aliquyam erat, sed diam");
    expect(
      doc.splitTextToSize(
        "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.",
        100
      )[4]
    ).toEqual("voluptua.");
  });
});
