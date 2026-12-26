import noise from './noise.glsl.js';

export const surfaceVertex = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 vPos, vNormalW, vViewW;
void main(){
  vPos = normalize(position);
  vec4 w = modelMatrix * vec4(position,1.);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vViewW = cameraPosition - w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
  #include <logdepthbuf_vertex>
}`;

export const surfaceFragment = /* glsl */ `
#include <logdepthbuf_pars_fragment>
uniform float uTime, uIntensity;
varying vec3 vPos, vNormalW, vViewW;
${noise}
// cellular granules: bright centres, dark lanes
float cells(vec3 p){
  vec3 i=floor(p-.5), f=p-i; float d=1.;
  for(int x=0;x<2;x++) for(int y=0;y<2;y++) for(int z=0;z<2;z++){
    vec3 g=vec3(x,y,z), c=i+g;
    vec3 o=vec3(hash(c),hash(c+19.1),hash(c+47.3));
    o=.5+.4*sin(uTime*.6+6.283*o);
    vec3 r=g+o-f; d=min(d,dot(r,r));
  }
  return 1.-sqrt(d);
}
void main(){
  #include <logdepthbuf_fragment>
  vec3 p=vPos; float t=uTime*.09;
  vec3 q=vec3(fbm(p*4.+t), fbm(p*4.+5.2-t), fbm(p*4.+9.7+t));
  vec3 w=p+(q-.5)*.45;                                   // plasma distortion
  float broad=fbm(w*3.2+t*.5);
  float mid=fbm(w*11.-t*2.);
  float fil=1.-abs(noise(w*17.+q*3.+t*3.)*2.-1.);        // bright filaments
  float aa=1.-smoothstep(.35,1.,length(fwidth(p*38.)));  // no shimmer when far
  float gr=mix(.4, cells(w*38.), aa);
  float spot=smoothstep(.54,.74, fbm(w*5.5+q*1.5));      // active regions

  float heat = .08 + (broad-.5)*.9 + (mid-.5)*.8 + gr*.45
             + pow(fil,5.)*.22 + spot*(.25+mid*.5);
  heat = clamp(heat,0.,1.3);

  vec3 col=mix(vec3(.36,.015,0.), vec3(.78,.09,0.), smoothstep(.02,.26,heat));
  col=mix(col, vec3(1.,.31,.01), smoothstep(.24,.48,heat));
  col=mix(col, vec3(1.,.64,.09), smoothstep(.46,.72,heat));
  col=mix(col, vec3(1.,.93,.52), smoothstep(.72,1.,heat));
  col+=vec3(.25,.22,.15)*smoothstep(.95,1.25,heat);

  float mu=clamp(dot(normalize(vNormalW),normalize(vViewW)),0.,1.);
  col*=.82+.22*mu;                                        // gentle limb darkening
  float rim=pow(1.-mu,3.);
  col+=vec3(1.,.38,.03)*rim*(.7+mid*.8);                  // hot chromosphere edge
  gl_FragColor=vec4(col*uIntensity,1.);
}`;
