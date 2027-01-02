// The stage: a small WebGL2 renderer for a world of pixel art standing in real light. Sun with shadows, lamps, water, then a lens:
// things near and far fall out of focus, bright things glow. Knows nothing about the game.
import { hex } from './px.js';
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 uv; layout(location=2) in vec3 n; layout(location=3) in vec2 k;
uniform mat4 vp; uniform mat4 lvp; uniform float time; uniform float wind; uniform highp float flip; uniform vec3 off; out vec3 wpi; out vec2 tc; out vec3 nn; flat out float layer; flat out float kind; out vec4 sp; out float vd;
void main(){ vec3 q=p+off; float s=max(0.,k.y); if(k.y>0.) { q.x+=sin(time*1.7+q.x*.9+q.z*.7)*s*wind; q.y+=sin(time*2.3+q.x)*s*wind*.2; } wpi=q; tc=uv; nn=n; layer=k.x; kind=k.y; vec3 o=q+(k.y<-.5||k.y>0.?vec3(-.1,.12,.34):n*.07); sp=lvp*vec4(o,1.); if(flip>.5) q.y=kind<-1.&&kind>-1.5?-q.y:-.68-q.y; gl_Position=vp*vec4(q,1.); vd=gl_Position.w; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
in vec3 wpi; in vec2 tc; in vec3 nn; flat in float layer; flat in float kind; in vec4 sp; in float vd;
uniform sampler2D atlas; uniform sampler2DArray land; uniform sampler2DShadow shade; uniform float time; uniform vec3 sunD,sunC,ambS,ambG,fogC; uniform vec4 fog; uniform vec4 lp[14]; uniform vec3 lc[14]; uniform int nl; uniform vec3 hero; uniform vec2 heroR; uniform float shOn; uniform float night; uniform vec3 eye; uniform float lava; uniform float flip; uniform sampler2D mir; uniform vec3 mirS; uniform float cloud;
out vec4 o; vec3 wp;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
vec2 fat(vec2 u,vec2 sz){ vec2 p=u*sz, w=max(fwidth(p),.0001), f=floor(p+.5); return (f+clamp((p-f)/w,-.5,.5))/sz; }
float sun(){ if(shOn<.5) return 1.; vec3 c=sp.xyz*.5+.5; if(c.x<.01||c.y<.01||c.x>.99||c.y>.99) return 1.; float b=.0016, e=1.1/1536., s=0.; s+=texture(shade,vec3(c.xy+vec2(-e,-e),c.z-b)); s+=texture(shade,vec3(c.xy+vec2(e,-e),c.z-b)); s+=texture(shade,vec3(c.xy+vec2(-e,e),c.z-b)); s+=texture(shade,vec3(c.xy+vec2(e,e),c.z-b)); return s*.25; }
void main(){
  wp=wpi; if(flip>.5&&(wp.y<-.34||layer<0.&&kind<-1.5&&wp.y<.05)) discard;
  vec4 t; bool wet=false; vec3 wat=vec3(0.), nn2=vec3(0.); if(layer>=0.){ t=texture(land,vec3(fat(tc,vec2(176.)),layer)); wet=texelFetch(land,ivec3(ivec2(tc*176.),int(layer)),0).a<.7; } else { float al=texelFetch(atlas,ivec2(tc*2048.),0).a; if(al<.42) discard; t=texture(atlas,fat(tc,vec2(2048.))); t.rgb=min(vec3(1.),t.rgb*al/max(t.a,.3)); t.a=al; }
  if(kind>0.||kind<-.5&&kind>-.75||kind==0.&&(layer<0.||wp.y>.3)){ float d=length((gl_FragCoord.xy-hero.xy)/heroR); if(vd<hero.z-1.15&&d<1.){ vec2 q=mod(floor(gl_FragCoord.xy/2.),4.); float b=mod(q.x*2.+q.y*3.+floor(q.x/2.)*5.,8.)/8.; if(b>smoothstep(.45,1.,d)*1.1-.04) discard; } }
  if(flip>.5&&layer>=0.&&wp.y<.05){ if(wet) discard; t.rgb*=.42; } // from under the water, the land is only its bank
  vec3 c=pow(t.rgb,vec3(2.2)); vec3 N=normalize(nn); float glow=(layer<0.&&t.a>.7&&t.a<.86)?1.:0.;
  float sh=sun(); if(cloud>0.){ vec2 k=wp.xz-sunD.xz/max(.3,sunD.y)*wp.y; float v=vn(k*.1+vec2(time*.035,time*.014))*.66+vn(k*.31+vec2(time*.06,-time*.02))*.34; sh*=1.-cloud*.62*smoothstep(.5,.66,v); }
  float dif=max(0.,dot(N,sunD)); if(kind!=0.) dif=mix(dif,.8,.45);
  vec3 L=mix(ambG,ambS,N.y*.5+.5)+sunC*dif*sh;
  // Water lies a third of a tile lower than the land. From where the eye meets the surface, walk down the line of sight: either it reaches the water, or it runs into the bank first.
  if(wet){ vec3 rd=normalize(wp-eye); vec2 sl=rd.xz/max(.3,-rd.y); float hit=-1.; vec4 mk=vec4(0.); for(int i=1;i<=7;i++){ float d=.34*float(i)/7.; mk=texelFetch(land,ivec3(ivec2(tc*176.+sl*d*20.),int(layer)),0); if(mk.a>.95||mk.a>.7&&d<.11){ hit=d; break; } }
    bool hot=lava>.5&&c.r>.35&&c.b<.12; vec3 dc=c; float u=hit/.34;
    if(hit>=0.){ vec3 m=pow(texelFetch(land,ivec3(ivec2(tc*176.+sl*(hit*20.)+normalize(sl)*3.),int(layer)),0).rgb,vec3(2.2)); float row=floor(hit*5.9), joint=fract((floor(wp.x*20.)+mod(row,2.)*5.)/10.), gap=fract(hit*5.9)<.3||joint<.1?.5:1.; c=mk.a>.95?m*mix(.66,.24,u)*gap:m*(hit<.07?.5:.09); c=mix(c,c*vec3(.45,.75,.7),smoothstep(.5,1.,u)); wp+=rd*(hit/max(.3,-rd.y)); N=vec3(0.,0.,1.); L=mix(ambG,ambS,.5)+sunC*max(0.,sunD.z)*sh; if(hot){ c+=vec3(.5,.13,.02)*u*u; } }
    else { vec2 q=floor((wp.xz+sl*.34)*20.)/20.; bool deck=mk.a>.7; float ds=deck?26.:(mk.a*255.-60.)/4., deep=smoothstep(0.,24.,ds), a=vn(q*vec2(1.3,2.6)+vec2(time*.16,time*.07)), b=vn(q*vec2(2.1,4.2)-vec2(time*.12,-time*.1)+7.), w=a+b;
      if(hot){ c=mix(dc*.55,vec3(1.,.42,.07),smoothstep(.75,1.35,w)); c=mix(c,vec3(1.,.7,.25),step(ds,2.+sin(time*.7+a*9.))*.7); glow=.85; }
      else { c=mix(dc*1.9+vec3(.01,.06,.05),dc*.86,deep)*(.9+.35*(vn(q*6.)-.5)*(1.-deep)); c=mix(c*.78,c*1.24,smoothstep(.7,1.3,w)); float line=smoothstep(.05,.0,abs(w-1.02)); c+=line*(.05+.2*c);
        float lap=2.4+1.7*sin(time*.95+vn(q*.9)*11.), n=vn(q*3.7+vec2(time*.16,0.)), foam=step(ds,lap)*step(.2,n)+.62*step(abs(ds-lap-3.9),.9)*step(.46,n)+.34*step(abs(ds-lap-8.4),.6)*step(.58,n); foam=clamp(foam,0.,1.); c=mix(c,vec3(.74,.86,.84),foam*.86);
        float gl=step(.93,h(floor(wp.xz*20.)+floor(time*2.5)*.37))*step(1.2,w); L+=sunC*sh*gl*6.; if(deck){ c*=.4; L*=.55; }
        vec3 sky=(ambS*1.1+sunC*.16+fogC*.2)*mix(vec3(1.),dc*3.+.35,.6); float k=.1+.1*deep; if(mirS.x>0.){ vec2 j=vec2(a-b,(b-.5)*.8)*(5.+7.*deep); vec4 m=textureLod(mir,(gl_FragCoord.xy+j*mirS.z)/mirS.xy,0.); sky=mix(sky,m.rgb,m.a); k=mix(k,.56,m.a); } wat=vec3(k*(1.-foam*.8),0.,1.); dc=sky*vec3(.8,.95,1.); wp.xz+=sl*.34; wp.y=-.34; nn2=dc; } } }
  for(int i=0;i<nl;i++){ vec3 d=lp[i].xyz-wp; float r=length(d), a=clamp(1.-r/lp[i].w,0.,1.); if(a>0.){ float nd=max(0.,dot(N,d/r)); nd=kind!=0.?mix(nd,.75,.6):nd*.8+.2; L+=lc[i]*a*a*nd; } }
  vec3 r=c*L+c*glow*(1.15+night*1.7); if(wat.z>.5) r=mix(r,nn2,wat.x);
  float f=1.-exp(-max(0.,vd-fog.x)*fog.y); f=max(f,clamp((fog.w-wp.y)*fog.z,0.,.5)*clamp((vd-fog.x)*.12,0.,1.)); r=mix(r,fogC,clamp(f,0.,.92)*(1.-glow*.6));
  o=vec4(r,1.);
}`;
const SVS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 uv; layout(location=3) in vec2 k; uniform mat4 lvp; uniform vec3 off; out vec2 tc; flat out float layer; void main(){ tc=uv; layer=k.x; gl_Position=lvp*vec4(p+off,1.); if(k.y<-1.5) gl_Position=vec4(2.,2.,2.,1.); }`;
const SFS = `#version 300 es
precision highp float; in vec2 tc; flat in float layer; uniform sampler2D atlas; void main(){ if(layer<0.&&texture(atlas,tc).a<.5) discard; }`;
const QVS = `#version 300 es
out vec2 u; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); u=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const DOWN = `#version 300 es
precision highp float; in vec2 u; uniform sampler2D a; uniform vec2 px; uniform float cut; out vec4 o; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(i%2==0?-.5:.5,i<2?-.5:.5)*px; c+=min(texture(a,u+d*2.).rgb,vec3(6.)); } c*=.25; if(cut>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(cut,cut*1.9,l); } o=vec4(c,1.); }`;
const BLUR = `#version 300 es
precision highp float; in vec2 u; uniform sampler2D a; uniform vec2 d; out vec4 o; void main(){ vec3 c=texture(a,u).rgb*.2042; c+=(texture(a,u+d*1.407).rgb+texture(a,u-d*1.407).rgb)*.3038*.99; c+=(texture(a,u+d*3.294).rgb+texture(a,u-d*3.294).rgb)*.0941; o=vec4(c,1.); }`;
const LENS = `#version 300 es
precision highp float; in vec2 u; uniform sampler2D a,z,b,g; uniform vec4 foc; uniform float bloom,time,shaft,asp,grain; uniform vec3 tint,shaftC; uniform vec2 nf; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float vn(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(vec2(i,1.)),h(vec2(i+1.,1.)),f); }
vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec3 c=texture(a,u).rgb; if(foc.w>0.){ float d=texture(z,u).r, v=nf.x*nf.y/(nf.y-d*(nf.y-nf.x)), q=v-foc.x, k=q>0.?smoothstep(foc.y,foc.y+foc.z,q):smoothstep(foc.y*.55,foc.y*.55+foc.z*.55,-q); c=mix(c,texture(b,u).rgb,k*foc.w); }
  c+=texture(g,u).rgb*bloom; if(shaft>0.){ float x=(u.x*asp+ (u.y-1.)*.72)*3.1, s=vn(x*1.3+time*.03)*vn(x*3.1-time*.05+4.)*1.6; s*=smoothstep(-.1,1.1,u.y)*smoothstep(1.5,.0,abs(u.x*asp-.35*asp)); c+=shaftC*s*s*shaft; }
  c=film(c*tint*.62); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,.98); c*=mix(vec3(.9,.94,1.1),vec3(1.06,1.01,.9),smoothstep(.15,.75,l)); c=mix(c,c*c*(3.-2.*c),.42); vec2 e=(u-.5)*vec2(1.,.92); c*=1.-smoothstep(.28,.84,length(e))*.74; c+=(h(u*917.+fract(time))-.5)*grain; o=vec4(c,1.); }`;

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const look = (e, t, up) => { const s = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], f = n(s(t, e)), r = n(x(f, up)), u = x(r, f); return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -d(r, e), -d(u, e), d(f, e), 1]); };
export const ATLAS = 2048, LAYERS = 72;

export function stage(cv) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info'), slow = /swiftshader|software|llvmpipe|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))), hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const main = prog(VS, FS), cast = prog(SVS, SFS), down = prog(QVS, DOWN), blur = prog(QVS, BLUR), lens = prog(QVS, LENS), none = gl.createVertexArray();
  const tex = (t, w, h, f, i, ty, flt, data = null) => { const x = gl.createTexture(); gl.bindTexture(t, x); gl.texImage2D(t, 0, i, w, h, 0, f, ty, data); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, flt], [gl.TEXTURE_MAG_FILTER, flt], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(t, a, b); return x; };
  const atlas = tex(gl.TEXTURE_2D, ATLAS, ATLAS, gl.RGBA, gl.RGBA8, gl.UNSIGNED_BYTE, gl.LINEAR), land = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, land); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, 176, 176, LAYERS); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b);
  const SH = 1536, shT = tex(gl.TEXTURE_2D, SH, SH, gl.DEPTH_COMPONENT, gl.DEPTH_COMPONENT24, gl.UNSIGNED_INT, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); const shF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shT, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  let T = {}; const target = (w, h, depth) => { const c = hdr ? tex(gl.TEXTURE_2D, w, h, gl.RGBA, gl.RGBA16F, gl.HALF_FLOAT, gl.LINEAR) : tex(gl.TEXTURE_2D, w, h, gl.RGBA, gl.RGBA8, gl.UNSIGNED_BYTE, gl.LINEAR), f = gl.createFramebuffer(), z = depth && tex(gl.TEXTURE_2D, w, h, gl.DEPTH_COMPONENT, gl.DEPTH_COMPONENT24, gl.UNSIGNED_INT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (z) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, z, 0); return { c, f, z, w, h }; };
  const drop = t => { if (t) { gl.deleteTexture(t.c); if (t.z) gl.deleteTexture(t.z); gl.deleteFramebuffer(t.f); } };
  const V = {
    gl, slow, w: 0, h: 0, lean: 0, lost: false,
    size(w, h, lean) { if (w === V.w && h === V.h && lean === V.lean && T.main) return; V.w = w; V.h = h; V.lean = lean; cv.width = w; cv.height = h; Object.values(T).forEach(drop); const H = n => [Math.max(2, w >> n), Math.max(2, h >> n)]; T = { main: target(w, h, true), a: target(...H(1)), b: target(...H(1)), c: target(...H(2)), d: target(...H(2)) }; if (!lean) T.mir = target(Math.round(w * 0.38), Math.round(h * 0.38), true); },
    /** Put pixels into the shared picture sheet. */
    paint(x, y, w, h, data) { gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data); },
    ground(layer, data) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, land); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, 176, 176, 1, gl.RGBA, gl.UNSIGNED_BYTE, data); },
    mesh(data, dynamic) { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); [[0, 3, 0], [1, 2, 12], [2, 3, 20], [3, 2, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); }); return { v, b, n: data.length / 10 }; },
    refill(m, data, n) { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * 10), gl.DYNAMIC_DRAW); m.n = n; },
    free(m) { gl.deleteVertexArray(m.v); gl.deleteBuffer(m.b); },
    /** cam: { at:[x,y,z], dist, pitch, fov }; M: mood; meshes: list; lights: [[x,y,z,r,[r,g,b]]]; hero: [x,y,z] */
    draw(cam, M, meshes, lights, hero, time, still, mirror = true) {
      const a = V.w / V.h, near = 1, far = 90, f = 1 / Math.tan(cam.fov / 2), P = new Float32Array([f / a, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]), eye = [cam.at[0], cam.at[1] + Math.sin(cam.pitch) * cam.dist, cam.at[2] + Math.cos(cam.pitch) * cam.dist], vp = mul(P, look(eye, cam.at, [0, 1, 0])); V.vp = vp; V.eye = eye;
      const S = M.sunD, c = [cam.at[0], 0, cam.at[2] - 3], R = cam.reach, le = [c[0] + S[0] * 30, c[1] + S[1] * 30, c[2] + S[2] * 30], lv = look(le, c, [0, 0, -1]), step = (2 * R) / SH; lv[12] = Math.round(lv[12] / step) * step; lv[13] = Math.round(lv[13] / step) * step; const lvp = mul(new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -2 / 60, 0, 0, 0, -1, 1]), lv), shOn = V.lean < 2 && M.sun > 0.02;
      const pass = u => { for (const m of meshes) if (m.n) { gl.uniform3f(u.off, ...(m.off || [0, 0, 0])); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); } };
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, land); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null);
      if (shOn) { gl.bindFramebuffer(gl.FRAMEBUFFER, shF); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(cast.p); gl.uniformMatrix4fv(cast.u.lvp, false, lvp); gl.uniform1i(cast.u.atlas, 0); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); pass(cast.u); gl.disable(gl.POLYGON_OFFSET_FILL); }
      gl.useProgram(main.p); const u = main.u, pool = mirror && T.mir && cam.water ? V.around(cam.water) : null, mir = pool ? T.mir : null; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, shT); gl.uniform1i(u.atlas, 0); gl.uniform1i(u.land, 1); gl.uniform1i(u.shade, 2); gl.uniform1i(u.mir, 3);
      gl.uniformMatrix4fv(u.vp, false, vp); gl.uniformMatrix4fv(u.lvp, false, lvp); gl.uniform1f(u.time, still ? 3 : time); gl.uniform1f(u.wind, still ? 0 : M.wind); gl.uniform3f(u.sunD, ...S); gl.uniform3f(u.sunC, ...M.sunC); gl.uniform3f(u.ambS, ...M.ambS); gl.uniform3f(u.ambG, ...M.ambG); gl.uniform3f(u.fogC, ...M.fogC); gl.uniform4f(u.fog, cam.dist + 3, M.fog, 0.05, 1.2); gl.uniform1f(u.shOn, shOn ? 1 : 0); gl.uniform1f(u.night, M.night); gl.uniform3f(u.eye, ...eye); gl.uniform1f(u.lava, M.lava || 0);
      const L = lights.slice(0, 14); if (L.length) { gl.uniform4fv(u.lp, L.flatMap(l => l.slice(0, 4))); gl.uniform3fv(u.lc, L.flatMap(l => l[4])); }
      // First the land and everybody on it upside down, small and plainly lit, and only where there is water to show it; then the picture itself.
      if (mir) { const kx = mir.w / V.w, ky = mir.h / V.h; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(pool[0] * kx), Math.floor(pool[1] * ky), Math.ceil((pool[2] - pool[0]) * kx) + 1, Math.ceil((pool[3] - pool[1]) * ky) + 1); gl.uniform1i(u.nl, Math.min(4, L.length)); gl.uniform1f(u.shOn, 0); gl.uniform1f(u.cloud, 0); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, mir.f); gl.viewport(0, 0, mir.w, mir.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(u.flip, 1); gl.uniform3f(u.mirS, 0, 0, 0); gl.uniform3f(u.hero, 0, 0, -99); gl.uniform2f(u.heroR, 1, 1); pass(u); gl.bindTexture(gl.TEXTURE_2D, mir.c); gl.disable(gl.SCISSOR_TEST); gl.uniform1f(u.shOn, shOn ? 1 : 0); } gl.uniform1i(u.nl, L.length); gl.uniform1f(u.cloud, V.lean < 2 ? M.cloud || 0 : 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.main.f); gl.viewport(0, 0, V.w, V.h); gl.clearColor(...M.fogC, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(u.flip, 0); gl.uniform3f(u.mirS, mir ? V.w : 0, V.h, V.h / 800);
      const q = V.project(...hero); gl.uniform3f(u.hero, q[0], V.h - q[1], q[2]); gl.uniform2f(u.heroR, q[3] * 2.9, q[3] * 2.7); pass(u);
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(none); const full = (p, t, set) => { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : V.w, t ? t.h : V.h); set(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3); }, bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
      const soft = V.lean < 2; bind(2, null); full(down, T.a, v => { bind(0, T.main.c); gl.uniform1i(v.a, 0); gl.uniform2f(v.px, 1 / V.w, 1 / V.h); gl.uniform1f(v.cut, 0); }); full(down, T.c, v => { bind(0, T.a.c); gl.uniform1i(v.a, 0); gl.uniform2f(v.px, 1 / T.a.w, 1 / T.a.h); gl.uniform1f(v.cut, 1.05); });
      const go = (x, y, r) => { full(blur, y, v => { bind(0, x.c); gl.uniform1i(v.a, 0); gl.uniform2f(v.d, r / x.w, 0); }); full(blur, x, v => { bind(0, y.c); gl.uniform1i(v.a, 0); gl.uniform2f(v.d, 0, r / x.h); }); }, k = V.h / 900; if (soft) { go(T.a, T.b, 1 * k + 0.2); go(T.a, T.b, 2 * k); } go(T.c, T.d, 1.2); go(T.c, T.d, 2.6); if (soft) go(T.c, T.d, 5);
      full(lens, null, v => { bind(0, T.main.c); bind(1, T.main.z); bind(3, T.a.c); bind(4, T.c.c); gl.uniform1i(v.a, 0); gl.uniform1i(v.z, 1); gl.uniform1i(v.b, 3); gl.uniform1i(v.g, 4); gl.uniform4f(v.foc, cam.dist, cam.deep, cam.deep * 1.9, soft ? 1 : 0); gl.uniform2f(v.nf, near, far); gl.uniform1f(v.bloom, M.bloom); gl.uniform1f(v.time, still ? 3 : time); gl.uniform1f(v.shaft, M.shaft); gl.uniform3f(v.shaftC, ...M.sunC); gl.uniform1f(v.asp, a); gl.uniform3f(v.tint, ...M.tint); gl.uniform1f(v.grain, still ? 0 : 0.022); });
      for (const i of [0, 1, 3, 4]) bind(i, null); gl.activeTexture(gl.TEXTURE0);
    },
    /** World to screen pixels: [x, y, depth, pixels per tile there]. */
    /** The part of the picture, left, bottom, right, top, that these patches of ground take up, with room for a ripple. Nothing if they are out of sight. */
    around(boxes) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x0, z0, x1, z1] of boxes) { if (z1 <= z0) continue; for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { const q = V.project(x, 0, z); if (q[2] < 0.5) return [0, 0, V.w, V.h]; a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, V.h - q[1]); d = Math.max(d, V.h - q[1]); } } const m = V.h / 40; a = Math.max(0, a - m); b = Math.max(0, b - m); c = Math.min(V.w, c + m); d = Math.min(V.h, d + m); return c > a && d > b ? [a, b, c, d] : null; },
    project(x, y, z) { const m = V.vp, X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], W = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(X / W * 0.5 + 0.5) * V.w, (0.5 - Y / W * 0.5) * V.h, W, (m[0] / W) * V.w * 0.5]; },
    /** Where the ray through a screen pixel meets the ground. */
    floor(sx, sy, y = 0) { const m = V.vp, X = (sx / V.w) * 2 - 1, Y = 1 - (sy / V.h) * 2, a = m[0] - X * m[3], b = m[8] - X * m[11], c = -(m[4] - X * m[7]) * y - (m[12] - X * m[15]), d = m[1] - Y * m[3], e = m[9] - Y * m[11], g = -(m[5] - Y * m[7]) * y - (m[13] - Y * m[15]), D = a * e - b * d; return [(c * e - b * g) / D, (a * g - c * d) / D]; },
    close() { const x = gl.getExtension('WEBGL_lose_context'); x?.loseContext(); },
  };
  return V;
}
export const rgb = (h, k = 1) => hex(h).map(v => Math.pow(v / 255, 2.2) * k);
