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
uniform float u_time, u_fine; uniform float u_shore[21];
uniform vec4 u_ring;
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
  float deep = smoothstep(-14., 34., out_ + rough * .4);
  vec3 floor_ = grass * mix(vec3(1.), vec3(.30, .34, .40), deep);

  float cellShore = cell < 0 ? -1. : u_shore[cell];
  if (cellShore >= 0.) {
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
      floor_ = mix(floor_, w, smoothstep(-.35, .35, d));
    }
  }
  // Something heavy fell: a ring runs through the grass.
  if (u_ring.w > 0.) { float at = length(p - u_ring.xy); float k = (at - u_ring.z) / 26.; floor_ *= 1. + .55 * u_ring.w * exp(-k * k) - .3 * u_ring.w * exp(-(k + 1.3) * (k + 1.3)); }
  color = vec4(floor_, 1.);
}`;

/** Copies of a picture, each bent by the wind from its foot. */
export const COPIES = `
layout(location=0) in vec2 a_at;
layout(location=1) in vec4 i_place; layout(location=2) in vec4 i_from; layout(location=3) in vec4 i_move; layout(location=4) in vec4 i_tone; layout(location=5) in float i_more;
uniform vec4 u_view; uniform float u_time, u_turn; uniform vec4 u_ring;
out vec2 uv; out vec2 inside; out vec4 tone; flat out vec4 bounds; flat out float kind; flat out float wait; flat out float more; out vec2 p;
void main() {
  kind = i_move.w; wait = i_move.z; more = i_more; tone = i_tone; inside = a_at;
  bounds = vec4(min(i_from.xy, i_from.zw), max(i_from.xy, i_from.zw));
  uv = mix(i_from.xy, i_from.zw, a_at);
  float up = 1. - a_at.y; vec2 size = i_place.zw;
  vec2 at = i_place.xy + (a_at - .5) * size;
  float foot = i_place.y + size.y * (kind == 4. ? .47 : .5);
  if (kind == 4.) at = vec2(i_place.x + (a_at.x - .5) * size.x + up * size.y * .52, foot - size.y * .06 + up * size.y * .26);
  if (kind == 0. || kind == 4.) {
    // The foot of a tree is well above the bottom of its picture.
    float bend = i_move.y > 0. ? smoothstep(.22, 1., up) : up; bend *= bend;
    float t = u_time * (1.05 + .35 * wait) + wait * 44.;
    float gust = .62 + .55 * sin(u_time * .31 + i_place.x * .004 + i_place.y * .002);
    at.x += i_move.x * bend * (sin(t) * gust + .45 * gust);
    if (u_ring.w > 0.) { vec2 away = i_place.xy - u_ring.xy; float far = max(length(away), 1.); float k = (far - u_ring.z) / 44.; at += away / far * bend * u_ring.w * (9. * exp(-k * k) - 5. * exp(-(k + 1.4) * (k + 1.4))) * step(.001, i_move.x); }
  }
  if (kind == 1.) {
    float age = fract(u_time * .055 + wait);
    if (more > .5) { at.y -= up * 5. * sin(u_time * .8 + wait * 9.); at.x += up * up * 7. * sin(u_time * .6 + wait * 20.); }
    else at += vec2(sin(u_time * .13 + wait * 30.), cos(u_time * .11 + wait * 17.)) * 6.;
  }
  if (kind == 2.) {
    float t = u_time * .16; vec2 c = at - i_place.xy; float turn = .10 * sin(t * 1.3) ; c = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * c;
    c.x += sin(u_time * 1.1 + a_at.x * 4.) * 3. * a_at.x; at = i_place.xy + c + vec2(cos(t) * 64., sin(t * 2.) * 22. + 8.);
  }
  if (kind == 5.) at += vec2(sin(u_time * 1.7 + wait * 20.) * 2.4, sin(u_time * 2.6 + wait * 9.) * 1.6);
  if (u_turn != 0.) { vec2 c = at - i_place.xy; at = i_place.xy + mat2(cos(u_turn), sin(u_turn), -sin(u_turn), cos(u_turn)) * c; }
  p = at;
  vec2 c = (at - u_view.xy) / u_view.zw;
  gl_Position = vec4(c.x, -c.y, 0., 1.);
}`;

export const PICTURE = `
in vec2 uv; in vec2 inside; in vec4 tone; flat in vec4 bounds; flat in float kind; flat in float wait; flat in float more; in vec2 p;
uniform sampler2D u_sheet, u_water; uniform float u_time, u_reveal;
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
    color = vec4(mix(lit, vec3(.05, .27, .30), .50) * a, a); return;
  }
  if (kind == 3.) {
    float y = inside.y; vec4 still = pick(uv);
    float run = fract(y * .8 - u_time * .42), other = fract(run + .5), t = abs(run - .5) * 2.;
    vec4 falls = mix(pick(vec2(uv.x, bounds.y + size.y * (.2 + run * .78))), pick(vec2(uv.x, bounds.y + size.y * (.2 + other * .78))), t);
    float streak = texture(u_water, vec2(inside.x * 2.3, y * .55 - u_time * .75)).g; falls.rgb *= .84 + smoothstep(.5, .72, streak) * .5;
    color = mix(still, falls, smoothstep(.13, .22, y)); color.rgb *= mix(1.08, .92, y); return;
  }
  vec2 at = uv;
  if (kind == 0. && tone.a > .99) {
    float leaf = smoothstep(.26, .4, 1. - inside.y);
    // Leaves tremble. How much is in the sway of the piece, handed over with its foot.
    at += size * leaf * more * .0038 * vec2(sin(inside.y * 46. + u_time * 2.1 + wait * 40.), sin(inside.x * 52. + u_time * 1.8 + wait * 60.));
  }
  vec4 t = pick(at);
  if (kind == 5.) t *= .85;
  if (kind == 4.) t.a *= smoothstep(1.02, .3, 1. - inside.y);
  if (u_reveal < 1.) t *= smoothstep(u_reveal, u_reveal - .04, inside.x + (inside.y - .5) * .05);
  color = vec4(t.rgb * tone.rgb, t.a) * tone.a;
}`;

/** Light by level, dark over what you have not seen, and dark corners. Multiplied with what is there. */
export const LIGHT = `
in vec2 p; in vec2 s; out vec4 color;
uniform sampler2D u_water; uniform float u_time, u_corner, u_dawn; uniform float u_known[21]; uniform vec4 u_tear; uniform vec4 u_glow; uniform vec3 u_glowColor;
${BOARD}
float knownAt(vec2 c) { if (abs(c.x) > 1. || c.y < 0. || c.y > 6.) return -1.; return u_known[int(c.y) * 3 + int(c.x) + 1]; }
void main() {
  float n1 = texture(u_water, p / 420. + u_time * .0035).r, n2 = texture(u_water, p / 150. - u_time * .006).r;
  float n = (n1 * .7 + n2 * .3 - .30) * 2.2;
  vec2 g = p / STEP + (vec2(n1, n2) - .38) * .26; vec2 c = floor(g + .5), f = g - c; vec2 k = sign(f); vec2 t = smoothstep(.38, .62, abs(f));
  // Beyond the zones the forest is as dark as the zone it lies next to.
  vec2 near = vec2(clamp(c.x, -1., 1.), clamp(c.y, 0., 6.)); vec2 nx = vec2(clamp(c.x + k.x, -1., 1.), near.y), ny = vec2(near.x, clamp(c.y + k.y, 0., 6.)), nn = vec2(nx.x, ny.y);
  float known = mix(mix(knownAt(near), knownAt(nx), t.x), mix(knownAt(ny), knownAt(nn), t.x), t.y);
  // What you know reaches a little into what you do not, and fades out without a line.
  known = smoothstep(0., .62, known);
  if (u_tear.z > 0.) { float far = length((p - u_tear.xy) * vec2(.8, 1.)) / 460.; known = max(known, smoothstep(0., .22, u_tear.z * 1.5 - far - n * .22)); }
  float level = clamp(6. - p.y / STEP.y, 0., 6.);
  vec3 day = vec3(1.02, 1.02, .96);
  vec3 l = level < 1. ? mix(day, vec3(.98, 1., .95), level) : level < 3. ? mix(vec3(.98, 1., .95), vec3(.80, .90, .92), (level - 1.) / 2.) : level < 5. ? mix(vec3(.80, .90, .92), vec3(.56, .69, .84), (level - 3.) / 2.) : mix(vec3(.56, .69, .84), vec3(.98, .90, .78), smoothstep(5.35, 5.9, level));
  // Poison keeps its violet in the dark.
  l = mix(l, l * vec3(1.16, .95, 1.02), smoothstep(.45, .55, g.x) * step(level, 5.5) * step(.5, level));
  // Light falls through the leaves in patches.
  l *= .90 + .24 * smoothstep(.30, .62, n1 * .6 + texture(u_water, p / 730. - u_time * .0016).g * .5);
  vec3 dark = vec3(.120, .170, .195) * (1. + u_dawn * 1.15) + .06 * n;
  l = mix(dark, l, clamp(known, 0., 1.));
  if (u_glow.w > 0.) { float at = length(p - u_glow.xy) / u_glow.z; l += u_glowColor * u_glow.w * exp(-at * at * 2.2); }
  l *= 1. - u_corner * smoothstep(.55, 1.5, length(s * vec2(.92, 1.)));
  color = vec4(l, 1.);
}`;

/** Mist: thin on level 1, thicker as you climb, and deep over what you have not seen. */
export const MIST = `
in vec2 p; in vec2 s; out vec4 color;
uniform sampler2D u_water; uniform float u_time, u_much; uniform float u_known[21]; uniform vec4 u_tear;
${BOARD}
float knownAt(vec2 c) { return u_known[int(clamp(c.y, 0., 6.)) * 3 + int(clamp(c.x, -1., 1.)) + 1]; }
void main() {
  float a = texture(u_water, p / 760. + u_time * vec2(.0062, .0015)).r, b = texture(u_water, p / 390. + vec2(-u_time * .0081, .3)).r, c_ = texture(u_water, p / 1500. - u_time * .0021).r;
  float n = a * .5 + b * .3 + c_ * .4;
  vec2 g = p / STEP + (vec2(b, a) - .38) * .30; vec2 c = floor(g + .5), f = g - c; vec2 k = sign(f), t = smoothstep(.36, .66, abs(f));
  float known = mix(mix(knownAt(c), knownAt(c + vec2(k.x, 0.)), t.x), mix(knownAt(c + vec2(0., k.y)), knownAt(c + k), t.x), t.y);
  known = smoothstep(0., .55, known);
  float edge = 0.;
  if (u_tear.z > 0.) { float far = length((p - u_tear.xy) * vec2(.8, 1.)) / 460.; float open = u_tear.z * 1.5 - far - (n - .4) * .9; known = max(known, smoothstep(0., .3, open)); edge = smoothstep(.3, 0., abs(open - .05)) * (1. - u_tear.z); }
  known = clamp(known, 0., 1.);
  float level = clamp(6. - p.y / STEP.y, 0., 6.); if (level > 5.4) level = mix(level, 1.5, smoothstep(5.4, 5.8, level));
  float thin = smoothstep(.36, .70, n) * (.05 + level * .062);
  float thick = .34 + .46 * smoothstep(.22, .55, n);
  float much = mix(thick, thin, known) + edge * .2;
  bool poison = g.x > .5 && level > .5 && level < 5.5;
  vec3 pale = mix(vec3(.60, .80, .72), vec3(.42, .60, .74), level / 5.); if (poison) pale = mix(pale, vec3(.62, .50, .86), .6);
  vec3 deep = mix(vec3(.055, .105, .110), vec3(.075, .065, .125), poison ? 1. : 0.) * (1. + n * 1.6);
  vec3 ink = mix(deep, pale, max(known, edge));
  much *= u_much;
  color = vec4(ink * much, much);
}`;

/** Small lights that drift. Each finds its own way from its number, so nothing has to be kept. */
export const MOTES = `
layout(location=0) in vec2 a_at;
uniform vec4 u_view; uniform float u_time, u_level;
out vec2 at; flat out float bright; flat out float hue;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
void main() {
  float i = float(gl_InstanceID); vec2 room = u_view.zw * 2.3; vec2 home = vec2(hash(i), hash(i + 51.)) * room;
  vec2 drift = vec2(sin(u_time * (.12 + hash(i + 3.) * .2) + i) * 26. + u_time * 4., -u_time * (3. + hash(i + 9.) * 7.) + cos(u_time * .3 + i * 2.) * 12.);
  vec2 c = mod(home + drift - u_view.xy, room) - room * .5;
  float size = (hash(i + 77.) * 1.4 + .8) * (1. + .5 * u_level / 5.);
  bright = pow(max(0., sin(u_time * (.5 + hash(i + 5.)) + i * 3.)), 2.) * (.4 + .6 * hash(i + 8.)); hue = hash(i + 21.); at = a_at * 2. - 1.;
  vec2 q = (c + at * size * 4.) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.);
}`;
export const MOTE = `
in vec2 at; flat in float bright; flat in float hue; uniform float u_strong; uniform vec3 u_hue; out vec4 color;
void main() { float r = dot(at, at); float g = exp(-r * 5.) * .55 + exp(-r * 60.) * 1.2; g *= smoothstep(1., .6, r); vec3 c = mix(u_hue, vec3(1., .92, .62), hue * .6); color = vec4(c * g * bright * u_strong, 0.); }`;

/** Soft lights on what glows by itself: crystal buds, ferns, thistles. Each breathes. */
export const GLOWS = `
layout(location=0) in vec2 a_at; layout(location=1) in vec4 i_place; layout(location=2) in vec4 i_hue;
uniform vec4 u_view; uniform float u_time; uniform float u_known[21];
out vec2 at; out vec3 hue;
void main() { at = a_at * 2. - 1.; vec2 c = floor(i_place.xy / vec2(770., 560.) + .5); hue = mix(.22, 1., u_known[int(c.y) * 3 + int(c.x) + 1]) * i_hue.rgb * i_place.w * (.74 + .26 * sin(u_time * (.7 + i_hue.a) + i_hue.a * 50.)); vec2 q = (i_place.xy + at * i_place.z - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.); }`;
export const GLOW = `
in vec2 at; in vec3 hue; out vec4 color;
void main() { float r = dot(at, at); float g = exp(-r * 3.6) * smoothstep(1., .5, r); color = vec4(hue * g, 0.); }`;

/**
 * One light or shadow. u_shape: 0 a soft light, 1 a shadow with an edge, 2 a ring, 3 a streak along x, 4 a bolt along x,
 * 5 a column that rises from below, 6 a crescent, as a blade leaves behind
 */
export const SPOT_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_view; uniform vec4 u_place; uniform float u_turn; out vec2 at;
void main() { at = a_at * 2. - 1.; vec2 c = at * u_place.zw; c = mat2(cos(u_turn), sin(u_turn), -sin(u_turn), cos(u_turn)) * c; vec2 q = (u_place.xy + c - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.); }`;
export const SPOT = `
in vec2 at; uniform vec4 u_color; uniform float u_soft, u_shape, u_seed; out vec4 color;
float hash(float n) { return fract(sin(n * 91.3 + u_seed * 7.7) * 43758.5); }
float jag(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.), f) - .5; }
/** Sludge that hits and runs down: drops that melt into each other, each with a run of its own. u_soft is how far it is. */
vec4 sludge() {
  float grow = min(1., u_soft * 5.), run = smoothstep(.12, 1., u_soft); float d = 1e3;
  for (int i = 0; i < 9; i++) {
    float k = float(i); vec2 c = vec2(hash(k + .3) - .5, hash(k + 9.1) - .72) * vec2(1.3, 1.15) * mix(.7, 1., grow);
    float r = (.11 + .15 * hash(k + 4.7)) * grow, far = run * (.12 + .85 * hash(k + 6.2) * hash(k + 2.6));
    float t = clamp((at.y - c.y) / max(far, .001), 0., 1.);
    float one = length(vec2(at.x - c.x + .012 * sin(at.y * 21. + k), at.y - c.y - t * far)) - (mix(r, r * .30, sqrt(t) * smoothstep(.02, .30, far)) + r * .16 * smoothstep(.75, 1., t) * smoothstep(.1, .3, far));
    float h = clamp(.5 + .5 * (d - one) / .10, 0., 1.); d = mix(d, one, h) - .10 * h * (1. - h);
  }
  float g = smoothstep(.012, -.012, d), high = clamp(-d / .11, 0., 1.);
  vec2 slope = vec2(dFdx(d), dFdy(d)) / max(fwidth(at.x), .0001); vec3 n = normalize(vec3(slope * (1. - high) * 1.5, .55));
  float lit_ = max(dot(n, normalize(vec3(-.45, .62, .62))), 0.), wet = pow(max(dot(n, normalize(vec3(-.30, .52, 1.))), 0.), 34.);
  vec3 c = u_color.rgb * (.26 + .95 * lit_) * mix(.55, 1., smoothstep(0., .35, high)) + vec3(.95, 1., .75) * wet * .75;
  return vec4(c, 1.) * g * u_color.a;
}
void main() {
  if (u_shape > 6.5) { color = sludge(); return; }
  float r = length(at); float g = 0.; vec3 hot = vec3(0.);
  if (u_shape < .5) g = exp(-r * r * 4.) * smoothstep(1., .6, r);
  else if (u_shape < 1.5) g = smoothstep(1., 1. - u_soft, r);
  else if (u_shape < 2.5) { g = smoothstep(u_soft, 0., abs(r - (1. - u_soft))); g *= g; }
  else if (u_shape < 3.5) { float along = smoothstep(-1., .7, at.x) * smoothstep(1., .82, at.x); float thin = abs(at.y) / max(.05, along); g = exp(-thin * thin * 9.) * along; hot = vec3(exp(-thin * thin * 60.) * along); }
  else if (u_shape < 4.5) { float x = at.x * 6. + 6.; float ends = smoothstep(1., .85, abs(at.x)); float y = (jag(x) * .8 + jag(x * 3.1 + 4.) * .34) * ends; float d = abs(at.y - y); g = exp(-d * 13.) * .8 * smoothstep(1., .96, abs(at.x)); hot = vec3(exp(-d * 70.)); }
  else if (u_shape < 5.5) { float up = (at.y + 1.) * .5; float side = exp(-at.x * at.x * 4.) * smoothstep(1., .7, abs(at.x)); g = side * up * up * smoothstep(1., .84, at.y) * (.72 + .28 * jag(at.x * 9. + u_seed * 3.) * 2.); }
  else { float d = length(at - vec2(-.30, 0.)); float o = length(at) ; g = smoothstep(1., .93, o) * smoothstep(.98, 1.10, d + .10 * at.x) * smoothstep(1., .35, abs(at.y)); hot = vec3(smoothstep(.90, .985, o) * g); }
  color = vec4(u_color.rgb * g + hot * max(max(u_color.r, u_color.g), u_color.b) * .62, u_color.a * g);
}`;

/** Earth, dust and torn grass, thrown up where something heavy lands. */
export const DEBRIS_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_view; uniform vec4 u_from; uniform float u_age, u_kind; out vec2 at; flat out float n; flat out float life;
float hash(float x) { return fract(sin(x * 91.7 + u_kind * 13.) * 47453.5453); }
void main() {
  float i = float(gl_InstanceID); n = hash(i + .5); at = a_at * 2. - 1.;
  float angle = hash(i + 7.) * 6.2832, speed = .35 + .65 * hash(i + 3.); vec2 way = vec2(cos(angle), sin(angle) * .8);
  float a = u_age; float slow = 1. - exp(-a * 3.4); vec2 c; vec2 size; float turn = 0.;
  if (u_kind < .5) { // grass and clods
    float up = (110. + 190. * hash(i + 11.)) * u_from.w; float t = min(a, 2. * up / 620.); float high = up * t - 310. * t * t;
    c = u_from.xy + way * (u_from.z * .9 + 120. * speed * slow * u_from.w); c.y -= high;
    size = n > .72 ? vec2(1.2 + 2.4 * hash(i + 2.), 1.2 + 1.8 * hash(i + 4.)) : vec2(1.2, 6. + 8. * hash(i + 5.)); turn = angle + a * (6. + 9. * n) * (n > .5 ? 1. : -1.);
    if (a > 2. * up / 620.) turn = angle + (2. * up / 620.) * (6. + 9. * n) * (n > .5 ? 1. : -1.);
    life = smoothstep(1.5, 1.05, a);
  } else { c = u_from.xy + way * (u_from.z * .95 + 74. * speed * slow * u_from.w); c.y -= 12. * a; size = vec2(16. + 46. * slow * speed) * u_from.w; turn = angle; life = smoothstep(1., .1, a) * .42; }
  c += mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * (at * size);
  vec2 q = (c - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.);
}`;
export const DEBRIS = `
in vec2 at; flat in float n; flat in float life; uniform float u_kind; uniform vec3 u_ink; out vec4 color;
void main() {
  if (u_kind < .5) { float a; vec3 c; if (n > .72) { a = smoothstep(1., .7, length(at)); c = mix(vec3(.10, .06, .03), vec3(.24, .15, .07), n * 3. - 2.2); } else { a = smoothstep(1. - at.y * at.y, .4 - at.y * at.y, abs(at.x)); c = mix(vec3(.10, .32, .01), vec3(.34, .62, .10), n * 1.3) * u_ink; } a *= life; color = vec4(c * a, a); }
  else { float r = length(at); float a = smoothstep(1., 0., r) * life; vec3 c = vec3(.47, .44, .33) * u_ink; color = vec4(c * a, a); }
}`;

/** The friend's cave. u_crop is the part of the painting on the screen: middle and half its size, from 0 to 1. */
export const CAVE_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_crop; out vec2 uv; out vec2 s;
void main() { s = a_at; uv = u_crop.xy + vec2(a_at.x, -a_at.y) * u_crop.zw; gl_Position = vec4(a_at, 0., 1.); }`;
export const CAVE = `
in vec2 uv; in vec2 s; out vec4 color;
uniform sampler2D u_cave, u_map, u_water; uniform float u_time, u_night, u_gloom; uniform vec2 u_shift; uniform vec3 u_tint, u_light; uniform vec4 u_dim, u_dim2;
const vec2 CRYSTAL = vec2(.478, .275);
void main() {
  vec2 at = uv;
  for (int i = 0; i < 3; i += 1) at = uv + u_shift * (texture(u_map, at).r - .42);
  vec3 m = texture(u_map, at).rgb;
  // The water shivers, more towards you.
  vec2 wave = texture(u_water, vec2(at.x * 2.6, at.y * 9.) + u_time * vec2(.012, -.05)).rg - vec2(.234, .677);
  vec2 wave2 = texture(u_water, vec2(at.x * 5., at.y * 17.) - u_time * vec2(.02, .07)).rg - vec2(.234, .677);
  vec2 there = at + m.g * (wave * vec2(.030, .016) + wave2 * vec2(.012, .010)) * smoothstep(.66, 1., at.y + .1);
  vec3 c = texture(u_cave, there, .55).rgb;
  float grey = dot(c, vec3(.3, .5, .2));
  // What glows breathes: the crystals slowly and together, every lamp at its own time.
  float isTree = smoothstep(.20, .10, length((at - CRYSTAL) * vec2(1.4, 1.)));
  float lamp = .5 + .5 * sin(u_time * (.9 + fract(at.x * 7.) * .9) + at.x * 60. + at.y * 40.);
  float breath = .5 + .5 * sin(u_time * .55);
  float glow = m.b * mix(.12 + lamp * .5, .10 + breath * .30, isTree);
  c *= mix(vec3(1.), u_tint, .85);
  float dark = mix(1., u_night, 1. - m.b * .92);
  c = c * dark + c * glow * mix(vec3(1.), u_light, .4);
  c += m.g * smoothstep(.02, .10, wave.g + wave2.g * .6) * u_light * .16 * (.4 + dark);
  // Beams fall from the crystal through the dust.
  vec2 away = (at - CRYSTAL) * vec2(1.78, 1.); float far = length(away), angle = atan(away.x, away.y);
  float ray = texture(u_water, vec2(angle * .34 + u_time * .004, .2 + u_time * .006)).g * texture(u_water, vec2(angle * .8 - u_time * .007, .7)).g;
  ray = smoothstep(.40, .62, ray) * smoothstep(.95, .1, far) * smoothstep(.02, .16, far) * smoothstep(2.4, 1.2, abs(angle));
  c += u_light * ray * (.15 + .07 * breath) * (.45 + .55 * dark);
  c += u_light * exp(-far * far * 16.) * (.10 + .06 * breath);
  // Mist hangs over the water at the back.
  float mist = texture(u_water, at * vec2(1.1, 2.2) + u_time * vec2(.006, .001)).r * .6 + texture(u_water, at * vec2(2.3, 3.7) - u_time * vec2(.008, 0.)).r * .4;
  c = mix(c, u_light * .26 + grey * .3, smoothstep(.30, .62, mist) * .30 * smoothstep(.2, .5, at.y) * (1. - m.r * .8));
  // Darker behind the two who fight, so that they stand out.
  for (int i = 0; i < 2; i += 1) { vec4 d = i == 0 ? u_dim : u_dim2; vec2 q = (s - d.xy) / d.zw; c *= 1. - .46 * exp(-dot(q, q) * 1.5); }
  c *= 1. - .62 * smoothstep(.5, 1.55, length(s * vec2(.86, 1.)));
  c *= 1. - .86 * u_gloom;
  color = vec4(c, 1.);
}`;

/** One who fights, bent and lit. The light comes from u_from, in the picture's own measure. */
export const FIGHTER_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_view, u_place; uniform float u_time, u_lean, u_sway, u_wait, u_roll, u_mirror, u_breath; out vec2 uv;
void main() {
  uv = a_at; float up = 1. - a_at.y; vec2 size = u_place.zw; float bend = pow(up, 1.6);
  vec2 c = vec2((a_at.x - .5) * abs(size.x), -up * size.y);
  c.y *= 1. + u_breath * .010 * sin(u_time * 1.5 + u_wait) * smoothstep(.2, .9, up);
  c.x += (u_lean * bend + u_sway * up * up * (.018 * sin(u_time * .8 + u_wait) + .007 * sin(u_time * 1.9 + u_wait * 2.))) * size.y;
  c = mat2(cos(u_roll), sin(u_roll), -sin(u_roll), cos(u_roll)) * c;
  if (u_mirror > .5) { c.y = -c.y * .62; c.x += sin(up * 26. + u_time * 2.6) * 2.4 * (.3 + up); }
  vec2 q = (u_place.xy + c - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.);
}`;
export const FIGHTER = `
in vec2 uv; uniform sampler2D u_sheet, u_water; uniform float u_time, u_turned, u_shape, u_mirror, u_hit, u_gone, u_alpha, u_under, u_dark; uniform vec2 u_from; uniform vec3 u_rim, u_tint, u_edge; uniform vec4 u_stain; out vec4 color;
vec4 pick(vec2 at) { at.x = u_turned > .5 ? 1. - at.x : at.x; return at.x < 0. || at.x > 1. || at.y < 0. || at.y > 1. ? vec4(0.) : texture(u_sheet, at); }
void main() {
  vec4 t = pick(uv); if (t.a < .004) discard;
  float up = 1. - uv.y; vec3 c = t.rgb / t.a;
  if (u_mirror > .5) { float a = t.a * u_alpha * smoothstep(.75, 0., up) * .34; color = vec4(c * u_tint * .55 * a, a); return; }
  float light = dot(c, vec3(.3, .55, .15));
  // Its own colours, in the light of the cave: cooler and darker towards the feet.
  c = mix(vec3(light), c, 1.06); c *= mix(vec3(1.), u_tint, .55); c *= mix(.46, 1.05, smoothstep(-.05, .62, up));
  vec2 step_ = u_from * vec2(1., u_shape);
  float edge = t.a * (1. - pick(uv + step_ * .012).a) * .65 + t.a * (1. - pick(uv + step_ * .030).a) * .35;
  c += u_rim * edge * (1. - u_under) * (.35 + .65 * smoothstep(0., .5, up));
  // Lit from below, for the great moments.
  float low = t.a * (1. - pick(uv + vec2(0., .016) ).a) * .8 + smoothstep(.95, 0., up) * .55 * light;
  c = mix(c, c * .22 + u_edge * low * 1.5 + u_edge * smoothstep(.35, .8, light) * .35, u_under);
  c = mix(c, u_stain.rgb * (.35 + light * 1.1), u_stain.a);
  c += vec3(1., .93, .80) * u_hit * (.35 + light);
  // Out of the dark: first the outline and what shines in it, then all of it.
  float shine = smoothstep(.62, .92, max(c.r, max(c.g, c.b))) * smoothstep(.12, .5, max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)));
  c = mix(c, vec3(.008, .014, .016) + c * shine * 1.25 + u_rim * edge * .28, u_dark);
  float a = t.a * u_alpha;
  if (u_gone > 0.) {
    float n = .5 + (texture(u_water, uv * vec2(1.3, 1.3 / u_shape) + .13).r * .6 + texture(u_water, uv * 4.7).r * .4 - .234) * 1.9 + (up - .5) * .34; float line = u_gone * 1.30 - .15;
    a *= smoothstep(line - .015, line + .015, n + .02); c += u_edge * 2.2 * smoothstep(.075, 0., n - line) * step(line - .02, n);
    c *= mix(1., .5, u_gone);
  }
  color = vec4(c * a, a);
}`;

/** Spores that rise in the cave, and embers. In pixels of the screen. */
export const SPORES = `
layout(location=0) in vec2 a_at; uniform vec4 u_view; uniform float u_time, u_size; out vec2 at; flat out float bright; flat out float hue;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
void main() {
  float i = float(gl_InstanceID); vec2 room = u_view.zw * 2.2; float near = hash(i + 4.);
  vec2 c = vec2(hash(i) * room.x + sin(u_time * (.2 + near * .3) + i) * 26. + u_time * 5., hash(i + 51.) * room.y - u_time * (9. + near * 26.));
  c = mod(c, room) - room * .5; float size = (1.2 + near * near * 5.) * u_size;
  bright = pow(max(0., sin(u_time * (.5 + hash(i + 5.)) + i * 3.)), 1.5) * mix(.9, .28, near); hue = hash(i + 21.); at = a_at * 2. - 1.;
  vec2 q = (c + at * size * 3.4) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.);
}`;
/** Thin mist that passes in front. */
export const VEIL = `
in vec2 uv; in vec2 s; out vec4 color; uniform sampler2D u_water; uniform float u_time, u_much; uniform vec3 u_ink;
void main() { float n = texture(u_water, uv * vec2(1.1, .8) + u_time * vec2(.017, .002)).r * .6 + texture(u_water, uv * vec2(2.1, 1.4) - u_time * vec2(.012, .001)).r * .5; float a = smoothstep(.34, .75, n) * smoothstep(-.1, -1., s.y) * u_much; color = vec4(u_ink * a, a); }`;
