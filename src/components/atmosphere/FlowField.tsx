"use client";

import { useRef } from "react";
import { useCanvasLoop } from "./useCanvasLoop";

/**
 * Hero atmosphere: a real-time curl-noise flow field rendered as topographic
 * contour lines (ink → warm ember). Raw WebGL2, one full-screen triangle, no
 * buffers. The cursor (or a dragging finger) bends the field and warms the
 * lines around it. Falls back to the static CSS gradient without WebGL2.
 */

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 R;uniform float T;uniform vec2 M;uniform float MA;uniform vec3 C0;uniform vec3 C1;uniform float K;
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
vec2 q=p*1.25;q+=.16*curl(q*.7+t);
vec2 m=(M-.5*R)/R.y;vec2 d=p-m;float md=exp(-dot(d,d)*7.0)*MA;
q+=normalize(d+1e-4)*md*.1;
float h=sn(q*1.05+vec2(t*.6,-t*.4))*.62+sn(q*2.2-t)*.28;
float f=h*13.0;float w=fwidth(f);
float l=1.0-smoothstep(0.0,w*1.3,abs(fract(f+.5)-.5));
float mj=1.0-smoothstep(0.0,w*1.6,abs(fract(f/4.0+.5)-.5)*4.0);
float fade=smoothstep(1.25,.15,length(p*vec2(.75,1.0)));
float side=mix(.38,1.0,smoothstep(.1,.7,uv.x));
float a=(l*.075+mj*.11+l*md*.5)*fade*side*K;
vec3 c=mix(C0,C1,clamp(h*.55+.55+md,0.0,1.0));
o=vec4(c*a,a);}`;

type GL = {
  gl: WebGL2RenderingContext;
  u: Record<string, WebGLUniformLocation | null>;
  off: () => void;
};

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

const PALETTE = {
  dark: { c0: [0.42, 0.24, 0.16], c1: [1.0, 0.52, 0.22], k: 1.0 },
  light: { c0: [0.55, 0.32, 0.2], c1: [0.78, 0.28, 0.06], k: 0.85 },
};

export default function FlowField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: -9999, y: -9999, amt: 0, target: 0 });

  useCanvasLoop<GL>(ref, {
    setup: (canvas) => {
      const gl = canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        premultipliedAlpha: true,
        powerPreference: "low-power",
      });
      if (!gl) return null;
      // Software rasterisers (SwiftShader, llvmpipe, Basic Render) would burn the
      // CPU every frame — treat them as low power and keep the static gradient.
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
      if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return null;
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      const prog = gl.createProgram();
      if (!vs || !fs || !prog) return null;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog);
      gl.bindVertexArray(gl.createVertexArray());
      const u = Object.fromEntries(
        ["R", "T", "M", "MA", "C0", "C1", "K"].map((n) => [n, gl.getUniformLocation(prog, n)]),
      );

      // pointer: mouse hover anywhere over the hero, or a dragging finger
      const section = canvas.closest("section");
      const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        pointer.current.x = e.clientX - r.left;
        pointer.current.y = e.clientY - r.top;
        pointer.current.target = 1;
      };
      const onLeave = () => (pointer.current.target = 0);
      const onUp = (e: PointerEvent) => e.pointerType !== "mouse" && onLeave();
      section?.addEventListener("pointermove", onMove, { passive: true });
      section?.addEventListener("pointerdown", onMove, { passive: true });
      section?.addEventListener("pointerleave", onLeave);
      section?.addEventListener("pointerup", onUp);
      const off = () => {
        section?.removeEventListener("pointermove", onMove);
        section?.removeEventListener("pointerdown", onMove);
        section?.removeEventListener("pointerleave", onLeave);
        section?.removeEventListener("pointerup", onUp);
      };
      return { gl, u, off };
    },
    dispose: (ctx) => ctx.off(),
    resize: ({ ctx, width, height, dpr }) => {
      ctx.gl.viewport(0, 0, Math.round(width * dpr), Math.round(height * dpr));
    },
    frame: ({ ctx, width, height, dpr }, t, dt) => {
      const { gl, u } = ctx;
      const p = pointer.current;
      p.amt += (p.target - p.amt) * Math.min(1, dt * 3);
      p.target *= 0.985; // relax back to idle when the pointer stops
      const pal = document.documentElement.dataset.theme === "light" ? PALETTE.light : PALETTE.dark;
      gl.uniform2f(u.R, width * dpr, height * dpr);
      gl.uniform1f(u.T, t);
      gl.uniform2f(u.M, p.x * dpr, (height - p.y) * dpr);
      gl.uniform1f(u.MA, p.amt);
      gl.uniform3fv(u.C0, pal.c0);
      gl.uniform3fv(u.C1, pal.c1);
      gl.uniform1f(u.K, pal.k);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  });

  return <canvas ref={ref} className="atm-canvas [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />;
}
