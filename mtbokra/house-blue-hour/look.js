// Look of the house: baked light, room reflections and film-like tone curve.
import * as THREE from 'three';

export const LIGHT_RANGE = 4;   // light is stored as sqrt(L / 4)

// AgX with a little more contrast, the same curve family the studio renders use
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  'vec3 CustomToneMapping( vec3 color ) { return color; }',
  `vec3 CustomToneMapping( vec3 color ) {
    const mat3 I = mat3( vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ), vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ), vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 ) );
    const mat3 O = mat3( vec3( 1.1271005818144368, -0.1413297634984383, -0.14132976349843826 ), vec3( -0.11060664309660323, 1.157823702216272, -0.11060664309660294 ), vec3( -0.016493938717834573, -0.016493938717834257, 1.2519364065950405 ) );
    color = I * ( LINEAR_SRGB_TO_LINEAR_REC2020 * ( color * vec3( 0.955, 1.0, 1.1 ) * toneMappingExposure ) );   // white balance: lamps are 3000 K, a camera would cool them a little
    color = clamp( ( log2( max( color, 1e-10 ) ) + 12.47393 ) / 16.500009, 0.0, 1.0 );
    color = agxDefaultContrastApprox( color );
    float l = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
    color = l + ( color - l ) * 1.0;
    color = pow( max( color, 0.0 ), vec3( 1.22 ) ) * 1.06;
    color = pow( max( O * color, 0.0 ), vec3( 2.2 ) );
    return clamp( LINEAR_REC2020_TO_LINEAR_SRGB * color, 0.0, 1.0 );
  }`);

const box = `
uniform vec3 uBoxMin; uniform vec3 uBoxMax; uniform vec3 uProbe; varying vec3 vWP;
vec3 roomRay( vec3 r ) {
  vec3 inv = 1.0 / ( r + vec3( 1e-5 ) );
  vec3 t = max( ( uBoxMax - vWP ) * inv, ( uBoxMin - vWP ) * inv );
  float d = min( min( t.x, t.y ), t.z );
  return d > 0.0 ? vWP + r * d - uProbe : r;
}`;

// Make a material read baked light (light map or per-vertex) instead of lamps, and reflect its own room
export function patch(m, probe, opt = {}) {
  m.userData.probe = probe;
  m.onBeforeCompile = (s) => {
    s.uniforms.uBoxMin = probe.min; s.uniforms.uBoxMax = probe.max; s.uniforms.uProbe = probe.pos;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    let f = s.fragmentShader.replace('#include <common>', '#include <common>' + box);
    if (opt.grass) f = f.replace('#include <map_fragment>', `
      vec2 gp = vWP.xz; float gn = 0.0, ga = 0.5;
      for ( int i = 0; i < 5; i ++ ) { vec2 q = floor( gp ), u = fract( gp ); u = u * u * ( 3.0 - 2.0 * u );
        #define GH( p ) fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 )
        gn += ga * mix( mix( GH( q ), GH( q + vec2( 1.0, 0.0 ) ), u.x ), mix( GH( q + vec2( 0.0, 1.0 ) ), GH( q + vec2( 1.0, 1.0 ) ), u.x ), u.y ); gp = gp * 2.7 + 11.3; ga *= 0.62; }
      diffuseColor.rgb *= mix( vec3( 0.55, 0.62, 0.45 ), vec3( 1.35, 1.25, 1.1 ), clamp( gn - 0.15, 0.0, 1.0 ) );`);
    f = f.replace('#include <color_fragment>', '');
    f = f.replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace(
      'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );',
      'vec4 envMapColor = textureCubeUV( envMap, normalize( roomRay( reflectVec ) ), roughness );'));
    f = f.replace('#include <lights_fragment_maps>', `
      vec3 baked = vec3( 0.0 );
      #ifdef USE_LIGHTMAP
        baked = texture2D( lightMap, vLightMapUv ).rgb;
        baked = max( baked + ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5 ) * 0.006, 0.0 );
      #elif defined( USE_COLOR_ALPHA ) || defined( USE_COLOR )
        baked = vColor.rgb;
      #endif
      baked *= baked * ${LIGHT_RANGE.toFixed(1)};
      #ifdef USE_NORMALMAP
        vec3 key = normalize( ( viewMatrix * vec4( 0.35, 0.85, 0.42, 0.0 ) ).xyz + geometryViewDir * 0.6 );
        baked *= clamp( ( dot( normal, key ) + 0.55 ) / ( dot( nonPerturbedNormal, key ) + 0.55 ), 0.6, 1.35 );
      #endif
      irradiance += baked * PI;
      #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
        float lit = dot( baked, vec3( 0.3, 0.6, 0.1 ) );
        radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * mix( clamp( lit * 3.2, 0.12, 1.0 ), 1.0, ${opt.open ? '1.0' : '0.0'} );
      #endif`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'house' + (opt.open ? 1 : 0) + (opt.grass ? 'g' : '');
  return m;
}

export const PROBES = { // room box (x0, y0, x1, y1 in plan metres) and where its reflection picture is taken
  hall: [[4.57, 5.82, 16.1, 11.71], [9.0, 9.7]], entry: [[6.86, 11.96, 10.07, 15.76], [8.5, 14.6]], dining: [[0.25, 11.96, 6.61, 15.76], [5.6, 14.7]], men: [[10.32, 13.42, 14.46, 19.33], [12.3, 15.4]],
  master: [[0.25, 0.25, 4.32, 5.57], [3.2, 4.3]], girls: [[6.39, 1.71, 10.07, 5.57], [8.9, 4.7]], boys: [[10.32, 0.25, 14.46, 5.57], [11.9, 4.4]], kitchen: [[0.25, 5.82, 4.32, 9.06], [2.4, 7.5]],
  mlob: [[4.57, 3.92, 6.14, 5.57], [5.3, 4.7]], mwc: [[4.57, 1.71, 6.14, 3.67], [5.4, 3.0]], bath2: [[11.96, 5.82, 14.46, 7.38], [12.6, 6.4]], wc3: [[12.35, 11.96, 14.46, 13.17], [13.0, 12.5]], lob: [[10.32, 11.96, 12.1, 13.17], [11.1, 12.6]],
  stair: [[0.25, 9.31, 4.32, 11.71], [3.9, 10.6]], out: [[-40, -40, 54, 58], [8.4, 22]],
};
const OF = { living: 'hall', corr: 'hall', x: 'hall', thr: 'hall', balc: 'out' };
export const probeOf = (zone) => (PROBES[zone] ? zone : OF[zone] || 'hall');

export function makeProbes() {
  const o = {};
  for (const [k, [b, p]] of Object.entries(PROBES)) o[k] = { name: k, min: { value: new THREE.Vector3(b[0], k === 'out' ? -0.48 : 0, b[1]) }, max: { value: new THREE.Vector3(b[2], k === 'out' ? 40 : 3, b[3]) }, pos: { value: new THREE.Vector3(p[0], k === 'out' ? 1 : 1.45, p[1]) }, mats: [], ready: false };
  return o;
}

// photograph one room from its middle and use that as its reflections
export function shoot(renderer, scene, probe, pmrem, size = 128) {
  const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cam = new THREE.CubeCamera(0.05, 300, rt); cam.position.copy(probe.pos.value); scene.add(cam); cam.updateMatrixWorld(true);
  cam.update(renderer, scene); scene.remove(cam);
  const env = pmrem.fromCubemap(rt.texture); rt.dispose();
  for (const m of probe.mats) { m.envMap = env.texture; m.needsUpdate = true; }
  probe.ready = true; probe.env = env.texture;
}

// Sort the loaded model into rooms and give every surface its light
export function dress(root, probes, lm, aniso = 4) {
  const groups = {}, cache = new Map(), G = (z, up) => { const k = z + '|' + up; return groups[k] || (groups[k] = Object.assign(new THREE.Group(), { name: k, userData: { zone: z, up } })); };
  const parts = []; root.updateMatrixWorld(true);
  root.traverse((o) => { if (o.isMesh) parts.push(o); });
  for (const o of parts) {
    let n = o; while (n && !/^(A_|D_|cap|G_)/.test(n.name)) n = n.parent;
    const name = n ? n.name : 'D_x_0', t = name.split('_'); let zone, up, atlas = -1;
    if (t[0] === 'A') { const i = t.findIndex((v, k) => k > 1 && /^[01]$/.test(v)); up = t[i] === '1'; atlas = +t[i + 1]; zone = t.slice(i + 2).join('_') || (/^ext|^step/.test(t.slice(1, i).join('_')) && !up ? 'all' : 'all'); }
    else if (t[0] === 'cap') { zone = 'cap'; up = false; } else { zone = t[1]; up = t[2] === '1'; }
    const src = o.material, base = src.name.replace(/\.\d+$/, ''), pr = probes[probeOf(/^A_(ext|xstone)/.test(name) ? 'out' : zone === 'all' ? 'hall' : zone)], key = src.uuid + pr.name + atlas;
    let m = cache.get(key);
    if (!m) {
      m = src.clone(); m.name = base; m.vertexColors = atlas < 0 && !!o.geometry.attributes.color;
      const glass = base === 'glass' || base === 'gshow', leaf = /lea|potted_plant/i.test(base);
      if (atlas >= 0) { m.lightMap = lm[atlas]; m.side = THREE.DoubleSide; }
      if (leaf) { m.transparent = false; m.alphaTest = 0.45; m.side = THREE.DoubleSide; m.depthWrite = true; }
      if (m.transmission) { m.transmission = 0; m.transparent = true; if (m.opacity === 1) m.opacity = 0.16; }   // no second pass on phones
      if (glass) { m.transparent = true; m.envMapIntensity = 0.12; m.color.set(0xb9c9e6); m.opacity = zone === 'x' ? 0.05 : 0.07; m.depthWrite = false; m.side = THREE.DoubleSide; }
      else if (/^(drape|towel)/.test(base)) m.side = THREE.DoubleSide;
      if (m.transparent && !glass) m.depthWrite = true;
      for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = aniso;
      const matte = /^(wall|w_|ceil|cap|exw?|lawn|soil|gyps)/.test(base);
      if (base === 'cap') { m = new THREE.MeshBasicMaterial({ color: 0xc9d3e6, name: 'cap' }); }
      else { patch(m, pr, { open: glass || pr.name === 'out', grass: base === 'lawn' }); if (!matte) pr.mats.push(m); }
      cache.set(key, m);
    }
    o.material = m; o.matrixAutoUpdate = false; o.renderOrder = m.transparent ? 2 : 0;
    const g = G(zone, up); o.matrixWorld.decompose(o.position, o.quaternion, o.scale); if (zone === 'out') o.position.y += 0.004; o.updateMatrix(); g.add(o);
  }
  return groups;
}
