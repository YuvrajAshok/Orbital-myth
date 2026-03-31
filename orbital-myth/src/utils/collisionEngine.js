function subtractInterval(intervals, blockStart, blockEnd) {
  const next = [];
  for (const [start, end] of intervals) {
    if (blockEnd <= start || blockStart >= end) {
      next.push([start, end]);
      continue;
    }
    if (blockStart > start) next.push([start, blockStart]);
    if (blockEnd < end) next.push([blockEnd, end]);
  }
  return next;
}

export function getLineOpenIntervals(lineY, maxWidth, planets, margin = 20, padding = 10) {
  let intervals = [[margin, maxWidth - margin]];

  const blockers = [];
  for (const planet of planets) {
    const dy = lineY - planet.y;
    if (Math.abs(dy) >= planet.radius) continue;
    const dx = Math.sqrt(planet.radius * planet.radius - dy * dy);
    blockers.push({
      start: planet.x - dx - padding,
      end: planet.x + dx + padding,
    });
  }

  blockers.sort((a, b) => a.start - b.start);
  for (const blocker of blockers) {
    intervals = subtractInterval(intervals, blocker.start, blocker.end);
    if (intervals.length === 0) break;
  }

  return intervals.filter(([start, end]) => end - start > 12);
}

function fitPrefixToWidth(ctx, text, maxWidth) {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;

  let result = '';
  for (let i = 0; i < text.length; i += 1) {
    const candidate = result + text[i];
    if (ctx.measureText(candidate).width > maxWidth) break;
    result = candidate;
  }
  return result.trimEnd();
}

function splitTextByWidth(ctx, text, targetWidth) {
  if (!text) return 0;
  let width = 0;
  let index = 0;
  for (let i = 0; i < text.length; i += 1) {
    const w = ctx.measureText(text[i]).width;
    if (width + w > targetWidth) break;
    width += w;
    index = i + 1;
  }
  return index;
}

export function drawLineWithCollisions(ctx, text, lineY, intervals) {
  if (!text.trim() || intervals.length === 0) return;

  if (intervals.length >= 2) {
    // Explicitly split each collided line into left and right text blocks.
    const left = intervals[0];
    const right = intervals[intervals.length - 1];
    const leftWidth = left[1] - left[0];
    const rightWidth = right[1] - right[0];
    const total = Math.max(1, leftWidth + rightWidth);
    const targetLeftWidth = ctx.measureText(text).width * (leftWidth / total);
    const splitIndex = splitTextByWidth(ctx, text, targetLeftWidth);

    const rawLeft = text.slice(0, splitIndex).trimEnd();
    const rawRight = text.slice(splitIndex).trimStart();
    const leftText = fitPrefixToWidth(ctx, rawLeft, leftWidth);
    const rightText = fitPrefixToWidth(ctx, rawRight, rightWidth);

    if (leftText) ctx.fillText(leftText, left[0], lineY);
    if (rightText) ctx.fillText(rightText, right[0], lineY);
    return;
  }

  let remaining = text;

  for (const [start, end] of intervals) {
    if (!remaining.trim()) break;
    const availableWidth = end - start;
    const chunk = fitPrefixToWidth(ctx, remaining, availableWidth);
    if (!chunk) continue;

    ctx.fillText(chunk, start, lineY);
    remaining = remaining.slice(chunk.length).trimStart();
  }
}

