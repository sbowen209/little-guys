/** What the graphics card is told to do for the board. The sums are in the measure of the map, like layout.js. */

/** A picture over the whole screen. `p` is where that is on the board. */
export const SCREEN = `
layout(location=0) in vec2 a_at;
uniform vec4 u_view;
out vec2 p; out vec2 s;
void main() { s = a_at; p = u_view.xy + vec2(a_at.x, -a_at.y) * u_view.zw; gl_Position = vec4(a_at, 0., 1.); }`;

const BOARD = `
const vec2 STEP = vec2(770., 560.); const vec2 HALF = vec2(350., 245.);
int cellAt(vec2 p, out vec2 q) {
  vec2 c = floor(p / STEP + .5); q = p - c * STEP;
  if (abs(c.x) > 1. || c.y < 0. || c.y > 6. || ((c.y == 0. || c.y == 6.) && c.x != 0.)) return -1;
  return int(c.y) * 3 + int(c.x) + 1;
}`;

/** Grass, and his water under the holes in it. */
export const GROUND = `
in vec2 p; in vec2 s; out vec4 color;
uniform sampler2D u_grass, u_water, u_shores;
uniform float u_time, u_fine, u_near; uniform int u_only; uniform float u_shore[21];
${BOARD}
float shoreAt(float cell, vec2 q) {
  vec2 uv = clamp((q + HALF) / (HALF * 2.), vec2(.003), vec2(.997));
  return (texture(u_shores, (vec2(mod(cell, 4.), floor(cell / 4.)) + uv) / vec2(4., 3.)).r * 255. - 128.) / 127. * 40.;
}
void main() {
  vec2 q; int cell = cellAt(p, q);
  float noise = texture(u_water, p / 233.).r, wide = texture(u_water, p / 1130. + .3).r;
  vec2 past = abs(q) - HALF; float out_ = cell < 0 ? 60. : max(past.x, past.y);
  float rough = (noise - .35) * 70.;
  vec3 grass = texture(u_grass, p / 358.).rgb;
  // Two more looks at the same grass, turned and larger, so that it does not repeat to the eye.
  grass = mix(grass, texture(u_grass, vec2(p.y, -p.x) / 517.).rgb, .35 + (wide - .35) * 1.2);
  grass *= .84 + wide * .5;
  // Close to one zone, the others are forest floor like everything between them.
  float gone = cell >= 0 && cell != u_only ? u_near : 0.;
  float deep = mix(smoothstep(-14., 34., out_ + rough * .4), 1., gone);
  vec3 floor_ = grass * mix(vec3(1.), vec3(.30, .34, .40), deep);

  float cellShore = cell < 0 ? -1. : u_shore[cell];
  if (cellShore >= 0. && gone < .995) {
    float d = shoreAt(cellShore, q);
    d -= smoothstep(2., 30., out_ + rough * .3) * 60.;
    float e = 1.6;
    vec2 n = vec2(shoreAt(cellShore, q + vec2(e, 0.)) - shoreAt(cellShore, q - vec2(e, 0.)), shoreAt(cellShore, q + vec2(0., e)) - shoreAt(cellShore, q - vec2(0., e)));
    n = length(n) > .01 ? normalize(n) : vec2(0.);
    // The bank: wet earth along the edge.
    floor_ *= 1. - .5 * smoothstep(-5.5, 0., d) - .12 * smoothstep(-14., 0., d);
    if (d > -1.) {
      bool lake = cell == 10; bool poison = cell % 3 == 2;
      if (cell == 19) poison = q.x > 0.;
      vec2 wob = (texture(u_water, p / 210. + u_time * vec2(.012, .007)).rg - .42) * .07;
      vec3 a = texture(u_water, p / 560. + wob + u_time * vec2(.0050, .0032)).rgb;
      vec3 b = texture(u_water, p.yx / 420. - wob + u_time * vec2(-.0040, .0052) + .41).rgb;
      vec3 w = (a + b) * .5; vec3 mean = vec3(.227, .600, .498); w = mean + (w - mean) * 1.15;
      if (lake) w = mix(w, vec3(.50, .80, .76), .34) + vec3(.02);
      else if (poison) w = mix(w, vec3(.588, .549, .910), .72);
      else w = mix(w, vec3(.345, .845, .490), .70);
      // Small waves catch the light.
      float r1 = texture(u_water, p / 88. + u_time * vec2(.021, -.013)).g, r2 = texture(u_water, p / 61. - u_time * vec2(.017, .019)).g;
      float glint = smoothstep(.355, .50, r1 * r2) * u_fine;
      w += glint * .085;
      w *= .95 + .06 * smoothstep(.30, .42, r1 * r2);
      // The bank stands above it and throws its shadow, as the trees do. On the other side the light catches the edge.
      float lean = dot(n, normalize(vec2(1., 1.2)));
      w *= 1. - .62 * smoothstep(9., 0., d) * smoothstep(-.1, .9, lean) - .25 * smoothstep(3., 0., d);
      w += vec3(.75, 1., .9) * .20 * smoothstep(4., .6, d) * smoothstep(.1, .9, -lean);
      // A soft line of light that comes and goes along the shore.
      float line = 5.5 + 2.2 * sin(u_time * .55 + noise * 13.);
      w += .13 * smoothstep(1.7, 0., abs(d - line)) * smoothstep(.2, .6, texture(u_water, p / 47. + .2).r + .12);
      // Now and then a ring.
      for (int i = 0; i < 2; i += 1) {
        float t = u_time * .21 + float(i) * .5; vec2 g = floor(p / 170.) + float(i) * 7.; vec2 h = fract(sin(vec2(dot(g, vec2(12.9, 78.2)) + floor(t), dot(g, vec2(39.3, 11.1)) + floor(t))) * 43758.5);
        float at = length((p - (floor(p / 170.) + .2 + h * .6) * 170.) * vec2(1., 1.25)); float f = fract(t) * 1.6;
        if (h.x + h.y > 1.15) w += .22 * smoothstep(1.6, 0., abs(at - f * 26.)) * (1. - smoothstep(.5, 1., f)) * step(f * 26., d);
      }
      floor_ = mix(floor_, w, smoothstep(-.35, .35, d) * (1. - gone));
    }
  }
  color = vec4(floor_, 1.);
}`;

/** Copies of a picture. They stand still: only smoke, water and the fish under it move, and slowly. */
export const COPIES = `
layout(location=0) in vec2 a_at;
layout(location=1) in vec4 i_place; layout(location=2) in vec4 i_from; layout(location=3) in vec2 i_move; layout(location=4) in vec4 i_tone; layout(location=5) in vec2 i_more;
uniform vec4 u_view; uniform float u_time, u_turn, u_near, u_only;
out vec2 uv; out vec2 inside; out vec4 tone; flat out vec4 bounds; flat out float kind; flat out float wait; flat out float more; out vec2 p;
void main() {
  wait = i_move.x; kind = i_move.y; more = i_more.x; tone = i_tone; inside = a_at;
  // Whose it is: a piece of a zone goes when the camera is close to another one, and trees come in its place (their number is below 0).
  float own = i_more.y, seen = own > .5 ? (own == u_only ? 1. : 1. - u_near) : own < -.5 ? (-own == u_only ? 0. : u_near) : 1.;
  if (seen < .004) { gl_Position = vec4(2., 2., 0., 1.); return; }
  tone.a *= seen;
  bounds = vec4(min(i_from.xy, i_from.zw), max(i_from.xy, i_from.zw));
  uv = mix(i_from.xy, i_from.zw, a_at);
  float up = 1. - a_at.y; vec2 size = i_place.zw;
  vec2 at = i_place.xy + (a_at - .5) * size;
  if (kind == 4.) at = vec2(i_place.x + (a_at.x - .5) * size.x + up * size.y * .52, i_place.y + size.y * .47 - size.y * .06 + up * size.y * .26);
  if (kind == 2.) {
    float t = u_time * .16; vec2 c = at - i_place.xy; float turn = .10 * sin(t * 1.3) ; c = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * c;
    c.x += sin(u_time * 1.1 + a_at.x * 4.) * 3. * a_at.x; at = i_place.xy + c + vec2(cos(t) * 64., sin(t * 2.) * 22. + 8.);
  }
  if (u_turn != 0.) { vec2 c = at - i_place.xy; at = i_place.xy + mat2(cos(u_turn), sin(u_turn), -sin(u_turn), cos(u_turn)) * c; }
  p = at;
  vec2 c = (at - u_view.xy) / u_view.zw;
  gl_Position = vec4(c.x, -c.y, 0., 1.);
}`;

export const PICTURE = `
in vec2 uv; in vec2 inside; in vec4 tone; flat in vec4 bounds; flat in float kind; flat in float wait; flat in float more; in vec2 p;
uniform sampler2D u_sheet, u_water; uniform float u_time;
out vec4 color;
vec4 pick(vec2 at) { return texture(u_sheet, clamp(at, bounds.xy, bounds.zw)); }
void main() {
  vec2 size = bounds.zw - bounds.xy;
  if (kind == 1.) {
    vec2 drift = (texture(u_water, p / 150. + vec2(wait, -u_time * .045)).rg - vec2(.25, .6)) * .34;
    float up = 1. - inside.y;
    vec4 t = pick(uv + drift * size * (more > .5 ? .35 + up * .9 : .5));
    vec3 ink = more > 1.5 ? tone.rgb : more > .5 ? vec3(.470, .118, .745) : vec3(.040, .588, .275);
    vec3 lit = t.a > 0. ? t.rgb / t.a : vec3(0.);
    float edge = smoothstep(0., .12, inside.x) * smoothstep(1., .88, inside.x) * smoothstep(0., .1, inside.y) * smoothstep(1., .92, inside.y);
    float a = t.a * .8 * edge * (more > .5 ? .72 + .28 * sin(u_time * .7 + wait * 20.) : .62);
    color = vec4(mix(lit, ink, .75) * a, a) * tone.a; return;
  }
  if (kind == 2.) {
    vec2 drift = (texture(u_water, p / 120. + u_time * vec2(.02, .013)).rg - vec2(.25, .6)) * .10;
    vec4 t = pick(uv + drift * size); vec3 lit = t.a > 0. ? t.rgb / t.a : vec3(0.); float a = t.a * .60;
    color = vec4(mix(lit, vec3(.05, .27, .30), .50) * a, a) * tone.a; return;
  }
  if (kind == 3.) {
    float y = inside.y; vec4 still = pick(uv);
    float run = fract(y * .8 - u_time * .42), other = fract(run + .5), t = abs(run - .5) * 2.;
    vec4 falls = mix(pick(vec2(uv.x, bounds.y + size.y * (.2 + run * .78))), pick(vec2(uv.x, bounds.y + size.y * (.2 + other * .78))), t);
    float streak = texture(u_water, vec2(inside.x * 2.3, y * .55 - u_time * .75)).g; falls.rgb *= .84 + smoothstep(.5, .72, streak) * .5;
    color = mix(still, falls, smoothstep(.13, .22, y)); color.rgb *= mix(1.08, .92, y); color *= tone.a; return;
  }
  vec4 t = pick(uv);
  if (kind == 5.) t *= .85;
  if (kind == 4.) t.a *= smoothstep(1.02, .3, 1. - inside.y);
  color = vec4(t.rgb * tone.rgb, t.a) * tone.a;
}`;

/** Light by level, and dark corners. Multiplied with what is there. With `u_wide` the whole map is in view, and all of it can be seen well. */
export const LIGHT = `
in vec2 p; in vec2 s; out vec4 color;
uniform sampler2D u_water; uniform float u_corner, u_wide;
${BOARD}
void main() {
  float level = clamp(6. - p.y / STEP.y, 0., 6.);
  vec3 day = vec3(1.02, 1.02, .96);
  vec3 l = level < 1. ? mix(day, vec3(.98, 1., .95), level) : level < 3. ? mix(vec3(.98, 1., .95), vec3(.80, .90, .92), (level - 1.) / 2.) : level < 5. ? mix(vec3(.80, .90, .92), vec3(.56, .69, .84), (level - 3.) / 2.) : mix(vec3(.56, .69, .84), vec3(.98, .90, .78), smoothstep(5.35, 5.9, level));
  // Poison keeps its violet in the dark.
  float column = p.x / STEP.x + (texture(u_water, p / 420.).r - .38) * .2;
  l = mix(l, l * vec3(1.16, .95, 1.02), smoothstep(.45, .55, column) * step(level, 5.5) * step(.5, level));
  // Light falls through the leaves in patches.
  l *= .90 + .24 * smoothstep(.30, .62, texture(u_water, p / 420.).r * .6 + texture(u_water, p / 730.).g * .5);
  l = mix(l, max(l, vec3(.88, .93, .92)), u_wide * .8);
  l *= 1. - u_corner * smoothstep(.55, 1.5, length(s * vec2(.92, 1.)));
  color = vec4(l, 1.);
}`;

/** Soft lights on what glows by itself: crystal buds, ferns, thistles. */
export const GLOWS = `
layout(location=0) in vec2 a_at; layout(location=1) in vec4 i_place; layout(location=2) in vec4 i_hue;
uniform vec4 u_view; uniform float u_near; uniform int u_only;
out vec2 at; out vec3 hue;
${BOARD}
void main() { at = a_at * 2. - 1.; vec2 c; hue = i_hue.rgb * i_place.w * (.74 + .26 * sin(i_hue.a * 50.)) * (cellAt(i_place.xy, c) == u_only ? 1. : 1. - u_near); vec2 q = (i_place.xy + at * i_place.z - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.); }`;
export const GLOW = `
in vec2 at; in vec3 hue; out vec4 color;
void main() { float r = dot(at, at); float g = exp(-r * 3.6) * smoothstep(1., .5, r); color = vec4(hue * g, 0.); }`;

/** One light, or a shadow with an edge if u_shape is 1. */
export const SPOT_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_view; uniform vec4 u_place; out vec2 at;
void main() { at = a_at * 2. - 1.; vec2 q = (u_place.xy + at * u_place.zw - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.); }`;
export const SPOT = `
in vec2 at; uniform vec4 u_color; uniform float u_soft, u_shape; out vec4 color;
void main() { float r = length(at); color = u_color * (u_shape < .5 ? exp(-r * r * 4.) * smoothstep(1., .6, r) : smoothstep(1., 1. - u_soft, r)); }`;

/** The friend's picture behind a fight. u_crop is the part of it on the screen: middle and half its size, from 0 to 1. Below the picture it is dark. */
export const ARENA_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_crop; out vec2 uv; out vec2 s;
void main() { s = a_at; uv = u_crop.xy + vec2(a_at.x, -a_at.y) * u_crop.zw; gl_Position = vec4(a_at, 0., 1.); }`;
export const ARENA = `
in vec2 uv; in vec2 s; out vec4 color;
uniform sampler2D u_picture, u_map, u_water; uniform float u_time, u_gloom, u_row, u_whole; uniform vec4 u_dim, u_dim2;
void main() {
  // One map for all three, one above the other.
  vec2 m = texture(u_map, vec2(uv.x, (u_row + clamp(uv.y, .004, .996)) / 3.)).rg;
  // The water shivers, more towards you, and smoke drifts. Everything else stands still.
  vec2 wave = texture(u_water, vec2(uv.x * 2.2, uv.y * 7.) + u_time * vec2(.010, -.035)).rg - vec2(.234, .677);
  vec2 wave2 = texture(u_water, vec2(uv.x * 4.6, uv.y * 15.) - u_time * vec2(.017, .05)).rg - vec2(.234, .677);
  vec2 drift = texture(u_water, uv * vec2(1.5, 1.1) + u_time * vec2(.006, .032)).rg - vec2(.234, .677);
  vec2 there = uv + m.r * (wave * vec2(.013, .008) + wave2 * vec2(.006, .005)) * smoothstep(.42, .82, uv.y) + m.g * drift * vec2(.028, .040);
  vec3 c = texture(u_picture, clamp(there, vec2(.001), vec2(.999))).rgb;
  c += m.r * smoothstep(.03, .11, wave.g + wave2.g * .6) * c * .55;
  // Where the picture ends, on a phone held upright, it goes dark.
  c *= mix(smoothstep(1.005, .93, uv.y), 1., u_whole);
  // Darker behind the two who fight, so that they stand out.
  for (int i = 0; i < 2; i += 1) { vec4 d = i == 0 ? u_dim : u_dim2; vec2 q = (s - d.xy) / d.zw; c *= 1. - .40 * exp(-dot(q, q) * 1.5); }
  c *= 1. - .50 * smoothstep(.55, 1.6, length(s * vec2(.86, 1.)));
  c *= 1. - .86 * u_gloom;
  color = vec4(c, 1.);
}`;

/** One who fights. They stand still. The light comes from u_from, in the picture's own measure. */
export const FIGHTER_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_view, u_place; out vec2 uv;
void main() {
  uv = a_at; vec2 size = u_place.zw; vec2 c = vec2((a_at.x - .5) * size.x, (a_at.y - 1.) * size.y);
  vec2 q = (u_place.xy + c - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.);
}`;
export const FIGHTER = `
in vec2 uv; uniform sampler2D u_sheet; uniform float u_turned, u_shape, u_hit, u_alpha; uniform vec2 u_from; uniform vec3 u_rim, u_tint; out vec4 color;
vec4 pick(vec2 at) { at.x = u_turned > .5 ? 1. - at.x : at.x; return at.x < 0. || at.x > 1. || at.y < 0. || at.y > 1. ? vec4(0.) : texture(u_sheet, at); }
void main() {
  vec4 t = pick(uv); if (t.a < .004) discard;
  float up = 1. - uv.y; vec3 c = t.rgb / t.a;
  float light = dot(c, vec3(.3, .55, .15));
  // Its own colours, in the light of the place: a little darker towards the feet.
  c = mix(vec3(light), c, 1.06); c *= mix(vec3(1.), u_tint, .55); c *= mix(.62, 1.05, smoothstep(-.05, .55, up));
  vec2 step_ = u_from * vec2(1., u_shape);
  float edge = t.a * (1. - pick(uv + step_ * .012).a) * .65 + t.a * (1. - pick(uv + step_ * .030).a) * .35;
  c += u_rim * edge * (.35 + .65 * smoothstep(0., .5, up));
  // Whoever is hurt flashes red.
  c = mix(c, vec3(1., .10, .05) * (.45 + light * 1.1), u_hit);
  float a = t.a * u_alpha;
  color = vec4(c * a, a);
}`;

/**
 * The aura of a second life: red flames that stream up from whoever stands in it, along the outline of their own picture. u_grow is how large it is, and
 * u_much how much of it can be seen, both from 0 to 1. Its box is larger than the picture: FLARE says how much, beside, above and below.
 */
const FLARE = [0.75, 0.62, 0.10];
export const AURA_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_view, u_place; out vec2 uv;
void main() {
  uv = vec2(mix(-${FLARE[0].toFixed(2)}, 1. + ${FLARE[0].toFixed(2)}, a_at.x), mix(-${FLARE[1].toFixed(2)}, 1. + ${FLARE[2].toFixed(2)}, a_at.y));
  vec2 c = vec2((uv.x - .5) * u_place.z, (uv.y - 1.) * u_place.w);
  vec2 q = (u_place.xy + c - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.);
}`;
export const AURA = `
in vec2 uv; uniform sampler2D u_sheet, u_water; uniform float u_time, u_turned, u_shape, u_grow, u_much; out vec4 color;
float body(vec2 at, float blur) {
  at.x = u_turned > .5 ? 1. - at.x : at.x;
  vec2 past = max(abs(at - .5) - .5, 0.);
  return textureLod(u_sheet, clamp(at, vec2(.01), vec2(.99)), blur).a * exp(-dot(past, past) * 260.);
}
void main() {
  vec2 q = vec2(uv.x * u_shape, uv.y);
  // Three layers of noise that stream upward, each quicker than the one before: from them come the tongues.
  float n = smoothstep(.42, .80, texture(u_water, q * vec2(.62, .26) + vec2(0., u_time * .62)).g), n2 = smoothstep(.08, .46, texture(u_water, q * vec2(1.7, .62) + vec2(.37, u_time * 1.25)).r), n3 = smoothstep(.45, .80, texture(u_water, q * vec2(3.4, 1.3) + vec2(.71, u_time * 2.1)).g);
  float lick = (n - .5) * .55 + (n2 - .5) * .38 + (n3 - .5) * .16, reach = .34 + .50 * n + .30 * n2 + .16 * n3;
  float flame = 0.;
  // Look down from here: whatever of the body lies below sends its flame up to this spot, thinner the higher it is.
  for (int i = 0; i < 16; i += 1) {
    float k = float(i) / 15.;
    vec2 at = vec2(.5 + (uv.x - .5) * (1. - .15 * u_grow + k * k * .85) + lick * (.07 + k * .30), uv.y + k * (.18 + .52 * u_grow));
    flame = max(flame, body(at, 3. + k * 1.5) * clamp(1. - k / reach * .92, 0., 1.));
  }
  float halo = body(.5 + (uv - .5) * (1. - .22 * u_grow), 6.);
  float hot = smoothstep(.66, 1.05, flame + (n3 - .5) * .30);
  vec3 c = mix(vec3(.55, .0, .03), vec3(1., .10, .05), smoothstep(.06, .50, flame)); c = mix(c, vec3(1., .42, .22), smoothstep(.42, .80, flame) * .75); c = mix(c, vec3(1., .80, .62), hot * .55);
  float a = clamp(smoothstep(.04, .34, flame) * (.62 + .26 * n3) + halo * .22, 0., 1.) * u_much;
  a *= smoothstep(1.10, 1.0, uv.y) * smoothstep(-.62, -.40, uv.y);
  color = vec4(c * a * 1.05, a * .62);
}`;

/** The pond, from above: his green water, with bubbles that never stop. u_power stirs it, from 0 to 1, and u_burst is how long ago something jumped out of it. */
export const POND = `
in vec2 s; in vec2 p; out vec4 color;
uniform sampler2D u_water; uniform float u_time, u_shape, u_power, u_burst, u_dark, u_fish; uniform vec2 u_middle;
vec2 hash(vec2 g) { return fract(sin(vec2(dot(g, vec2(12.9898, 78.233)), dot(g, vec2(39.346, 11.135)))) * 43758.5453); }
void main() {
  vec2 q = vec2(s.x * u_shape, s.y), from = q - vec2(u_middle.x * u_shape, u_middle.y);
  float far = length(from); vec2 out_ = far > .001 ? from / far : vec2(0.);
  // Rings that run outward, quicker and higher the more it stirs.
  float slope = 0.;
  for (int i = 0; i < 5; i += 1) {
    float t = fract(u_time * (.20 + .16 * u_power) + float(i) * .2), at = (far - t * 1.7) / (.030 + t * .035);
    slope += at * exp(-at * at) * (1. - t) * (1. - t) * (.35 + 1.5 * u_power);
  }
  slope += sin(far * 34. - u_time * 9.) * exp(-far * 2.4) * u_power * u_power * .9;
  if (u_burst > 0.) { float at = (far - u_burst * 1.9) / .09; slope += at * exp(-at * at) * 3.4 * exp(-u_burst * 2.2); }
  // The surface near and far, bent by the rings.
  // Large and smooth, or it would look like grass: his water texture is fine-grained.
  vec2 bent = q * .26 + out_ * slope * .030;
  vec2 wob = (texture(u_water, q * .34 + u_time * vec2(.014, .009), 3.).rg - vec2(.234, .677)) * .34;
  float a = texture(u_water, bent + wob + u_time * vec2(.010, .006), 4.2).g, b = texture(u_water, bent.yx * 1.5 - wob - u_time * vec2(.008, .011) + .4, 4.).g;
  float v = smoothstep(.50, .74, a * .6 + b * .4);
  vec3 c = mix(vec3(.07, .19, .02), vec3(.30, .54, .03), v);
  // Bands of light, as in his picture of the swamp.
  float band = abs(fract((a * 1.4 + b) * 3.2 + u_time * .02) - .5) * 2.;
  c = mix(c, vec3(.66, .86, .10), smoothstep(.62, 1., band) * (.22 + .42 * v));
  // Something dark goes round under it, and comes to the middle.
  float turn = u_time * (1.1 + u_power * 1.6); vec2 way = vec2(cos(turn), sin(turn)); vec2 fish = from - way * mix(.62, .10, u_power) * vec2(1., .7);
  vec2 along = vec2(dot(fish, vec2(-way.y, way.x)), dot(fish, way));
  c *= 1. - (.30 + .30 * u_power) * u_fish * exp(-dot(along * vec2(5., 11.), along * vec2(5., 11.))) * step(u_burst, .001);
  c += vec3(.85, 1., .45) * max(slope, 0.) * .26; c *= 1. - min(.5, max(-slope, 0.) * .32);
  // Bubbles come up, swell, and burst.
  for (int k = 0; k < 2; k += 1) {
    float size = k == 0 ? .34 : .19; vec2 g = floor(q / size); float own = hash(g + float(k) * 17.).x;
    float t = u_time * (.22 + own * .20 + u_power * .22) + own * 9.; vec2 h = hash(g + floor(t) * 3.7 + float(k) * 31.); float life = fract(t);
    if (h.x < (.16 + .16 * step(.8, u_dark)) + u_power * .42) {
      vec2 to = q - (g + .28 + h * .44) * size; float r = size * (.07 + .17 * h.y) * smoothstep(0., .55, life) * (life > .93 ? 1.25 : 1.); float d = length(to) / max(r, .0001);
      float there = life > .93 ? 0. : 1.;
      float rim = smoothstep(.70, .96, d) * smoothstep(1.06, .98, d);
      c = mix(c, c * .72 + vec3(.40, .56, .06), smoothstep(1., .9, d) * .55 * there);
      c += vec3(.86, 1., .50) * rim * (life > .93 ? .5 : .75);
      c += vec3(1.) * there * smoothstep(.30, .12, length(to / max(r, .0001) - vec2(-.38, .40))) * .85;
      c *= 1. - .25 * smoothstep(1.5, 1., d) * smoothstep(.95, 1.02, d) * there;
    }
  }
  // Foam where it broke through.
  if (u_burst > 0.) c = mix(c, vec3(.90, 1., .66), smoothstep(.34, .05, far - u_burst * .5 + (a - .6) * .5) * exp(-u_burst * 4.) * .85);
  c *= 1. - .55 * smoothstep(.75, 1.65, length(s * vec2(.95, 1.)));
  color = vec4(c * u_dark, 1.);
}`;
