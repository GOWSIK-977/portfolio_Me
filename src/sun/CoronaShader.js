import noise from './noise.glsl.js';

// Camera-facing halo around the real 3D sphere. Replaces post-process bloom
// so the canvas stays transparent. Output is premultiplied alpha.
export const coronaVertex = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uRadius;
varying vec2 vUv;
varying vec3 vDir;
void main(){
  vec3 c=modelMatrix[3].xyz;
  float s=length(modelMatrix[0].xyz), R=uRadius*s;
  vec3 toCam=cameraPosition-c; float d=length(toCam);
  vec3 n=toCam/d;
  vec3 camUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  vec3 right=normalize(cross(camUp,n)), up=cross(n,right);
  float fit=d/sqrt(max(d*d-R*R,R*R*.05));          // perspective silhouette fix
  vUv=position.xy;                                  // in sun radii
  vDir=transpose(mat3(modelMatrix))*(right*position.x+up*position.y)/s;
  vec3 w=c+(right*position.x+up*position.y)*R*fit;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  #include <logdepthbuf_vertex>
}`;

export const coronaFragment = /* glsl */ `
#include <logdepthbuf_pars_fragment>
uniform float uTime, uIntensity;
uniform vec3 uHot[5];
varying vec2 vUv;
varying vec3 vDir;
${noise}
// noise that streams outward forever (two cross-faded phases)
float stream(vec3 d, float h, float t){
  float a=fract(t), b=fract(t+.5);
  float na=fbm(d*(11.+(h*9.-a*2.2)) + floor(t)*3.7);
  float nb=fbm(d*(11.+(h*9.-b*2.2)) + floor(t+.5)*3.7+17.);
  return mix(na,nb,abs(a*2.-1.));
}
void main(){
  #include <logdepthbuf_fragment>
  float r=length(vUv);
  if(r<.9 || r>1.7) discard;
  vec3 d=normalize(vDir); float h=max(r-1.,0.), t=uTime*.08;
  vec3 warp=vec3(fbm(d*5.+t), fbm(d*5.+4.-t), fbm(d*5.+8.))-.5;
  float tongues=fbm((d+warp*h*2.2)*16.+vec3(0.,0.,h*5.-t*5.));
  float hot=0.;
  for(int i=0;i<5;i++) hot+=pow(max(dot(d,uHot[i]),0.),90.);

  float spic=exp(-h/(.018+.07*pow(tongues,3.)));              // fiery fringe
  float flame=hot*exp(-h*13.)*smoothstep(.34,.72,tongues)*2.2; // tall tufts
  float inner=exp(-h*9.)*.55;
  float outer=exp(-h*4.2)*.28*(.6+fbm(d*3.+t));

  vec3 col=vec3(1.,.58,.08)*spic*(.45+tongues)
          +vec3(1.,.5,.07)*flame
          +vec3(.95,.2,0.)*inner
          +vec3(.55,.045,0.)*outer;
  // live fire licking off the limb
  float fire=stream(normalize(d+warp*h*1.6), h, uTime*.55);
  float lick=smoothstep(.40+h*.9,.72+h*.6,fire)*exp(-h*5.);
  col+=mix(vec3(1.,.2,0.),vec3(1.,.82,.3),lick)*lick*1.9;

  // eruptions: each slot bursts, rises, fades, then moves elsewhere
  float ang=atan(vUv.y,vUv.x);
  for(int i=0;i<7;i++){
    float c=uTime/(3.2+float(i)*.37)+float(i)*.29, id=floor(c), l=fract(c);
    float at=hash(vec3(id,float(i),3.))*6.2831;
    float da=atan(sin(ang-at),cos(ang-at)) + warp.x*h*1.4;
    float wide=.07+.09*hash(vec3(float(i),id,7.));
    float front=.04+.5*(1.-pow(1.-l,2.));
    float body=exp(-da*da/(wide*wide*(1.+h*3.)))*(1.-smoothstep(front*.45,front,h+(.5-fire)*.3));
    float e=body*smoothstep(.34,.66,fire)*smoothstep(0.,.12,l)*(1.-smoothstep(.55,1.,l));
    col+=mix(vec3(1.,.16,0.),vec3(1.,.75,.22),e)*e*2.1;
  }
  col*=uIntensity*smoothstep(1.7,1.3,r);
  float a=clamp(max(col.r,max(col.g,col.b)),0.,1.);
  gl_FragColor=vec4(min(col,vec3(1.)),a);
}`;
