/**
 * The site-wide atmosphere shader (WebGL2). One full-screen triangle.
 *  - curl-noise topographic contours (the hero look), bent by the pointer
 *  - per-section variations blended by scroll: ember glow, aurora bands,
 *    fog, horizon glow
 * Shared by the live renderer and the offline still that serves as the
 * static fallback (public/images/atmosphere/contours-*.webp).
 */
export const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;

export const FRAG = `#version 300 es
precision highp float;
uniform vec2 R;uniform float T;uniform vec2 M;uniform float MA;
uniform vec3 C0;uniform vec3 C1;uniform float K;
uniform vec4 P;   // contour strength, contour density, glow strength, text-side protection
uniform vec2 G;   // glow position (uv)
uniform vec4 A;   // aurora, fog, horizon, scroll drift
out vec4 o;
vec3 pm(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}
float sn(vec2 v){const vec4 C=vec4(.211324865,.366025404,-.577350269,.024390244);
vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=x0.x>x0.y?vec2(1,0):vec2(0,1);
vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod(i,289.0);
vec3 p=pm(pm(i.y+vec3(0,i1.y,1))+i.x+vec3(0,i1.x,1));
vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);m=m*m;m=m*m;
vec3 x=2.0*fract(p*C.www)-1.0;vec3 h=abs(x)-.5;vec3 a0=x-floor(x+.5);
m*=1.79284291-.85373472*(a0*a0+h*h);
vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.0*dot(m,g);}
vec2 curl(vec2 p){float e=.02;
return vec2(sn(p+vec2(0,e))-sn(p-vec2(0,e)),-(sn(p+vec2(e,0))-sn(p-vec2(e,0))))/(2.0*e);}
void main(){
vec2 uv=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float t=T*.035;
p.y+=A.w;                                   // slow drift with scroll (depth)
vec2 q=p*1.25;q+=.16*curl(q*.7+t);
vec2 m=(M-.5*R)/R.y;m.y+=A.w;vec2 d=p-m;float md=exp(-dot(d,d)*7.0)*MA;
q+=normalize(d+1e-4)*md*.1;
float h=sn(q*1.05+vec2(t*.6,-t*.4))*.62+sn(q*2.2-t)*.28;
float f=h*P.y;float w=fwidth(f);
float l=1.0-smoothstep(0.0,w*1.3,abs(fract(f+.5)-.5));
float mj=1.0-smoothstep(0.0,w*1.6,abs(fract(f/4.0+.5)-.5)*4.0);
float fade=smoothstep(1.7,.25,length((uv-.5)*vec2(1.3,1.1)));
float side=mix(P.w,1.0,smoothstep(.1,.7,uv.x));
float lines=(l*.12+mj*.17+l*md*.5)*fade*side*P.x;
vec2 gd=(uv-G)*vec2(R.x/R.y,1.0);float glow=exp(-dot(gd,gd)*3.2)*P.z;
float au=A.x*pow(.5+.5*sin((uv.y*2.6+sn(vec2(uv.x*1.3,t*3.0))*.45+t*2.0)*3.14159),3.0)*(1.0-uv.y*.6);
float fog=A.y*(sn(p*.7+vec2(t,-t)*.8)*.5+.5);
float hz=A.z*exp(-uv.y*3.2)*clamp(1.0-abs(uv.x-.5)*1.4,0.0,1.0);
vec3 warm=mix(C0,C1,clamp(h*.55+.55+md,0.0,1.0));
vec3 col=warm*lines+C1*(glow*.16+hz*.32+md*.05)+mix(C0,C1,.4)*(au*.16+fog*.08);
float a=clamp(lines+glow*.16+hz*.32+md*.05+au*.16+fog*.08,0.0,1.0)*K;
o=vec4(col*K,a);}`;

/** Per-section looks, blended by scroll position. */
export type Look = {
  contour: number;
  density: number;
  glow: number;
  side: number;
  gx: number;
  gy: number;
  aurora: number;
  fog: number;
  horizon: number;
};

export const LOOKS: Record<string, Look> = {
  top: { contour: 1, density: 13, glow: 0.55, side: 0.38, gx: 0.72, gy: 0.62, aurora: 0, fog: 0, horizon: 0 },
  about: { contour: 0.7, density: 11, glow: 0.45, side: 0.6, gx: 0.85, gy: 0.75, aurora: 0, fog: 0, horizon: 0 },
  proof: { contour: 0.55, density: 9, glow: 0.6, side: 0.7, gx: 0.2, gy: 0.8, aurora: 0, fog: 0, horizon: 0 },
  skills: { contour: 0.45, density: 8, glow: 0.5, side: 0.7, gx: 0.6, gy: 0.45, aurora: 0, fog: 0, horizon: 0 },
  projects: { contour: 0.6, density: 11, glow: 0.45, side: 0.7, gx: 0.5, gy: 0.9, aurora: 0, fog: 0, horizon: 0 },
  api: { contour: 0.4, density: 9, glow: 0.55, side: 0.7, gx: 0.75, gy: 0.5, aurora: 0, fog: 0, horizon: 0 },
  journey: { contour: 0.4, density: 9, glow: 0.3, side: 0.7, gx: 0.15, gy: 0.5, aurora: 1, fog: 0, horizon: 0 },
  certifications: {
    contour: 0.45,
    density: 10,
    glow: 0.5,
    side: 0.7,
    gx: 0.85,
    gy: 0.35,
    aurora: 0.4,
    fog: 0,
    horizon: 0,
  },
  approach: { contour: 0.35, density: 8, glow: 0.35, side: 0.7, gx: 0.1, gy: 0.7, aurora: 0, fog: 1, horizon: 0 },
  cv: { contour: 0.35, density: 9, glow: 0.4, side: 0.7, gx: 0.8, gy: 0.6, aurora: 0, fog: 0.6, horizon: 0 },
  contact: { contour: 0.5, density: 10, glow: 0.3, side: 0.7, gx: 0.5, gy: 0.2, aurora: 0, fog: 0, horizon: 1 },
};

export const PALETTE = {
  dark: { c0: [0.42, 0.24, 0.16], c1: [1.0, 0.52, 0.22], k: 1.0 },
  light: { c0: [0.55, 0.32, 0.2], c1: [0.78, 0.28, 0.06], k: 0.85 },
};
