import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  const resolvePublicFile = (filename: string): string => {
    const distFile = path.resolve(__dirname, 'dist', filename);
    if (IS_PROD && fs.existsSync(distFile)) {
      return distFile;
    }
    return path.resolve(__dirname, 'public', filename);
  };

  // Serve iOS/iPadOS vCard with exact RFC 2426 Content-Type and inline disposition
  // so Apple Safari opens the native Contact Sheet directly with zero download prompt.
  app.get('/The-Meat-Bros.vcf', (_req, res) => {
    const filePath = resolvePublicFile('The-Meat-Bros.vcf');
    if (!fs.existsSync(filePath)) {
      res.status(404).send('vCard not found');
      return;
    }
    res.setHeader('Content-Type', 'text/vcard; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="The-Meat-Bros.vcf"');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.sendFile(filePath);
  });

  // Serve linearized print-ready A4 PDF inline by default, or as attachment on ?download=1
  app.get('/The-Meat-Bros-Catalogue.pdf', (req, res) => {
    const filePath = resolvePublicFile('The-Meat-Bros-Catalogue.pdf');
    if (!fs.existsSync(filePath)) {
      res.status(404).send('Catalogue PDF not found');
      return;
    }
    const disposition =
      req.query.download === '1'
        ? 'attachment; filename="The-Meat-Bros-Catalogue.pdf"'
        : 'inline; filename="The-Meat-Bros-Catalogue.pdf"';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', disposition);
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.sendFile(filePath);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Meat Bros link hub listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
