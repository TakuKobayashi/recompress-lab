import { Jimp, type JimpInstance } from 'jimp';
import jsfeat, { type Keypoint, type Matrix } from 'jsfeat';
import type { DetectionResult } from './types';

type Match = { from: Keypoint; to: Keypoint; distance: number };
type Transform = { real: number; imaginary: number; dx: number; dy: number };

const maxSize = 768;
const border = 24;
const maxFeatures = 900;
const descriptorBytes = 32;
const minimumPatchCorrelation = 0.9;

function orient(gray: Matrix, point: Keypoint) {
  let horizontal = 0;
  let vertical = 0;
  for (let y = -8; y <= 8; y++) {
    const radius = Math.floor(Math.sqrt(64 - y ** 2));
    for (let x = -radius; x <= radius; x++) {
      const pixel = gray.data[(point.y + y) * gray.cols + point.x + x];
      horizontal += x * pixel;
      vertical += y * pixel;
    }
  }
  point.angle = Math.atan2(vertical, horizontal);
}

function featurePoints(gray: Matrix) {
  // YAPE skips the next horizontal pixel after a detection.
  const capacity = Math.ceil((gray.cols - border * 2) / 2) * (gray.rows - border * 2);
  const candidates = Array.from({ length: capacity }, () => new jsfeat.keypoint_t());
  const count = jsfeat.yape06.detect(gray, candidates, border);
  candidates.length = count;
  candidates.sort((left, right) => right.score - left.score);
  const columns = Math.ceil(gray.cols / 40);
  const density = new Uint8Array(columns * Math.ceil(gray.rows / 40));
  const points: Keypoint[] = [];
  for (const point of candidates) {
    const cell = Math.floor(point.y / 40) * columns + Math.floor(point.x / 40);
    if (density[cell] >= 16) continue;
    density[cell]++;
    orient(gray, point);
    points.push(point);
    if (points.length === maxFeatures) break;
  }
  return points;
}

function popCount(bits: number) {
  bits -= (bits >>> 1) & 0x55555555;
  bits = (bits & 0x33333333) + ((bits >>> 2) & 0x33333333);
  return Math.imul((bits + (bits >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

function matchingPairs(points: Keypoint[], descriptors: Matrix, minimumDistance: number) {
  const wordsPerFeature = descriptorBytes / Uint32Array.BYTES_PER_ELEMENT;
  const words = new Uint32Array(
    descriptors.data.buffer,
    descriptors.data.byteOffset,
    points.length * wordsPerFeature
  );
  const closest = new Int16Array(points.length).fill(-1);
  const best = new Uint16Array(points.length).fill(257);
  const second = new Uint16Array(points.length).fill(257);
  function record(point: number, partner: number, distance: number) {
    if (distance < best[point]) {
      second[point] = best[point];
      best[point] = distance;
      closest[point] = partner;
    } else if (distance < second[point]) {
      second[point] = distance;
    }
  }
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const dx = points[i].x - points[j].x;
      const dy = points[i].y - points[j].y;
      if (dx ** 2 + dy ** 2 < minimumDistance ** 2) continue;
      let distance = 0;
      for (let word = 0; word < wordsPerFeature; word++) {
        distance += popCount(words[i * wordsPerFeature + word] ^ words[j * wordsPerFeature + word]);
      }
      record(i, j, distance);
      record(j, i, distance);
    }
  }
  const pairs: Match[] = [];
  for (let i = 0; i < points.length; i++) {
    const j = closest[i];
    if (
      j <= i ||
      closest[j] !== i ||
      best[i] > 60 ||
      best[i] >= 0.8 * Math.min(second[i], second[j])
    )
      continue;
    const a = points[i];
    const b = points[j];
    const [from, to] = a.x < b.x || (a.x === b.x && a.y < b.y) ? [a, b] : [b, a];
    pairs.push({ from, to, distance: best[i] });
  }
  return pairs.sort((a, b) => a.distance - b.distance);
}

function transformOf(first: Match, second?: Match): Transform | undefined {
  let real = 1;
  let imaginary = 0;
  if (second) {
    const ax = second.from.x - first.from.x;
    const ay = second.from.y - first.from.y;
    const bx = second.to.x - first.to.x;
    const by = second.to.y - first.to.y;
    const squared = ax ** 2 + ay ** 2;
    if (squared < 144) return;
    real = (ax * bx + ay * by) / squared;
    imaginary = (ax * by - ay * bx) / squared;
    const scale = Math.hypot(real, imaginary);
    if (scale < 0.65 || scale > 1.55) return;
  }
  return {
    real,
    imaginary,
    dx: first.to.x - (real * first.from.x - imaginary * first.from.y),
    dy: first.to.y - (imaginary * first.from.x + real * first.from.y),
  };
}

function strongestCluster(pairs: Match[]) {
  let matches: Match[] = [];
  let transform: Transform | undefined;
  const consider = (candidate: Transform | undefined) => {
    if (!candidate) return;
    const { real, imaginary, dx, dy } = candidate;
    const inliers = pairs.filter(
      ({ from, to }) =>
        (real * from.x - imaginary * from.y + dx - to.x) ** 2 +
          (imaginary * from.x + real * from.y + dy - to.y) ** 2 <=
        9
    );
    if (inliers.length > matches.length) {
      matches = inliers;
      transform = candidate;
    }
  };
  const candidates = pairs.slice(0, 40);
  for (const [index, first] of candidates.entries()) {
    consider(transformOf(first));
    for (let j = index + 1; j < candidates.length; j++) consider(transformOf(first, candidates[j]));
  }
  return { matches, transform };
}

function patchCorrelation(gray: Matrix, match: Match, transform: Transform) {
  const { from, to } = match;
  const { real, imaginary } = transform;
  let first = 0;
  let second = 0;
  let firstSquared = 0;
  let secondSquared = 0;
  let product = 0;
  let count = 0;
  for (let y = -8; y <= 8; y += 2) {
    for (let x = -8; x <= 8; x += 2) {
      const a = gray.data[(from.y + y) * gray.cols + from.x + x];
      const tx = to.x + real * x - imaginary * y;
      const ty = to.y + imaginary * x + real * y;
      const xi = Math.floor(tx);
      const yi = Math.floor(ty);
      const index = yi * gray.cols + xi;
      const upper = gray.data[index] + (tx - xi) * (gray.data[index + 1] - gray.data[index]);
      const lower =
        gray.data[index + gray.cols] +
        (tx - xi) * (gray.data[index + gray.cols + 1] - gray.data[index + gray.cols]);
      const b = upper + (ty - yi) * (lower - upper);
      first += a;
      second += b;
      firstSquared += a ** 2;
      secondSquared += b ** 2;
      product += a * b;
      count++;
    }
  }
  const denominator = Math.sqrt(
    (firstSquared - first ** 2 / count) * (secondSquared - second ** 2 / count)
  );
  return denominator > 0 ? (product - (first * second) / count) / denominator : 0;
}

async function matchImage(input: JimpInstance, matches: Match[]) {
  for (const { from, to } of matches.slice(0, 60)) {
    const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));
    for (let step = 0; step <= steps; step++) {
      const x = Math.round(from.x + ((to.x - from.x) * step) / steps);
      const y = Math.round(from.y + ((to.y - from.y) * step) / steps);
      input.setPixelColor(0x33f1ffff, x, y);
    }
    for (const [point, color] of [
      [from, 0xffdc37ff],
      [to, 0xff5d75ff],
    ] as const) {
      for (let y = -2; y <= 2; y++)
        for (let x = -2; x <= 2; x++) input.setPixelColor(color, point.x + x, point.y + y);
    }
  }
  return { contentType: 'image/png' as const, data: await input.getBuffer('image/png') };
}

export async function copyMoveDetector(
  input: Pick<JimpInstance, 'bitmap'>,
  includeImage = false
): Promise<DetectionResult> {
  const view = new Jimp(input.bitmap).clone();
  const factor = Math.min(1, maxSize / Math.max(view.width, view.height));
  if (factor < 1)
    view.resize({
      w: Math.max(1, Math.round(view.width * factor)),
      h: Math.max(1, Math.round(view.height * factor)),
    });
  const { width, height } = view;
  if (Math.min(width, height) <= border * 2) {
    return { score: 0, skipped: true, details: { reason: 'image_too_small', width, height } };
  }
  const pixels = view.clone().greyscale().bitmap.data;
  const gray = new jsfeat.matrix_t(width, height, jsfeat.U8C1_t);
  for (let i = 0; i < width * height; i++) gray.data[i] = pixels[i * 4];
  const points = featurePoints(gray);
  const descriptors = new jsfeat.matrix_t(descriptorBytes, points.length, jsfeat.U8C1_t);
  jsfeat.orb.describe(gray, points, points.length, descriptors);
  const minimumDistance = Math.max(24, Math.round(0.06 * Math.hypot(width, height)));
  const pairs = matchingPairs(points, descriptors, minimumDistance);
  const cluster = strongestCluster(pairs);
  const { transform } = cluster;
  const matches = transform
    ? cluster.matches.filter(
        (match) => patchCorrelation(gray, match, transform) >= minimumPatchCorrelation
      )
    : [];
  const cells = new Set(
    matches.map(({ from }) => `${Math.floor(from.x / 16)},${Math.floor(from.y / 16)}`)
  ).size;
  const support = Math.max(0, matches.length - 3);
  const score = (support / (support + 8)) * Math.min(1, cells / 4);
  return {
    score,
    details: {
      width,
      height,
      keypoints: points.length,
      candidateMatches: pairs.length,
      geometricMatches: cluster.matches.length,
      minimumPatchCorrelation,
      consistentMatches: matches.length,
      supportCells: cells,
      minimumDistance,
      transform: matches.length >= 4 ? transform : undefined,
      matches:
        matches.length >= 4
          ? matches.slice(0, 24).map(({ from, to, distance }) => ({
              from: { x: from.x, y: from.y },
              to: { x: to.x, y: to.y },
              distance,
            }))
          : [],
    },
    image: includeImage ? await matchImage(view, matches.length >= 4 ? matches : []) : undefined,
  };
}
