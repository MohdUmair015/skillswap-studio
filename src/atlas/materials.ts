import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// World coordinates avoid stretching the plaster over curved intrados and chamfers.
const field = `
float hash(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float n(vec2 st){
  vec2 i=floor(st), f=fract(st);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float cloud(vec2 p){
 return n(p)*.51+n(p*2.3)*.27+n(p*5.1)*.14+n(p*11.)*.08;
}
`;
export function shade(m: T.MeshStandardMaterial) {
  if (m.userData["atlas"]) return;
  m.userData["atlas"] = true;
  const metal = m.metalness > 0.5;
  const pearl = m.name === "Nacre";
  m.envMapIntensity = metal ? 1.16 : pearl ? 0.91 : 0.078;
  m.side = T.DoubleSide;
  m.shadowSide = T.DoubleSide;
  if (metal) m.roughness = 0.25;
  m.customProgramCacheKey = () => (pearl ? "opal" : metal ? "bronze" : "paper");
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 coast;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
    coast=(modelMatrix*vec4(transformed,1.)).xyz;`,
      );
    shader.fragmentShader =
      "varying vec3 coast;\n" +
      field +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      vec2 p=coast.xy+coast.z*vec2(.51,.82);
      float grain=hash(gl_FragCoord.xy)-.5;
      ${
        pearl
          ? `
      float rim=dot(normal,normalize(vViewPosition));
      vec3 film=.68+.24*cos(11.*rim+normal.y*4.+normal.x*2.+vec3(.2,2.2,4.2));
      outgoingLight=outgoingLight*film+vec3(.10,.12,.17);
      `
          : metal
            ? `outgoingLight*=1.+.08*grain;`
            : `
      float marble=cloud(p*1.5);
      float fleck=n(p*42.)-.5;
      float occlusion=.76+.24*smoothstep(-.42,1.5,coast.y);
      outgoingLight*=occlusion*(.91+.18*marble+.073*fleck+.11*grain);
      outgoingLight+=vec3(.025,.018,.029)*smoothstep(0.,5.,coast.y);
      `
      }
      #include <opaque_fragment>`,
      );
  };
}
export function atmosphere(renderer: T.WebGLRenderer, scene: T.Scene, mobile: boolean) {
  const room = new RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  const env = generator.fromScene(room, 0.045);
  room.dispose();
  generator.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.101;
  scene.fog = new T.FogExp2(0xf0d7e1, 0.013);
  const sky = new T.Mesh(
    new T.SphereGeometry(130, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 direction;
    ${field}
    void main(){
      vec3 d=normalize(direction);
      vec2 uv=d.xy*vec2(4.,14.);
      float c=smoothstep(.42,.78,cloud(uv+cloud(uv*2.)*.42));
      vec3 sky=mix(vec3(1.24,.81,.77),vec3(.39,.58,1.04),smoothstep(-.05,.31,d.y));
      gl_FragColor=vec4(mix(sky,vec3(1.35,1.12,1.06),c*.65),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  );
  scene.add(sky);
  const sea = new Reflector(new T.PlaneGeometry(180, 180), {
    multisample: 0,
    textureWidth: mobile ? 384 : 768,
    textureHeight: mobile ? 512 : 480,
    clipBias: 0.001,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        color: { value: null },
        t: { value: 0 },
      },
      vertexShader: `uniform mat4 textureMatrix; varying vec4 reflected;varying vec2 xy;
      void main(){reflected=textureMatrix*vec4(position,1.);xy=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float t;uniform sampler2D tDiffuse; varying vec4 reflected;varying vec2 xy;
      ${field}
      void main(){
        vec2 uv=reflected.xy/reflected.w;
        vec2 p=xy*vec2(1.26,5.4);
        float wave=cloud(p+vec2(.19*t,t*.47)+n(p*.43+t*.29))-.5;
        float w2=n(p*2.1-vec2(t*.28,t*.58))-.5;
        uv+=vec2(.019*wave,.082*wave+.017*w2);
        vec3 mirror=texture2D(tDiffuse,uv).rgb;
        vec3 result=mix(mirror*vec3(.79,.81,.96),vec3(.23,.26,.47),.31)+wave*.095;
        result+=vec3(.73,.51,.37)*smoothstep(.28,.39,wave+w2*.13);
        gl_FragColor=vec4(result,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    },
  });
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);
  return { sea, env, clock: (sea.material as T.ShaderMaterial).uniforms["t"]! };
}
