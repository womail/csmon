"use client";

import type { Story } from "@/lib/cluster";
import { FAST_MAP_W, worldX, worldY } from "@/lib/fast-map-projection";
import { newspaperWorldCallouts, type NewspaperCallout } from "@/lib/newspaper";
import { WORLD_LAND_PATHS } from "@/lib/world-land-paths";

const CROP = { x: 0, y: 28, w: FAST_MAP_W, h: 368 };
const MAP = { x: 214, y: 54, w: 672, h: 300 };
const VIEW = { w: 1100, h: 372 };

function round(value: number) {
  return Math.round(value * 100) / 100;
}

type PlacedCallout = NewspaperCallout & {
  pinX: number;
  pinY: number;
  side: "left" | "right";
  labelY: number;
};

function pinPoint(lat: number, lng: number) {
  const x = worldX(lng);
  const y = worldY(lat);
  return {
    x: round(MAP.x + ((x - CROP.x) / CROP.w) * MAP.w),
    y: round(MAP.y + ((y - CROP.y) / CROP.h) * MAP.h),
  };
}

function inMap(pin: { x: number; y: number }) {
  return pin.x >= MAP.x + 8 && pin.x <= MAP.x + MAP.w - 8 && pin.y >= MAP.y + 8 && pin.y <= MAP.y + MAP.h - 8;
}

function placeCallouts(callouts: NewspaperCallout[]): PlacedCallout[] {
  const pinned = callouts
    .map((callout) => {
      const pin = pinPoint(callout.lat, callout.lng);
      return { callout, pin };
    })
    .filter(({ pin }) => inMap(pin));

  const left: typeof pinned = [];
  const right: typeof pinned = [];
  for (const row of pinned) {
    (row.pin.x < MAP.x + MAP.w / 2 ? left : right).push(row);
  }
  left.sort((a, b) => a.pin.y - b.pin.y);
  right.sort((a, b) => a.pin.y - b.pin.y);

  while (left.length > 3 && right.length < 3) right.push(left.pop()!);
  while (right.length > 3 && left.length < 3) left.push(right.pop()!);
  left.sort((a, b) => a.pin.y - b.pin.y);
  right.sort((a, b) => a.pin.y - b.pin.y);

  const stack = (rows: typeof pinned, side: "left" | "right"): PlacedCallout[] => {
    const top = MAP.y + 18;
    const span = MAP.h - 36;
    return rows.map((row, index) => ({
      ...row.callout,
      pinX: row.pin.x,
      pinY: row.pin.y,
      side,
      labelY: round(rows.length === 1 ? MAP.y + MAP.h / 2 : top + (span * index) / (rows.length - 1)),
    }));
  };

  return [...stack(left, "left"), ...stack(right, "right")];
}

function wrapHeadline(text: string) {
  if (text.length <= 22) return [text];
  const slice = text.slice(0, 22);
  const space = slice.lastIndexOf(" ");
  const first = (space > 10 ? slice.slice(0, space) : slice).trim();
  const rest = text.slice(first.length).trim();
  return rest ? [first, rest] : [first];
}

export function NewspaperWorld({
  stories,
  dateLabel,
  onOpen,
}: {
  stories: Story[];
  dateLabel: string;
  onOpen: (story: Story) => void;
}) {
  const placed = placeCallouts(newspaperWorldCallouts(stories));
  if (!placed.length) return null;

  const featured = placed.find((row) => row.hot) ?? placed[0]!;
  const landScaleX = round(MAP.w / CROP.w);
  const landScaleY = round(MAP.h / CROP.h);

  return (
    <figure className="mt-4 overflow-hidden border border-[#c4b49a] bg-[#f3ead6]">
      <svg
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        className="block h-auto w-full"
        role="img"
        aria-label="The world today"
      >
        <rect width={VIEW.w} height={VIEW.h} fill="#f3ead6" />
        <text x="22" y="28" fill="#1c1712" fontFamily='Georgia, "Times New Roman", Times, serif' fontSize="18" fontWeight="700">
          The world today
        </text>
        <text x="22" y="46" fill="#5c5146" fontFamily='Georgia, "Times New Roman", Times, serif' fontSize="11">
          {dateLabel}
        </text>

        <rect x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} fill="#d5c4a4" />
        <g
          transform={`translate(${MAP.x} ${MAP.y}) scale(${landScaleX} ${landScaleY}) translate(${-CROP.x} ${-CROP.y})`}
        >
          {WORLD_LAND_PATHS.map((d, index) => (
            <path key={index} d={d} fill="#8f7b62" stroke="#4f4336" strokeWidth="0.55" />
          ))}
        </g>
        {[0.25, 0.5, 0.75].map((t) => (
          <g key={t} stroke="#c4b08e" strokeWidth="0.6">
            <line x1={MAP.x} x2={MAP.x + MAP.w} y1={round(MAP.y + MAP.h * t)} y2={round(MAP.y + MAP.h * t)} />
            <line y1={MAP.y} y2={MAP.y + MAP.h} x1={round(MAP.x + MAP.w * t)} x2={round(MAP.x + MAP.w * t)} />
          </g>
        ))}
        <rect x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} fill="none" stroke="#6d5e4c" strokeWidth="0.9" />

        {placed.map((row) => {
          const labelX = row.side === "left" ? 198 : 902;
          const elbowX = row.side === "left" ? 206 : 894;
          return (
            <g key={`line-${row.story.id}`}>
              <polyline
                points={`${labelX},${row.labelY} ${elbowX},${row.labelY} ${row.pinX},${row.pinY}`}
                fill="none"
                stroke="#6b5e50"
                strokeWidth="0.9"
              />
            </g>
          );
        })}

        {placed.map((row) => {
          const featuredPin = row.story.id === featured.story.id;
          return (
            <g key={`pin-${row.story.id}`}>
              {featuredPin ? (
                <>
                  <circle cx={row.pinX} cy={row.pinY} r="16" fill="#b4532a" fillOpacity="0.12" stroke="#b4532a" strokeOpacity="0.35" />
                  <circle cx={row.pinX} cy={row.pinY} r="10" fill="none" stroke="#b4532a" strokeOpacity="0.55" />
                </>
              ) : null}
              <circle
                cx={row.pinX}
                cy={row.pinY}
                r={row.hot ? 4.4 : 3.6}
                fill={row.hot ? "#b4532a" : "#3d4f63"}
                stroke="#f3ead6"
                strokeWidth="1.2"
              />
            </g>
          );
        })}

        {placed.map((row) => {
          const lines = wrapHeadline(row.headline);
          const anchor = row.side === "left" ? "end" : "start";
          const x = row.side === "left" ? 192 : 908;
          return (
            <g
              key={`label-${row.story.id}`}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`${row.place}: ${row.headline}`}
              onClick={() => onOpen(row.story)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onOpen(row.story);
                }
              }}
            >
              <rect
                x={row.side === "left" ? 8 : 900}
                y={row.labelY - 16}
                width="192"
                height={28 + lines.length * 13}
                fill="transparent"
              />
              <text
                x={x}
                y={row.labelY}
                textAnchor={anchor}
                fill="#1c1712"
                fontFamily='Georgia, "Times New Roman", Times, serif'
                fontSize="14"
                fontWeight="700"
              >
                {row.place}
              </text>
              {lines.map((line, index) => (
                <text
                  key={`${row.story.id}:${index}`}
                  x={x}
                  y={row.labelY + 15 + index * 13}
                  textAnchor={anchor}
                  fill="#3b332c"
                  fontFamily='Georgia, "Times New Roman", Times, serif'
                  fontSize="11"
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        World map of the leading stories in this edition. Click a place to open the article.
      </figcaption>
    </figure>
  );
}
