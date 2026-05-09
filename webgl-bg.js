/**
 * webgl-bg.js
 * 3D Particle Background using raw WebGL
 * Renders floating glowing particles that react to mouse movement
 */

(function () {
  const canvas = document.getElementById('canvas-bg');
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

  if (!gl) {
    console.warn('WebGL not supported — skipping 3D background.');
    return;
  }

  /* ── Resize canvas to fill viewport ── */
  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  window.addEventListener('resize', resize);
  resize();

  /* ── Vertex Shader ── */
  const vertexShaderSrc = `
    attribute vec3 pos;
    attribute float size;
    attribute float speed;

    uniform float time;
    uniform mat4 proj;
    uniform mat4 view;

    void main() {
      vec3 p = pos;
      p.y = mod(pos.y + time * speed, 4.0) - 2.0;
      gl_Position   = proj * view * vec4(p, 1.0);
      gl_PointSize  = size * (1.0 / (gl_Position.z * 0.5 + 1.0));
    }
  `;

  /* ── Fragment Shader ── */
  const fragmentShaderSrc = `
    precision mediump float;

    uniform vec3  color1;
    uniform vec3  color2;
    uniform float time;

    void main() {
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float t = abs(sin(time * 0.5));
      vec3  c = mix(color1, color2, t);
      gl_FragColor  = vec4(c, 1.0 - d * 2.0) * 0.8;
    }
  `;

  /* ── Compile a shader ── */
  function compileShader(type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  /* ── Link program ── */
  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl.VERTEX_SHADER,   vertexShaderSrc));
  gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fragmentShaderSrc));
  gl.linkProgram(program);
  gl.useProgram(program);

  /* ── Generate particles ── */
  const PARTICLE_COUNT = 800;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const sizes     = new Float32Array(PARTICLE_COUNT);
  const speeds    = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 6;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 4;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    sizes[i]  = Math.random() * 3 + 1;
    speeds[i] = Math.random() * 0.3 + 0.05;
  }

  /* ── Upload buffer helper ── */
  function createBuffer(data, attributeName, componentSize) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, attributeName);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, componentSize, gl.FLOAT, false, 0, 0);
    return buf;
  }

  createBuffer(positions, 'pos',   3);
  createBuffer(sizes,     'size',  1);
  createBuffer(speeds,    'speed', 1);

  /* ── Matrix helpers (no external lib) ── */
  function mat4() { return new Float32Array(16); }

  function perspective(out, fov, aspect, near, far) {
    const f = 1.0 / Math.tan(fov / 2);
    out[0]  = f / aspect;
    out[5]  = f;
    out[10] = (far + near) / (near - far);
    out[11] = -1;
    out[14] = (2 * far * near) / (near - far);
    out[15] = 0;
    return out;
  }

  function lookAt(out, ex, ey, ez) {
    const cx = 0, cy = 0, cz = 0;
    const fx = cx - ex, fy = cy - ey, fz = cz - ez;
    const fl = Math.sqrt(fx * fx + fy * fy + fz * fz);
    const dx = fx / fl, dy = fy / fl, dz = fz / fl;
    const rx = dy * 0 - dz * 1;
    const ry = dz * 0 - dx * 0;
    const rz = dx * 1 - dy * 0;
    const rl = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1;
    const ux = ry * dz - rz * dy;
    const uy = rz * dx - rx * dz;
    const uz = rx * dy - ry * dx;
    out[0]  = rx / rl;
    out[1]  = ux;
    out[2]  = -dx;
    out[3]  = 0;
    out[4]  = ry / rl;
    out[5]  = uy;
    out[6]  = -dy;
    out[7]  = 0;
    out[8]  = rz / rl;
    out[9]  = uz;
    out[10] = -dz;
    out[11] = 0;
    out[12] = -(rx / rl * ex + ry / rl * ey + rz / rl * ez);
    out[13] = -(ux * ex + uy * ey + uz * ez);
    out[14] = dx * ex + dy * ey + dz * ez;
    out[15] = 1;
    return out;
  }

  /* ── Uniform locations ── */
  const uTime  = gl.getUniformLocation(program, 'time');
  const uProj  = gl.getUniformLocation(program, 'proj');
  const uView  = gl.getUniformLocation(program, 'view');
  const uColor1 = gl.getUniformLocation(program, 'color1');
  const uColor2 = gl.getUniformLocation(program, 'color2');

  /* Cyan → Blue color shift */
  gl.uniform3f(uColor1, 0.0, 0.898, 0.831);  /* #00e5d4 */
  gl.uniform3f(uColor2, 0.31, 0.498, 1.0);   /* #4f7fff */

  /* ── Blend mode for glow ── */
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

  /* ── Mouse tracking ── */
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX / window.innerWidth  - 0.5;
    mouseY = e.clientY / window.innerHeight - 0.5;
  });

  /* ── Render loop ── */
  const projMatrix = mat4();
  const viewMatrix = mat4();
  let   elapsed    = 0;

  function render() {
    elapsed += 0.005;

    gl.clear(gl.COLOR_BUFFER_BIT);

    /* Perspective projection */
    perspective(
      projMatrix,
      Math.PI / 4,
      canvas.width / canvas.height,
      0.1,
      100
    );

    /* Camera follows mouse gently */
    lookAt(
      viewMatrix,
      mouseX * 0.5,
      mouseY * -0.3 + 0.1,
      4
    );

    gl.uniformMatrix4fv(uProj, false, projMatrix);
    gl.uniformMatrix4fv(uView, false, viewMatrix);
    gl.uniform1f(uTime, elapsed);

    gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);

    requestAnimationFrame(render);
  }

  render();
})();