// news-image-20261128: the world of Saturday 28 November 2026 in one image.
// Node 22, standard library only. The entry image is entry.png beside this file;
// the program copies it to /output/entry.png. Deterministic: the same bytes
// every run, no network, no clock, no randomness.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, openSync, closeSync, fstatSync, readSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const src = new URL('./entry.png', import.meta.url);
copyFileSync(src, join(outDir, 'entry.png'));

// The gate's limits (at most 1 MiB, at most 1024x1024): the gate refuses a
// picture past them, not this program, which copies it either way. This
// names on stderr each limit entry.png is past, so a local run shows it
// before submitting. It reads only the PNG signature and IHDR dimensions.
const fd = openSync(src, 'r');
try {
  const bytes = fstatSync(fd).size;
  const head = Buffer.alloc(24);
  readSync(fd, head, 0, 24, 0);
  const isPng = head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (!isPng) console.error('picture: entry.png is not a PNG');
  if (bytes > 1048576) console.error(`picture cap: entry.png is ${bytes} bytes (max 1048576)`);
  if (width > 1024 || height > 1024) console.error(`picture cap: entry.png is ${width}x${height} pixels (max 1024x1024)`);
} finally {
  closeSync(fd);
}
