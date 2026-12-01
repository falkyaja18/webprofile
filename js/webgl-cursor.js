(() => {
  const canvas = document.createElement('canvas');
  canvas.id = 'webgl-cursor';
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '9999',
  });
  document.body.appendChild(canvas);

  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
  if (!gl) return;

  const vsSource = `
    attribute vec2 a_pos;
    attribute float a_alpha;
    attribute float a_size;
    varying float v_alpha;
    void main() {
      v_alpha = a_alpha;
      gl_Position = vec4(a_pos, 0.0, 1.0);
      gl_PointSize = a_size;
    }
  `;

  const fsSource = `
    precision mediump float;
    varying float v_alpha;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      float soft = smoothstep(0.5, 0.15, d);
      gl_FragColor = vec4(0.82, 0.89, 0.95, v_alpha * soft);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vsSource));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fsSource));
  gl.linkProgram(program);
  gl.useProgram(program);

  const MAX = 45;
  const particles = [];

  const posBuf = gl.createBuffer();
  const alphaBuf = gl.createBuffer();
  const sizeBuf = gl.createBuffer();

  const posLoc = gl.getAttribLocation(program, 'a_pos');
  const alphaLoc = gl.getAttribLocation(program, 'a_alpha');
  const sizeLoc = gl.getAttribLocation(program, 'a_size');

  let dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener('resize', resize);

  let lastX = 0;
  let lastY = 0;
  window.addEventListener('mousemove', (e) => {
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (dx * dx + dy * dy < 16) return;
    lastX = e.clientX;
    lastY = e.clientY;

    particles.push({
      x: (e.clientX / window.innerWidth) * 2 - 1,
      y: 1 - (e.clientY / window.innerHeight) * 2,
      vx: (Math.random() - 0.5) * 0.0012,
      vy: (Math.random() - 0.5) * 0.0012 + 0.0005,
      alpha: 0.75,
      size: (2.5 + Math.random() * 2.5) * dpr,
    });
    if (particles.length > MAX) particles.shift();
  });

  function render() {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha *= 0.92;
      if (p.alpha < 0.02) particles.splice(i, 1);
    }

    if (particles.length > 0) {
      const posArr = new Float32Array(particles.length * 2);
      const alphaArr = new Float32Array(particles.length);
      const sizeArr = new Float32Array(particles.length);

      for (let i = 0; i < particles.length; i++) {
        posArr[i * 2] = particles[i].x;
        posArr[i * 2 + 1] = particles[i].y;
        alphaArr[i] = particles[i].alpha;
        sizeArr[i] = particles[i].size;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, posArr, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, alphaBuf);
      gl.bufferData(gl.ARRAY_BUFFER, alphaArr, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(alphaLoc);
      gl.vertexAttribPointer(alphaLoc, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, sizeArr, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(sizeLoc);
      gl.vertexAttribPointer(sizeLoc, 1, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.POINTS, 0, particles.length);
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
