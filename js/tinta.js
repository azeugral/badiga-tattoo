/* Hero do Badiga: a moldura. Seis tattoos em preto e cinza, uma por vez, com aproximação lenta.
   Na troca, uma tinta preta de borda macia cobre a peça e se abre na próxima, sem cortes.
   Ao vivo no desktop; gravado em MP4 para o celular (tools/grava.py). Ciclo fechado de N*T segundos. */
(function () {
  var N = 6, T = 8.5, TR = 5.4, CICLO = N * T;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = `precision highp float;
uniform vec2 r,giro;uniform float m,za,zb;uniform sampler2D A,B;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float foto(sampler2D t,vec2 u,float z){u=u*z+.5;return texture2D(t,vec2(u.x,1.-u.y)).r;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*r)/max(r.x,r.y);          /* cobre a moldura em qualquer proporção */
  float cor=0.;
  if(m<=0.)cor=foto(A,uv,za);
  else if(m>=1.)cor=foto(B,uv,zb);
  else{
    vec2 f=vec2(n(uv*1.5+4.+giro),n(uv*1.5+9.-giro))-.5;  /* corrente lenta, só para a borda ondular */
    float d=clamp(uv.x*.86-uv.y*.30+.5+f.x*.34,0.,1.);
    float p=m*1.95-d;
    float sai=smoothstep(0.,.62,p);                       /* a tinta chega, de um lado ao outro */
    float vem=smoothstep(.30,.95,p);                      /* e se abre na próxima peça */
    vec2 e=vec2(.035,.012)+f*.03;
    float pa=foto(A,uv-e*sai,za),pb=foto(B,uv+e*(1.-vem),zb);
    cor=mix(pa*(1.-sai),pb,vem)+.03*sai*(1.-vem);
  }
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  cor+=(g-.5)*.012;
  gl_FragColor=vec4(vec3(1.,.985,.965)*cor,1.);
}`;
  window.TINTA = { N: N, T: T, TR: TR, CICLO: CICLO };
  window.TINTA.criar = function (tela, imgs, op) {
    op = op || {};
    var gl = tela.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: !!op.grava });
    if (!gl) return null;
    var o = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(o, s); });
    gl.bindAttribLocation(o, 0, 'p'); gl.linkProgram(o);
    if (!gl.getProgramParameter(o, gl.LINK_STATUS)) return null;
    gl.useProgram(o);
    var u = {}; ['r', 'giro', 'm', 'za', 'zb', 'A', 'B'].forEach(function (k) { u[k] = gl.getUniformLocation(o, k); });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1);
    function tx() { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x, gl.CLAMP_TO_EDGE); }); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x, gl.LINEAR); }); return t; }
    var ts = [], preta = tx(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array([8]));
    function poe(i, im) { gl.activeTexture(gl.TEXTURE0); var t = tx(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im); ts[i] = t; }
    imgs.forEach(function (im, i) { if (im) poe(i, im); });
    function zoom(v) { return .985 - .065 * v / (T + TR); }        /* aproximação contínua, do começo ao fim de cada peça */
    return {
      poe: poe,
      /* t em segundos. Com `abre`, a primeira peça nasce do escuro. */
      quadro: function (t, abre) {
        var i = Math.floor(t / T) % N, x = t - Math.floor(t / T) * T, B = ts[i] || ts[0], A = abre && i === 0 ? preta : ts[(i + N - 1) % N] || ts[0];
        var m = Math.min(1, x / (A === preta ? 3.4 : TR)), a = t / CICLO * Math.PI * 2;
        m = m < 1 ? m * .5 + (.5 - .5 * Math.cos(m * Math.PI)) * .5 : 1;
        gl.viewport(0, 0, tela.width, tela.height);
        gl.uniform2f(u.r, tela.width, tela.height); gl.uniform2f(u.giro, Math.cos(a) * .9, Math.sin(a) * .9);
        gl.uniform1f(u.m, m); gl.uniform1f(u.za, zoom(x + T)); gl.uniform1f(u.zb, zoom(x));
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  };
})();
