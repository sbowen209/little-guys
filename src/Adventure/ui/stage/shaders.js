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
  color = vec4(floor_, 1.);
}`;

/** Copies of a picture. They stand still: only smoke, water and the fish under it move, and slowly. */
export const COPIES = `
layout(location=0) in vec2 a_at;
layout(location=1) in vec4 i_place; layout(location=2) in vec4 i_from; layout(location=3) in vec2 i_move; layout(location=4) in vec4 i_tone; layout(location=5) in float i_more;
uniform vec4 u_view; uniform float u_time, u_turn;
out vec2 uv; out vec2 inside; out vec4 tone; flat out vec4 bounds; flat out float kind; flat out float wait; flat out float more; out vec2 p;
void main() {
  wait = i_move.x; kind = i_move.y; more = i_more; tone = i_tone; inside = a_at;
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
    color = vec4(mix(lit, vec3(.05, .27, .30), .50) * a, a); return;
  }
  if (kind == 3.) {
    float y = inside.y; vec4 still = pick(uv);
    float run = fract(y * .8 - u_time * .42), other = fract(run + .5), t = abs(run - .5) * 2.;
    vec4 falls = mix(pick(vec2(uv.x, bounds.y + size.y * (.2 + run * .78))), pick(vec2(uv.x, bounds.y + size.y * (.2 + other * .78))), t);
    float streak = texture(u_water, vec2(inside.x * 2.3, y * .55 - u_time * .75)).g; falls.rgb *= .84 + smoothstep(.5, .72, streak) * .5;
    color = mix(still, falls, smoothstep(.13, .22, y)); color.rgb *= mix(1.08, .92, y); return;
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
uniform vec4 u_view;
out vec2 at; out vec3 hue;
void main() { at = a_at * 2. - 1.; hue = i_hue.rgb * i_place.w * (.74 + .26 * sin(i_hue.a * 50.)); vec2 q = (i_place.xy + at * i_place.z - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.); }`;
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

/** The friend's cave. u_crop is the part of the painting on the screen: middle and half its size, from 0 to 1. */
export const CAVE_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_crop; out vec2 uv; out vec2 s;
void main() { s = a_at; uv = u_crop.xy + vec2(a_at.x, -a_at.y) * u_crop.zw; gl_Position = vec4(a_at, 0., 1.); }`;
export const CAVE = `
in vec2 uv; in vec2 s; out vec4 color;
uniform sampler2D u_cave, u_map, u_water; uniform float u_time, u_night, u_gloom; uniform vec3 u_tint, u_light; uniform vec4 u_dim, u_dim2;
const vec2 CRYSTAL = vec2(.478, .275);
void main() {
  vec2 at = uv;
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

/** One who fights, or what the water shows of them. They stand still. The light comes from u_from, in the picture's own measure. */
export const FIGHTER_AT = `
layout(location=0) in vec2 a_at; uniform vec4 u_view, u_place; uniform float u_time, u_mirror; out vec2 uv;
void main() {
  uv = a_at; float up = 1. - a_at.y; vec2 size = u_place.zw; vec2 c = vec2((a_at.x - .5) * size.x, -up * size.y);
  if (u_mirror > .5) { c.y = -c.y * .62; c.x += sin(up * 26. + u_time * 1.6) * 1.6 * (.3 + up); }
  vec2 q = (u_place.xy + c - u_view.xy) / u_view.zw; gl_Position = vec4(q.x, -q.y, 0., 1.);
}`;
export const FIGHTER = `
in vec2 uv; uniform sampler2D u_sheet; uniform float u_turned, u_shape, u_mirror, u_hit, u_alpha; uniform vec2 u_from; uniform vec3 u_rim, u_tint; out vec4 color;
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
  c += u_rim * edge * (.35 + .65 * smoothstep(0., .5, up));
  // Whoever is hurt flashes red.
  c = mix(c, vec3(1., .10, .05) * (.45 + light * 1.1), u_hit);
  float a = t.a * u_alpha;
  color = vec4(c * a, a);
}`;
