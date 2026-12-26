import noise from './noise.glsl.js';

export const prominenceVertex = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uTime, uSeed, uRadius;
varying vec2 vUv;
varying vec3 vN, vV;
void main(){
  vUv=uv;
  float a=sin(uv.x*3.14159);                        // feet stay anchored
  vec3 p=position;
  p+=normalize(position)*a*uRadius*.025*sin(uTime*.7+uSeed+uv.x*5.);
  p+=a*uRadius*.012*vec3(sin(uTime+uv.x*11.+uSeed), cos(uTime*.8+uv.x*9.), sin(uTime*.6+uv.x*13.));
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vN=normalMatrix*normal; vV=-mv.xyz;
  gl_Position=projectionMatrix*mv;
  #include <logdepthbuf_vertex>
}`;

export const prominenceFragment = /* glsl */ `
#include <logdepthbuf_pars_fragment>
uniform float uTime, uSeed, uIntensity;
varying vec2 vUv;
varying vec3 vN, vV;
${noise}
void main(){
  #include <logdepthbuf_fragment>
  float soft=pow(abs(dot(normalize(vN),normalize(vV))),2.);
  float n=fbm(vec3(vUv.x*14.-uTime*.5, vUv.y*5., uSeed));
  float a=soft*smoothstep(.3,.75,n)*(1.-.45*sin(vUv.x*3.14159));
  vec3 col=mix(vec3(1.,.2,0.), vec3(1.,.78,.25), n)*a*1.5*uIntensity;
  gl_FragColor=vec4(col, clamp(a,0.,1.));
}`;
