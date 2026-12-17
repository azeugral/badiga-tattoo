/* Fundo do hero: a tinta em movimento do hero do Fernando Fernandes, com destaques rubi, lenta e fluida.
   Fica atrás da moldura. Ao vivo no desktop; gravada em MP4 para o celular (tools/grava_fundo.py). Ciclo fechado. */
(function () {
  var CICLO = 60;
  var FS = `precision highp float;
uniform vec2 r;uniform float a;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,b=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=b*n(p);p=R*p*2.02+7.1;b*=.48;}return v;}
void main(){
  float h=mix(r.y*.66,r.x*1.05,step(r.x,r.y));
  vec2 uv=(gl_FragCoord.xy-vec2(.5,.58)*r)/h;
  vec2 o1=vec2(cos(a),sin(a))*.30,o2=vec2(sin(a),cos(a))*.22;
  vec2 w=uv*.95+3.;
  vec2 q=vec2(fbm(w+o1),fbm(w+vec2(5.2,1.3)-o2));
  vec2 s=vec2(fbm(w+2.3*q+vec2(1.7,9.2)+o2),fbm(w+2.3*q+vec2(8.3,2.8)-o1));
  float f=fbm(w+3.*s);
  float v=clamp(pow(clamp(f*f*1.7+.16*length(q)-.10,0.,1.),1.15),0.,1.);
  vec3 col=mix(vec3(.026,.026,.031),vec3(.40,.41,.45),(1.-exp(-1.9*pow(v,1.6)))*.52);
  /* rubi: duas fitas de tinta que giram devagar em volta da moldura e se desfazem na fumaça */
  float R0=clamp(.46*r.x/h,.40,1.02),fita=0.,br=0.;
  for(int j=0;j<2;j++){
    float g=float(j),y=uv.y+(s.x-.5)*1.15;
    float an=y*3.1+a+g*3.1416;
    float R=R0+.13*sin(y*2.6+a+g)+(s.y-.5)*1.1;
    float x=uv.x-R*cos(an);
    float fr=.5+.5*sin(an);                             /* frente ou fundo da volta */
    float lg=mix(.08,.24,fr)*(.6+.9*q.x);
    float d=abs(x)/lg/(1.+2.*abs(sin(an))*R);
    float fio=.80+.20*n(vec2(x*9.+s.x*6.,y*1.6+g*9.));
    float b=smoothstep(1.,0.,d);b*=b*fio*mix(.45,1.,fr)*smoothstep(.28,.58,mix(q.y,s.x,.5)+.06);
    fita=max(fita,b);br=max(br,smoothstep(.5,0.,abs(d-.22))*fio*fr);
  }
  fita=clamp(fita,0.,1.);
  vec3 rub=mix(vec3(.10,.0,.010),vec3(.47,.020,.040),smoothstep(.1,.95,fita*(.7+.6*v)));
  col=mix(col,rub,smoothstep(0.,.75,fita)*.88);
  col+=vec3(.16,.012,.018)*br*fita;
  /* o letreiro e os textos descansam no escuro */
  float y=gl_FragCoord.y/r.y;
  col*=mix(.30,1.,smoothstep(.06,.62,y));
  vec2 e=gl_FragCoord.xy/r-.5;col*=1.-.55*dot(e,e);
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  gl_FragColor=vec4(col+(g-.5)*.012,1.);
}`;
  window.FUMO = { CICLO: CICLO };
  window.FUMO.criar = function (tela, op) {
    var gl = tela.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: !!(op && op.grava) });
    if (!gl) return null;
    var o = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(o, s); });
    gl.bindAttribLocation(o, 0, 'p'); gl.linkProgram(o);
    if (!gl.getProgramParameter(o, gl.LINK_STATUS)) return null;
    gl.useProgram(o);
    var r = gl.getUniformLocation(o, 'r'), a = gl.getUniformLocation(o, 'a');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return function (t) {
      gl.viewport(0, 0, tela.width, tela.height);
      gl.uniform2f(r, tela.width, tela.height); gl.uniform1f(a, t / CICLO * Math.PI * 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  };
})();
