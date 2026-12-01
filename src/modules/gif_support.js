/**
 * @license
 * Copyright (c) 2017 Aras Abbasi
 *
 * Licensed under the MIT License.
 * http://opensource.org/licenses/mit-license
 */

import { jsPDF } from "../jspdf.js";
import { GifReader } from "../libs/omggif.js";
import { JPEGEncoder } from "../libs/JPEGEncoder.js";
import { zlibSync } from "../libs/fflate.js";

/**
 * jsPDF Gif Support PlugIn
 *
 * @name gif_support
 * @module
 */
(function(jsPDFAPI) {
  "use strict";

  jsPDFAPI.processGIF89A = function(imageData, index, alias, compression) {
    var reader = new GifReader(imageData);
    var width = reader.width,
      height = reader.height;
    var qu = 100;
    var pixels = [];

    reader.decodeAndBlitFrameRGBA(0, pixels);

    const frame = reader.frameInfo(0);
    if (frame.transparent_index !== null) {
      const palette = Array.from(
        imageData.subarray(
          frame.palette_offset,
          frame.palette_offset + 3 * frame.palette_size
        )
      );
      const colorAt = (data, i) =>
        (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
      const opaque = new Map();
      for (let i = 0; i < frame.palette_size; i++) {
        if (i !== frame.transparent_index) {
          opaque.set(colorAt(palette, 3 * i), i);
        }
      }

      // Binary transparency refers to a palette index, even when two entries
      // have the same RGB color.
      const indices = new Uint8Array(width * height);
      for (let i = 0; i < indices.length; i++) {
        indices[i] =
          pixels[4 * i + 3] === 255
            ? opaque.get(colorAt(pixels, 4 * i))
            : frame.transparent_index;
      }
      const compress =
        compression && compression !== this.image_compression.NONE;
      return {
        data: this.__addimage__.arrayBufferToBinaryString(
          compress ? zlibSync(indices) : indices
        ),
        filter: compress ? this.decode.FLATE_DECODE : undefined,
        colorSpace: this.color_spaces.INDEXED,
        bitsPerComponent: 8,
        palette,
        transparency: [frame.transparent_index],
        width,
        height,
        index,
        alias
      };
    }

    var rawImageData = {
      data: pixels,
      width: width,
      height: height
    };

    var encoder = new JPEGEncoder(qu);
    var data = encoder.encode(rawImageData, qu);
    return jsPDFAPI.processJPEG.call(this, data, index, alias, compression);
  };

  jsPDFAPI.processGIF87A = jsPDFAPI.processGIF89A;
})(jsPDF.API);
