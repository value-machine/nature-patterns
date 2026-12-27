import type {
  ToolboxFamily,
  ToolboxFilter,
  ToolboxMethod,
  ToolboxWeight,
  ToolboxWhere,
} from "@/features/toolbox-map/types/toolboxMethod.types";

/** The methods games use to make nature from maths cheaply, grouped by family. */
export const TOOLBOX_FAMILIES: readonly ToolboxFamily[] = [
  {
    name: "Random from position",
    methods: [
      {
        name: "Hash functions",
        makes: "the dice behind everything: a number from a position, the same every time",
        where: "frame",
        weight: 1,
        live: true,
        note: "PCG and integer hashes are faster and cleaner than the sine trick",
      },
      {
        name: "Value and gradient noise",
        makes: "soft hills of randomness; Perlin, simplex and OpenSimplex2 avoid the grid look",
        where: "frame",
        weight: 1,
        live: true,
      },
      {
        name: "Fractal sums (fBm)",
        makes: "clouds, terrain, coastlines: noise at doubling detail",
        where: "frame",
        weight: 1,
        live: true,
      },
      {
        name: "Ridged and billowy sums",
        makes: "mountain crests, puffy clouds; hybrid multifractals keep valleys smooth",
        where: "frame",
        weight: 1,
        live: true,
      },
      {
        name: "Domain warping",
        makes: "stirred stone, oil, coral outlines",
        where: "frame",
        weight: 2,
        live: true,
      },
      {
        name: "Cell noise (Worley, Voronoi)",
        makes: "cracks, scales, foam, stone walls, cell walls",
        where: "frame",
        weight: 2,
        live: true,
      },
      {
        name: "Gabor and sparse convolution noise",
        makes: "noise with a chosen direction and size: wood grain, brushed rock, combed grass",
        where: "frame",
        weight: 2,
        live: false,
      },
      {
        name: "Blue noise and golden-ratio sequences",
        makes: "even scatter without a grid, dithering that hides banding, cheap sampling",
        where: "frame",
        weight: 1,
        live: false,
      },
      {
        name: "Spectral synthesis (FFT)",
        makes:
          "shape the mix of big and small, then turn it into a surface: oceans, terrain of a set roughness",
        where: "memory",
        weight: 2,
        live: false,
      },
    ],
  },
  {
    name: "Shape and distance",
    methods: [
      {
        name: "Signed distance fields",
        makes:
          "pebbles, blobs, rocks, shorelines; a smooth minimum or maximum melts shapes together",
        where: "frame",
        weight: 1,
        live: true,
      },
      {
        name: "Exact distance transform",
        makes: "grow, shrink, rim and clearance for any painted mask",
        where: "once",
        weight: 1,
        live: false,
      },
      {
        name: "Jump flooding",
        makes: "the same distances on the graphics chip, every frame, for moving shapes",
        where: "frame",
        weight: 2,
        live: false,
      },
      {
        name: "Dead leaves and texture bombing",
        makes:
          "overlapping leaves, pebbles, petals, scales; bombing places them per cell in the shader",
        where: "frame",
        weight: 1,
        live: true,
      },
    ],
  },
  {
    name: "Hiding the repeat",
    methods: [
      {
        name: "Layers at odd scales",
        makes: "two copies that line up again only far away",
        where: "frame",
        weight: 1,
        live: false,
      },
      {
        name: "Random tile offsets",
        makes: "each tile cell turned and shifted by a hash",
        where: "frame",
        weight: 1,
        live: false,
      },
      {
        name: "Hex tiling with histogram-preserving blend",
        makes: "blends three tile reads without the blur; Heitz and Neyret 2018, Mikkelsen 2022",
        where: "frame",
        weight: 1,
        live: false,
      },
      {
        name: "Wang and corner tiles",
        makes: "a small set of tiles whose edges always fit, laid at random",
        where: "frame",
        weight: 1,
        live: false,
      },
      {
        name: "Wave function collapse",
        makes: "layouts from a sample: fields, towns, cliffs, ruins",
        where: "once",
        weight: 2,
        live: false,
      },
    ],
  },
  {
    name: "Terrain",
    methods: [
      {
        name: "Midpoint displacement",
        makes: "the classic cheap terrain; shows the grid",
        where: "once",
        weight: 1,
        live: false,
      },
      {
        name: "Plate and belt fields",
        makes: "mountain chains along lines, bent by noise",
        where: "once",
        weight: 1,
        live: false,
      },
      {
        name: "Drainage and flow accumulation",
        makes: "rivers that run downhill and join; priority flood fills the lakes",
        where: "once",
        weight: 2,
        live: true,
      },
      {
        name: "Droplet hydraulic erosion",
        makes: "gullies and fans from thousands of simulated raindrops",
        where: "once",
        weight: 3,
        live: true,
      },
      {
        name: "Thermal erosion",
        makes: "scree slopes: steep ground slides until it rests",
        where: "memory",
        weight: 2,
        live: false,
      },
      {
        name: "Slope-aligned gully noise",
        makes: "fake erosion per pixel: stripes that follow the slope",
        where: "frame",
        weight: 2,
        live: false,
      },
      {
        name: "Sand ripples",
        makes: "a lopsided wave bent by noise",
        where: "frame",
        weight: 1,
        live: true,
      },
    ],
  },
  {
    name: "Water, air and light",
    methods: [
      {
        name: "Sums of sines and Gerstner waves",
        makes: "rolling swell; sharp crests when points circle",
        where: "frame",
        weight: 1,
        live: true,
      },
      {
        name: "FFT ocean",
        makes: "thousands of waves at once, true to wind speed (Tessendorf)",
        where: "memory",
        weight: 2,
        live: false,
      },
      {
        name: "Ripple height field",
        makes: "wakes, splashes, rain on a pond: the wave equation on a small grid",
        where: "memory",
        weight: 1,
        live: false,
      },
      {
        name: "Shallow water (virtual pipes)",
        makes: "floods, filling basins, river flow you can change",
        where: "memory",
        weight: 2,
        live: false,
      },
      {
        name: "Stable fluids",
        makes: "smoke, ink, steam that swirl and fade (Stam)",
        where: "memory",
        weight: 2,
        live: false,
      },
      {
        name: "Curl noise",
        makes: "currents and smoke that never pile up",
        where: "frame",
        weight: 2,
        live: true,
      },
      {
        name: "Caustics",
        makes: "light nets on the bottom from surface curvature",
        where: "frame",
        weight: 1,
        live: true,
      },
      {
        name: "Sky scattering along the view ray",
        makes: "sky and sunset colours at any sun height, straight from the physics of air",
        where: "frame",
        weight: 2,
        live: true,
        note: "draw it again only when the sun has moved; lookup tables do the same for less",
      },
      {
        name: "Sky scattering with lookup tables",
        makes:
          "sky and sunset colours from the physics of air, cheap after a small bake (Hillaire 2020)",
        where: "memory",
        weight: 1,
        live: false,
      },
      {
        name: "Ray-marched clouds",
        makes: "volume clouds with light passing through",
        where: "frame",
        weight: 3,
        live: false,
      },
      {
        name: "Wind sway",
        makes:
          "grass, palms and reeds bent by travelling noise: per pixel, or cheaper on meshes in the vertex shader",
        where: "frame",
        weight: 1,
        live: true,
      },
    ],
  },
  {
    name: "Growth",
    methods: [
      {
        name: "Reaction-diffusion",
        makes: "spots, stripes, brain coral, fingerprints",
        where: "memory",
        weight: 1,
        live: true,
      },
      {
        name: "Growth-line records (shell pigment)",
        makes:
          "sea-shell stripes, zigzags and tents: a row of cells writes its history as the edge grows",
        where: "once",
        weight: 1,
        live: true,
      },
      {
        name: "Cellular automata",
        makes: "caves, forest fire, falling sand, moss spreading, snow crystals",
        where: "memory",
        weight: 1,
        live: true,
      },
      {
        name: "Diffusion-limited aggregation",
        makes: "frost, lightning, mineral ferns, coral fans",
        where: "once",
        weight: 2,
        live: true,
      },
      {
        name: "Slime mould (Physarum) agents",
        makes: "vein networks, animal trails, roads between towns",
        where: "memory",
        weight: 2,
        live: false,
      },
      {
        name: "Differential growth",
        makes: "lettuce edges, coral rims, folded leaves",
        where: "once",
        weight: 2,
        live: true,
      },
      {
        name: "Phyllotaxis",
        makes: "sunflowers, rosettes, pine cones, palm crowns",
        where: "once",
        weight: 1,
        live: true,
      },
      {
        name: "Fourier outlines",
        makes: "leaf, petal and feather shapes: an edge drawn as a sum of a few waves",
        where: "once",
        weight: 1,
        live: true,
      },
      {
        name: "L-systems and recursive branching",
        makes: "plants, roots, river deltas",
        where: "once",
        weight: 1,
        live: true,
      },
      {
        name: "Space colonisation",
        makes: "full tree crowns, leaf veins, roots that fill a shape",
        where: "once",
        weight: 2,
        live: true,
      },
      {
        name: "Shrinkage cracks",
        makes: "dried mud, glaze, bark plates",
        where: "frame",
        weight: 2,
        live: true,
      },
    ],
  },
  {
    name: "Placing many things",
    methods: [
      {
        name: "Jittered grid",
        makes: "the cheapest even scatter",
        where: "once",
        weight: 1,
        live: false,
      },
      {
        name: "Poisson disc and dart throwing",
        makes: "trees and stones that never touch, room by terrain",
        where: "once",
        weight: 1,
        live: true,
      },
      {
        name: "Environment niche rules",
        makes: "which plant where, from water, shade, salt and slope",
        where: "once",
        weight: 1,
        live: false,
      },
      {
        name: "Competition and succession",
        makes: "forests that thin out and fill gaps over time",
        where: "tick",
        weight: 2,
        live: false,
      },
      {
        name: "Boids",
        makes: "fish schools, flocks of birds",
        where: "tick",
        weight: 2,
        live: true,
      },
      {
        name: "Flow-field steering",
        makes: "herds and crowds sharing one direction map",
        where: "tick",
        weight: 1,
        live: false,
      },
      {
        name: "Random walks and Lévy flights",
        makes: "foraging paths, wandering animals",
        where: "tick",
        weight: 1,
        live: false,
      },
    ],
  },
  {
    name: "Learned and captured",
    methods: [
      {
        name: "Neural textures and materials",
        makes: "compressed detail, decoded by a small network",
        where: "frame",
        weight: 2,
        live: false,
      },
      {
        name: "Image models",
        makes: "make tiles and sprites ahead of time, never live",
        where: "offline",
        weight: 3,
        live: false,
      },
      {
        name: "Gaussian splats",
        makes: "captured real places, not generated; heavy",
        where: "frame",
        weight: 3,
        live: false,
      },
    ],
  },
];

export const TOOLBOX_WHERE_LABEL: Record<ToolboxWhere, string> = {
  once: "Once, processor",
  frame: "Each frame, graphics",
  memory: "Picture with memory",
  tick: "Each tick, processor",
  offline: "Offline tool",
};

export const TOOLBOX_WEIGHT_LABEL: Record<ToolboxWeight, string> = {
  1: "light",
  2: "medium",
  3: "heavy",
};

export const TOOLBOX_FILTERS: readonly { value: ToolboxFilter; label: string }[] = [
  { value: "all", label: "Everything" },
  { value: "live", label: "Live in this app" },
  { value: "light", label: "Light enough for every frame" },
  { value: "once", label: "Made once" },
];

const MATCHES: Record<ToolboxFilter, (m: ToolboxMethod) => boolean> = {
  all: () => true,
  live: (m) => m.live,
  light: (m) => m.weight === 1,
  once: (m) => m.where === "once",
};

/** The families with only the methods that pass `filter`; empty families are left out. */
export function filterToolboxFamilies(
  families: readonly ToolboxFamily[],
  filter: ToolboxFilter
): ToolboxFamily[] {
  return families
    .map((family) => ({ ...family, methods: family.methods.filter(MATCHES[filter]) }))
    .filter((family) => family.methods.length > 0);
}
