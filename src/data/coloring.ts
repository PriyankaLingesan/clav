/**
 * Coloring-book illustrations — handcrafted pixel line art.
 *
 *   '#' — ink line (outline / detail), never colorable
 *   '.' — colorable region (starts blank)
 *   ' ' — empty background
 *
 * Any '.' on the edge of the drawing is promoted to ink automatically so outlines
 * stay crisp. This replaces the old procedurally-generated shapes with real art.
 */

export type CellType = "empty" | "ink" | "fill";

export interface Template {
  id: string;
  name: string;
  emoji: string;
  w: number;
  h: number;
  cells: CellType[];
  colorable: number;
}

interface Art {
  id: string;
  name: string;
  emoji: string;
  rows: string[];
}

const ART: Art[] = [
  {
    id: "heart",
    name: "Heart",
    emoji: "💗",
    rows: [
      "  ###    ###  ",
      " #...#  #...# ",
      "#.....##.....#",
      "#............#",
      "#............#",
      " #..........# ",
      "  #........#  ",
      "   #......#   ",
      "    #....#    ",
      "     #..#     ",
      "      ##      ",
    ],
  },
  {
    id: "flower",
    name: "Flower",
    emoji: "🌸",
    rows: [
      "     ####     ",
      "   ##....##   ",
      "  #........#  ",
      "  #..####..#  ",
      "  #..#..#..#  ",
      "  #........#  ",
      "   ##....##   ",
      "     #..#     ",
      "     #..#     ",
      "   ###..#     ",
      "  #...#..#    ",
      "   ##.#..#    ",
      "     #..#     ",
      "    ######    ",
    ],
  },
  {
    id: "cat",
    name: "Cat",
    emoji: "🐱",
    rows: [
      " ##        ## ",
      " #.#      #.# ",
      " #..######..# ",
      "#............#",
      "#.#........#.#",
      "#............#",
      "#....####....#",
      "#............#",
      " #..........# ",
      " #..........# ",
      "  ##########  ",
    ],
  },
  {
    id: "house",
    name: "House",
    emoji: "🏠",
    rows: [
      "      ##      ",
      "     #..#     ",
      "    #....#    ",
      "   #......#   ",
      "  #........#  ",
      " #..........# ",
      "#............#",
      "#..####......#",
      "#..#..#......#",
      "#..#..#......#",
      "#..#..#......#",
      "##############",
    ],
  },
  {
    id: "mushroom",
    name: "Mushroom",
    emoji: "🍄",
    rows: [
      "    ######    ",
      "  ##......##  ",
      " #..........# ",
      "#....####....#",
      "#....####....#",
      "#..........#",
      "#..####.....#",
      " #..........# ",
      "  ##......##  ",
      "    #....#    ",
      "    #....#    ",
      "    ######    ",
    ],
  },
  {
    id: "gem",
    name: "Gem",
    emoji: "💎",
    rows: [
      "  ########  ",
      " #........# ",
      "#..........#",
      " #........# ",
      "  #......#  ",
      "   #....#   ",
      "    #..#    ",
      "     ##     ",
    ],
  },
];

function fromGrid(art: Art): Template {
  const h = art.rows.length;
  const w = Math.max(...art.rows.map((r) => r.length));
  const at = (x: number, y: number) => art.rows[y]?.[x] ?? " ";
  const isPic = (x: number, y: number) => {
    const c = at(x, y);
    return c === "." || c === "#";
  };

  const cells: CellType[] = [];
  let colorable = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = at(x, y);
      const i = y * w + x;
      if (c === " ") {
        cells[i] = "empty";
      } else if (c === "#") {
        cells[i] = "ink";
      } else {
        const edge =
          x === 0 ||
          y === 0 ||
          x === w - 1 ||
          y === h - 1 ||
          !isPic(x - 1, y) ||
          !isPic(x + 1, y) ||
          !isPic(x, y - 1) ||
          !isPic(x, y + 1);
        if (edge) {
          cells[i] = "ink";
        } else {
          cells[i] = "fill";
          colorable++;
        }
      }
    }
  }
  return { id: art.id, name: art.name, emoji: art.emoji, w, h, cells, colorable };
}

export const TEMPLATES: Template[] = ART.map(fromGrid);

export const PAINT_PALETTE = [
  "#f5a97f", "#f7d36b", "#7bb661", "#4f8a44", "#9bd3e8", "#5fa9d6",
  "#d96c8b", "#b98ec7", "#e6cfa3", "#caa472", "#8a6244", "#fff8e8",
  "#3a2e2a", "#f7c8d8", "#a8d68a", "#cfd8ff",
];
