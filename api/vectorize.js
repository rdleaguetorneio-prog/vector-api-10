
const express = require('express');
const multer = require('multer');
const ImageTracer = require('image-tracerjs');
const sharp = require('sharp');

const upload = multer({ storage: multer.memoryStorage() });

module.exports = (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  upload.single('image')(req, res, async (err) => {
    if (err) return res.status(500).json({ error: 'Upload error' });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    try {
      // Converter a imagem para PNG otimizado antes de vetorizar
      const pngBuffer = await sharp(req.file.buffer)
        .resize(800, 800, { fit: 'inside' })
        .toFormat('png')
        .toBuffer();

      // Vetorização colorida usando image-tracerjs
      const svgString = ImageTracer.imagedataToSVG(
        ImageTracer.getImgdata(pngBuffer, 'png'),
        { colorsampling: 2, numberofcolors: 16, strokewidth: 1 }
      );

      res.setHeader('Content-Type', 'image/svg+xml');
      return res.send(svgString);
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: 'Vectorization failed' });
    }
  });
};
