/* Hero do Badiga: tinta em movimento (base no hero do Fernando Fernandes) com a fita rubi da logo.
   A tinta atravessa a tela e revela as peças em preto e cinza, uma a uma.
   Passe 1 (baixa resolução): fumaça, deslocamento e fita. Passe 2 (resolução da tela): peça + cor.
   Usado ao vivo no desktop e gravado em MP4 para o celular (tools/grava.py). Ciclo fechado de N*T segundos. */
(function () {
  var N = 6, T = 5.6, TR = 2.1, CICLO = N * T;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var F1 = `precision highp float;
uniform vec2 r;uniform float a;uniform float k;uniform vec2 c;uniform float h;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,b=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=b*n(p);p=R*p*2.03+7.1;b*=.5;}return v;}
void main(){
  vec2 uv=(gl_FragCoord.xy-c)/h;                       /* unidades da peça, centro no palco */
  vec2 o1=vec2(cos(a),sin(a))*k,o2=vec2(sin(a*2.),cos(a*2.))*k*.5;
  vec2 w=uv*1.15+3.;
  vec2 q=vec2(fbm(w+o1),fbm(w+vec2(5.2,1.3)-o2));
  vec2 s=vec2(fbm(w+2.6*q+vec2(1.7,9.2)+o2),fbm(w+2.6*q+vec2(8.3,2.8)-o1));
  float f=fbm(w+3.*s);
  float veia=smoothstep(.05,0.,abs(fbm(uv*2.1+s*2.4)-.5));
  float v=clamp(pow(clamp(f*f*1.55+.16*length(q)-.12,0.,1.),1.15)*.95+veia*.12,0.,1.);
  /* fita de tinta: hélice em volta do eixo, como na logo */
  float fita=0.,br=0.;
  for(int j=0;j<2;j++){
    float g=float(j),fa=a*3.+g*3.1416;
    float y=uv.y+(s.x-.5)*.5;
    float an=y*4.2+fa;
    float R=.66+.14*sin(y*3.+a*2.+g)+(s.y-.5)*.5;
    float x=uv.x-R*cos(an);
    float fr=.5+.5*sin(an);                            /* frente ou fundo da volta */
    float lg=mix(.03,.12,fr)*(.6+.9*q.x);
    float d=abs(x)/lg/(1.+2.2*abs(sin(an))*R);
    float fio=.45+.55*n(vec2(x*46.+s.x*8.,y*2.2+g*9.));
    float fim=smoothstep(.95,.35,abs(uv.y));
    float b=smoothstep(1.,.15,d)*fio*mix(.22,1.,fr)*fim;
    fita=max(fita,b);br=max(br,smoothstep(.4,0.,abs(d-.35))*fio*fr*fim);
  }
  gl_FragColor=vec4(v,s.x,fita,mix(q.y,br,.5));
}`;
  var F2 = `precision highp float;
uniform vec2 r;uniform vec2 c;uniform float h;uniform float m;uniform float luz;uniform float chao;
uniform sampler2D S,A,B;
float art(sampler2D t,vec2 p){vec2 u=p/vec2(1.4,1.)+.5;vec2 b=step(vec2(0.),u)*step(u,vec2(1.));return texture2D(t,vec2(u.x,1.-u.y)).r*b.x*b.y;}
void main(){
  vec4 s=texture2D(S,gl_FragCoord.xy/r);
  vec2 uv=(gl_FragCoord.xy-c)/h;
  float ne=(s.g-.5)*1.5+(s.r-.35)*.5;
  float raio=length(uv*vec2(.8,1.));
  float fr=m*2.3-raio*1.15-.28+ne*.55;                /* frente da tinta, do centro para fora */
  float nova=smoothstep(0.,.34,fr);
  float borda=smoothstep(-.3,.02,fr)*smoothstep(.5,.06,fr)*smoothstep(0.,.05,m)*smoothstep(1.,.8,m);
  vec2 dq=vec2(s.g-.5,s.r-.4);
  float pa=art(A,uv+dq*smoothstep(-.4,.1,fr)*.16*step(.001,m));
  float pb=art(B,uv+dq*(1.-nova)*.3);
  float p=mix(pa*(1.-smoothstep(-.25,.05,fr)*step(.001,m)),pb,nova);
  float el=length(uv*vec2(.80,1.02))+(s.g-.5)*.34;
  float mk=smoothstep(.70,.36,el);                     /* a peça nasce e some na fumaça */
  float viv=.82+.18*luz;
  vec3 fumo=mix(vec3(.020,.020,.024),vec3(.60,.61,.65),pow(clamp(s.r,0.,1.),1.7)*.62)*(1.-.7*mk);
  vec3 foto=vec3(p*1.12)*vec3(1.,.985,.96)*viv;
  vec3 col=fumo+foto*mk;
  /* tinta rubi */
  vec3 rub=mix(vec3(.16,.0,.012),vec3(.86,.05,.085),clamp(s.b*1.25,0.,1.));
  float fi=s.b*(1.-.9*mk);
  col=mix(col,rub,clamp(fi*.95,0.,.95));
  col+=vec3(1.,.42,.34)*pow(max(s.b,0.),5.)*.35*(1.-.9*mk);
  float tb=borda*clamp(pow(s.r,1.2)*1.5+(s.g-.42)*1.1+.08,0.,1.);
  col=mix(col,mix(vec3(.11,0.,.01),vec3(.84,.045,.075),tb*tb*1.15),clamp(borda*1.1,0.,.94)*smoothstep(.0,.35,tb));
  /* chão escuro para o letreiro */
  float yy=gl_FragCoord.y/r.y;
  col*=mix(1.,smoothstep(chao*.25,chao*1.25,yy)*.86+.14,step(.001,chao));
  vec2 e=gl_FragCoord.xy/r-.5;col*=1.-.9*dot(e*vec2(.9,.6),e*vec2(.9,.6));
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  gl_FragColor=vec4(col+(g-.5)*.018,1.);
}`;
  window.TINTA = { N: N, T: T, TR: TR, CICLO: CICLO };
  window.TINTA.criar = function (tela, imgs, op) {
    op = op || {};
    var gl = tela.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.grava });
    if (!gl) return null;
    function pr(fs) {
      var o = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(o, s); });
      gl.bindAttribLocation(o, 0, 'p'); gl.linkProgram(o);
      if (!gl.getProgramParameter(o, gl.LINK_STATUS)) return null;
      o.u = {}; ['r', 'a', 'k', 'c', 'h', 'm', 'luz', 'chao', 'S', 'A', 'B'].forEach(function (n) { o.u[n] = gl.getUniformLocation(o, n); });
      return o;
    }
    var p1 = pr(F1), p2 = pr(F2); if (!p1 || !p2) return null;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    function tx() { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x, gl.CLAMP_TO_EDGE); }); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x, gl.LINEAR); }); return t; }
    var ts = [], preta = tx(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array([0]));
    function poe(i, im) { var t = tx(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im); ts[i] = t; }
    imgs.forEach(function (im, i) { if (im) poe(i, im); });
    var alvo = tx(), fb = gl.createFramebuffer(), w1 = 0, h1 = 0;
    var P = { cx: 0, cy: 0, h: 1, chao: 0, red: 3 };
    function medir() {
      w1 = Math.max(2, Math.round(tela.width / P.red)); h1 = Math.max(2, Math.round(tela.height / P.red));
      gl.bindTexture(gl.TEXTURE_2D, alvo); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w1, h1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, alvo, 0);
    }
    return {
      P: P, poe: poe, medir: medir,
      /* t em segundos. Com `abre`, a primeira peça nasce do escuro. */
      quadro: function (t, abre) {
        var i = Math.floor(t / T), x = t - i * T, A, B, m;
        if (abre && i === 0) { A = preta; B = ts[0]; m = Math.min(1, x / 2.2); }
        else { A = ts[(i + N - 1) % N] || ts[0]; B = ts[i % N] || ts[0]; m = Math.min(1, x / TR); }
        m = m < 1 ? 1 - Math.pow(1 - m, 1.7) : 1;
        var a = t / CICLO * Math.PI * 2;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w1, h1); gl.useProgram(p1);
        gl.uniform2f(p1.u.r, w1, h1); gl.uniform1f(p1.u.a, a); gl.uniform1f(p1.u.k, .55); gl.uniform2f(p1.u.c, P.cx / P.red, P.cy / P.red); gl.uniform1f(p1.u.h, P.h / P.red);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tela.width, tela.height); gl.useProgram(p2);
        gl.uniform2f(p2.u.r, tela.width, tela.height); gl.uniform2f(p2.u.c, P.cx, P.cy); gl.uniform1f(p2.u.h, P.h); gl.uniform1f(p2.u.m, m); gl.uniform1f(p2.u.chao, P.chao);
        gl.uniform1f(p2.u.luz, Math.sin(a * 4));
        [[alvo, 'S'], [A, 'A'], [B, 'B']].forEach(function (y, j) { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, y[0]); gl.uniform1i(p2.u[y[1]], j); });
        gl.activeTexture(gl.TEXTURE0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  };
})();
