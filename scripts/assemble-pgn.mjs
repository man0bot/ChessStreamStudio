#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const inputDir = path.resolve(process.argv[2] || '.');
const outputFile = path.resolve(process.argv[3] || 'games/games.pgn');

if (!fs.existsSync(inputDir) || !fs.statSync(inputDir).isDirectory()) {
  throw new Error(`Input directory does not exist: ${inputDir}`);
}

const files = fs.readdirSync(inputDir, { withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name.toLowerCase().endsWith('.pgn'))
  .map(entry => path.join(inputDir, entry.name))
  .filter(file => path.resolve(file) !== outputFile)
  .sort((a, b) => path.basename(a).localeCompare(path.basename(b)));

if (!files.length) {
  throw new Error(`No .pgn files found directly inside ${inputDir}`);
}

const sections = files.map(file => {
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim();
  if (!text) return '';
  console.log(`Adding ${path.basename(file)}`);
  return text;
}).filter(Boolean);

if (!sections.length) throw new Error('The discovered PGN files were empty.');

fs.mkdirSync(path.dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, sections.join('\n\n') + '\n', 'utf8');
console.log(`\nCombined ${sections.length} PGN file(s) into ${outputFile}`);
