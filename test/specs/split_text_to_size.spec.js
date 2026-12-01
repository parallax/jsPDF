/* global describe, it, jsPDF, expect */
/**
 * Standard spec tests
 *
 */

describe("Module: split_text_to_size", () => {
  beforeAll(loadGlobals);
  it("uses the document unit for spacing between glyphs", () => {
    const doc = new jsPDF({ unit: "mm" });
    doc.setFont("courier");
    doc.setFontSize(10);
    doc.setCharSpace(1);
    const base = doc.getStringUnitWidth("AAAA", { charSpace: 0 });
    expect(base).toBeCloseTo(2.4, 8);
    expect(doc.getStringUnitWidth("AAAA")).toBeCloseTo(
      base + (3 * doc.internal.scaleFactor) / 10,
      8
    );
    expect(doc.getStringUnitWidth("A")).toBeCloseTo(0.6, 8);
    expect(doc.getStringUnitWidth("")).toBe(0);
  });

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
