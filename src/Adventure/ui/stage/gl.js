/** The few things the stage needs from WebGL: programs, pictures and rectangles. */

export function openGL(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.enable(gl.BLEND);
  return gl;
}

const HEAD = '#version 300 es\nprecision highp float;\n';

export function program(gl, vertex, fragment) {
  const made = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, HEAD + source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(made));
  const at = {};
  const count = gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS) ?? 0;
  for (let i = 0; i < count; i += 1) {
    const { name } = gl.getActiveUniform(made, i);
    at[name.replace('[0]', '')] = gl.getUniformLocation(made, name);
  }
  return { made, at };
}

/** A picture that is filled in once it has loaded. Until then it is see-through, and `ready` is false. */
export function texture(gl, source, { repeat = false, mip = true, plain = false } = {}) {
  const made = gl.createTexture();
  const it = { made, ready: false, width: 1, height: 1 };
  gl.bindTexture(gl.TEXTURE_2D, made);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const fill = (picture) => {
    if (gl.isContextLost()) return;
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !plain);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    Object.assign(it, { ready: true, width: picture.naturalWidth || picture.width, height: picture.naturalHeight || picture.height });
  };
  it.fill = fill;
  if (typeof source === 'string') {
    const image = new Image();
    it.loaded = new Promise((done) => {
      image.onload = () => { fill(image); done(it); };
      image.onerror = () => done(it);
    });
    image.src = source;
  } else if (source) { fill(source); it.loaded = Promise.resolve(it); }
  return it;
}

export function bind(gl, unit, it, where) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, it.made ?? it);
  gl.uniform1i(where, unit);
}

/** A buffer of numbers for attributes. `parts` are [place, how many numbers]. `each` is 1 for one set per copy. */
export function buffer(gl, data, parts, { each = 0, usage = gl.STATIC_DRAW } = {}) {
  const made = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, made);
  gl.bufferData(gl.ARRAY_BUFFER, data, usage);
  const stride = parts.reduce((sum, [, n]) => sum + n, 0) * 4;
  const point = (from = 0) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, made);
    let offset = from * stride;
    for (const [place, n] of parts) {
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, n, gl.FLOAT, false, stride, offset);
      gl.vertexAttribDivisor(place, each);
      offset += n * 4;
    }
  };
  return { made, stride, point };
}

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
/** From 0 at `a` to 1 at `b`, gently at both ends. */
export const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const span = (a, b, x) => clamp((x - a) / (b - a));
