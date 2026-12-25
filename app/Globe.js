'use client';
import { useEffect, useRef } from 'react';

export default function Globe() {
  const ref = useRef(null);
  useEffect(() => {
    let stop = () => {}, gone = false;
    import('three').then(T => {
      if (gone) return;
      const renderer = new T.WebGLRenderer({ canvas: ref.current, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(360, 360, false);
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 10);
      cam.position.z = 3.7;
      const vertexShader = 'varying vec3 p; varying vec3 n; void main(){ p=position; n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
      const planet = new T.Mesh(new T.SphereGeometry(1, 64, 64), new T.ShaderMaterial({ vertexShader, fragmentShader: `
        varying vec3 p; varying vec3 n;
        float h(vec3 q){ return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453); }
        float noise(vec3 q){ vec3 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
          return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        void main(){
          float v=noise(p*2.5)*.6+noise(p*6.)*.3+noise(p*15.)*.1;
          vec3 c=mix(vec3(.03,.09,.3),vec3(.22,.45,.42),smoothstep(.5,.58,v));
          c=mix(c,vec3(.85,.9,1.),smoothstep(.62,.75,noise(p*4.+9.)));
          float light=max(dot(n,normalize(vec3(-.6,.5,.6))),0.);
          c*=.15+light; c+=vec3(.3,.45,1.)*pow(1.-n.z,3.);
          gl_FragColor=vec4(c,1.); }` }));
      const air = new T.Mesh(new T.SphereGeometry(1.14, 64, 64), new T.ShaderMaterial({ vertexShader, side: T.BackSide, transparent: true, blending: T.AdditiveBlending,
        fragmentShader: 'varying vec3 n; void main(){ gl_FragColor=vec4(.35,.5,1.,pow(clamp(-n.z*2.,0.,1.),2.)); }' }));
      scene.add(planet, air);
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      renderer.setAnimationLoop(t => { planet.rotation.y = still ? 0 : t / 12000; renderer.render(scene, cam); });
      stop = () => { renderer.setAnimationLoop(null); renderer.dispose(); };
    }).catch(console.error); // without WebGL the CSS planet stays
    return () => { gone = true; stop(); };
  }, []);
  return <canvas ref={ref} className="world" aria-hidden="true" />;
}
