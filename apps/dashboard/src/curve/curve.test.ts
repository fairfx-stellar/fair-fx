import { depthOf, exitOf, monotoneSlopes, overlaps, placeLabels, runsOf, samplesOf, sizeShare, smoothPath } from '@fair-fx/dashboard/curve';

const LADDER = ['100', '1000', '10000', '100000'];

describe('the place of a size', () => {
  it('gives each step of ten the same room', () => {
    expect(LADDER.map((size) => sizeShare(size, LADDER))).toEqual([0, expect.closeTo(1 / 3), expect.closeTo(2 / 3), 1]);
  });

  it('stands at the start of a ladder with one rung', () => {
    expect(sizeShare('100', ['100'])).toBe(0);
  });
});

describe('the curve through the measured points', () => {
  it('is flat at a point where the line turns, so it never passes a measured value', () => {
    const slopes = monotoneSlopes([{ x: 0, y: 0 }, { x: 10, y: 20 }, { x: 20, y: 5 }]);

    expect(slopes[1]).toBe(0);
  });

  it('starts and ends on the points, and draws one point alone as a dot', () => {
    expect(smoothPath([{ x: 0, y: 1 }, { x: 30, y: 1 }])).toBe('M0.0,1.0C10.0,1.0,20.0,1.0,30.0,1.0');
    expect(smoothPath([{ x: 5, y: 6 }])).toBe('M5.0,6.0h0');
    expect(smoothPath([])).toBe('');
  });

  it('leaves the picture where it crosses the bottom', () => {
    const exit = exitOf([{ x: 0, y: 0 }, { x: 100, y: 200 }], 50);

    expect(exit?.x).toBeCloseTo(25, 2);
    expect(exit?.y).toBe(50);
  });

  it('does not leave when it stays above, and leaves at once when it starts below', () => {
    expect(exitOf([{ x: 0, y: 0 }, { x: 100, y: 20 }], 50)).toBeUndefined();
    expect(exitOf([{ x: 7, y: 80 }, { x: 100, y: 90 }], 50)).toEqual({ x: 7, y: 50 });
  });

  it('is followed point by point, from the first measured point to the last', () => {
    const samples = samplesOf([{ x: 0, y: 0 }, { x: 20, y: 10 }], 10);

    expect(samples).toEqual([{ x: 0, y: 0 }, { x: 10, y: 5 }, { x: 20, y: 10 }]);
  });

  it('breaks at a size with no quote', () => {
    expect(runsOf([1, 2, null, 3, null, null])).toEqual([[1, 2], [3]]);
  });
});

describe('the depth of the picture of one size', () => {
  it.each([
    { what: 'the worst venue', gaps: [-12, 46, 364], depth: 364 },
    { what: 'half a limit past the limit when every venue is inside it', gaps: [5, 40], depth: 150 },
    { what: 'nine limits when a venue is far deeper, so the limit still shows', gaps: [-9, 46, 5569], depth: 900 },
    { what: 'more when a venue pays a lot more, so that it fits over the line', gaps: [-60, 10], depth: 420 },
  ])('goes to $what', ({ gaps, depth }) => {
    expect(depthOf(gaps, 100, 7)).toBe(depth);
  });
});

describe('the labels', () => {
  const ROOM = { x: 0, y: 0, width: 100, height: 100 };
  const box = (x: number, y: number) => ({ x, y, width: 20, height: 10 });

  it('takes the first place that is free', () => {
    const placed = placeLabels([{ id: 'a', places: [box(0, 0)] }, { id: 'b', places: [box(10, 5), box(40, 5)] }], ROOM);

    expect(placed.get('b')).toEqual(box(40, 5));
  });

  it('keeps off a line where it can, and covers one rather than go missing', () => {
    const line = [box(15, 12)];

    expect(placeLabels([{ id: 'a', places: [box(10, 10), box(60, 10)] }], ROOM, line).get('a')).toEqual(box(60, 10));
    expect(placeLabels([{ id: 'a', places: [box(10, 10)] }], ROOM, line).get('a')).toEqual(box(10, 10));
  });

  it('leaves out a label that fits only outside the picture or on another label', () => {
    const placed = placeLabels([{ id: 'a', places: [box(0, 0)] }, { id: 'b', places: [box(90, 0), box(10, 5)] }], ROOM);

    expect([...placed.keys()]).toEqual(['a']);
  });

  it('counts boxes that only touch as apart', () => {
    expect(overlaps(box(0, 0), box(20, 0))).toBe(false);
    expect(overlaps(box(0, 0), box(19, 9))).toBe(true);
  });
});
