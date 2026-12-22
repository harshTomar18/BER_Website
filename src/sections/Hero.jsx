import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { useConsult } from '../context/ConsultContext';
import { heroApi } from '../api';
import { roundedPolyShape, computeLiveCells } from '../utils/glassHeroMath';
import './Hero.css';

const defaultHeroConfig = {
  badge: 'Enterprise Technology Flagship',
  title: 'Custom Website Development &',
  titleSub: 'Digital Solutions That',
  dynamicWords: [
    { text: 'Deliver Results', color: '#1385ac' },
    { text: 'Accelerate Growth', color: '#16a1ce' },
    { text: 'Perform at Scale', color: '#00d2ff' },
    { text: 'Power Enterprise', color: '#1497c2' },
  ],
  description:
    'Professional web development services with custom, responsive, and SEO-ready websites built for business growth.',
  primaryCta: {
    text: 'Get a Free Consultation',
    url: '',
    action: 'modal',
  },
  secondaryCta: {
    text: 'Explore Services',
    url: '/services-we-provide',
  },
  features: ['End-to-End Solutions', 'Advanced Technology', 'Tailored Strategies'],
  heroImage: '',
  heroImageAlt: 'BER Services Enterprise Architecture Platform',
  heroVideo: '/images/This is what we will be.mp4',
  heroVideoPoster: '/images/hero-poster.webp',
  heroMediaType: 'video',
  heroVideoAutoplay: true,
  heroVideoLoop: true,
  heroVideoMuted: true,
  windowBadge: 'thebermedia.com/enterprise',
  windowLiveStatus: 'Active System',
  stats: [
    { icon: '⚡', value: '99.98%', label: 'Uptime & Scalability', color: 'cyan' },
    { icon: '🚀', value: '500+', label: 'Projects Delivered', color: 'orange' },
  ],
  isActive: true,
};

const PILLARS = [
  {
    term: 'Web Platforms',
    desc: 'Custom, SEO-ready websites and portals engineered for sub-second speed and high conversion.',
  },
  {
    term: 'Custom Software',
    desc: 'Tailor-made ERP, CRM, and cloud backends built around how your business actually operates.',
  },
  {
    term: 'eCommerce',
    desc: 'Scalable storefronts with frictionless checkout, payment gateways, and inventory automation.',
  },
  {
    term: 'Mobile Apps',
    desc: 'Intuitive Android and iOS applications crafted with React Native and Flutter.',
  },
  {
    term: 'AI Automation',
    desc: 'Intelligent chatbots, CRM pipelines, and workflow agents that cut repetitive work.',
  },
];

function easeInCubic(t) {
  return t * t * t;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function createGlowMaterial(baseProps, hasGlow = true) {
  const mat = new THREE.MeshPhysicalMaterial(baseProps);
  if (!hasGlow) return mat;

  mat.userData.shaderUniforms = {
    uPointerWorld: { value: new THREE.Vector3(0, 0, 0) },
    uGlowFade: { value: 0 },
    uScaleS: { value: 1 },
  };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPointerWorld = mat.userData.shaderUniforms.uPointerWorld;
    shader.uniforms.uGlowFade = mat.userData.shaderUniforms.uGlowFade;
    shader.uniforms.uScaleS = mat.userData.shaderUniforms.uScaleS;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWorldPosGlow;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vWorldPosGlow = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWorldPosGlow;
        uniform vec3 uPointerWorld;
        uniform float uGlowFade;
        uniform float uScaleS;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float dGlow = length(vWorldPosGlow.xy - uPointerWorld.xy);
        float sigmaGlow = max(40.0, 300.0 * uScaleS);
        float glowFalloff = exp(-1.6 * pow(dGlow / sigmaGlow, 2.0));
        totalEmissiveRadiance += vec3(0.42, 0.37, 0.62) * 0.16 * uGlowFade * glowFalloff;`
      );
  };

  return mat;
}

export default function Hero() {
  const { openModal } = useConsult();

  const [hero, setHero] = useState(defaultHeroConfig);
  const [wordIdx, setWordIdx] = useState(0);
  const [shattered, setShattered] = useState(false);
  const [noWebGL, setNoWebGL] = useState(false);

  const sectionRef = useRef(null);
  const canvasHostRef = useRef(null);
  const videoRef = useRef(null);
  const shatterVideoRef = useRef(null);

  const isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
  const [isPlaying, setIsPlaying] = useState(!isMobile);
  const [isMuted, setIsMuted] = useState(true);
  const [videoSrcReady, setVideoSrcReady] = useState(false);

  const animStateRef = useRef({
    mode: 'entering',
    modeStart: 0,
    pointerInside: false,
    pointerNorm: null,
    ndc: { x: 0, y: 0 },
    triggerShatterFn: null,
    triggerBackFn: null,
  });

  // Defer heavy MP4 stream until first interaction or idle
  useEffect(() => {
    let cancelled = false;
    let timerId = null;

    const enableVideo = () => {
      if (cancelled) return;
      setVideoSrcReady(true);
      cleanup();
    };

    const events = ['mousemove', 'pointerdown', 'touchstart', 'scroll', 'keydown'];
    const cleanup = () => {
      events.forEach((evt) => window.removeEventListener(evt, enableVideo));
      if (timerId) clearTimeout(timerId);
    };

    events.forEach((evt) => window.addEventListener(evt, enableVideo, { passive: true, once: true }));
    timerId = setTimeout(enableVideo, 2500);

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  // Fetch dynamic hero config from MongoDB API
  useEffect(() => {
    let isMounted = true;
    heroApi
      .getPublicHero()
      .then((res) => {
        if (isMounted && res?.success && res?.data?.hero) {
          setHero(res.data.hero);
        }
      })
      .catch(() => {
        // Keep defaultHeroConfig
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Rotate dynamic highlight words
  useEffect(() => {
    if (!hero?.dynamicWords || hero.dynamicWords.length === 0) return;
    const timer = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % hero.dynamicWords.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [hero?.dynamicWords]);

  const togglePlayPause = (e) => {
    e.stopPropagation();
    if (!videoSrcReady) {
      setVideoSrcReady(true);
      setIsPlaying(true);
      setTimeout(() => {
        const target = shattered ? shatterVideoRef.current : videoRef.current;
        if (target) target.play().catch(() => {});
      }, 60);
      return;
    }
    const target = shattered ? shatterVideoRef.current : videoRef.current;
    if (!target) return;
    if (target.paused) {
      target.play().catch(() => {});
      setIsPlaying(true);
    } else {
      target.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const target = shattered ? shatterVideoRef.current : videoRef.current;
    if (!target) return;
    target.muted = !target.muted;
    setIsMuted(target.muted);
  };

  const handleShatter = useCallback(() => {
    setVideoSrcReady(true);
    if (animStateRef.current.triggerShatterFn) {
      animStateRef.current.triggerShatterFn();
    } else {
      setShattered(true);
    }
  }, []);

  const handleBack = useCallback(() => {
    if (animStateRef.current.triggerBackFn) {
      animStateRef.current.triggerBackFn();
    } else {
      setShattered(false);
    }
  }, []);

  useEffect(() => {
    if (shattered && shatterVideoRef.current) {
      shatterVideoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [shattered]);

  const handleScrollToServices = () => {
    const el = document.querySelector('.svc-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = '/services-we-provide';
    }
  };

  // Three.js Smoked-Glass Shards Background Scene
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setNoWebGL(true);
      return;
    }

    const host = canvasHostRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setNoWebGL(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050507');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.42;

    const camera = new THREE.PerspectiveCamera(30, 1, 10, 12000);

    // Soft white-blue key light from top-left
    const keyLight = new THREE.DirectionalLight(0xdbe8ff, 1.45);
    keyLight.position.set(-700, 750, 900);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9fb8ff, 0.55);
    rimLight.position.set(600, -400, 500);
    scene.add(rimLight);

    const blockGroup = new THREE.Group();
    scene.add(blockGroup);

    const baseGlassProps = {
      color: new THREE.Color('#17171b'),
      roughness: 0.36,
      metalness: 0.0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
      specularIntensity: 0.7,
      iridescence: 0.55,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [250, 650],
      envMapIntensity: 1.0,
    };

    // 5 live smoked-glass cells (A..E)
    const pieces = ['A', 'B', 'C', 'D', 'E'].map((id, idx) => {
      const mat = createGlowMaterial(baseGlassProps, true);
      const glassMesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
      const pivot = new THREE.Group();
      pivot.add(glassMesh);
      blockGroup.add(pivot);
      glassMesh.userData.pieceIndex = idx;

      return {
        id,
        idx,
        pivot,
        glassMesh,
        mat,
        basePos: new THREE.Vector3(),
        lift: 0,
        liftVel: 0,
        tipX: 0,
        tipXVel: 0,
        tipY: 0,
        tipYVel: 0,
        hoverBlend: 0,
        flyVel: new THREE.Vector3(),
        flyAxis: new THREE.Vector3(1, 0, 0),
        flyAngle: 2.5,
        stagger: 0.03 * idx,
      };
    });

    // Back Sliver (3D smoked-glass shard for Shatter view)
    const sliverMat = createGlowMaterial(
      {
        ...baseGlassProps,
        iridescence: 0.35,
      },
      false
    );
    const sliverMesh = new THREE.Mesh(new THREE.BufferGeometry(), sliverMat);
    const sliverGroup = new THREE.Group();
    sliverGroup.add(sliverMesh);
    sliverGroup.visible = false;
    scene.add(sliverGroup);

    let W = host.clientWidth || window.innerWidth;
    let H = host.clientHeight || window.innerHeight;
    let panelW = 1000;
    let panelH = 610;
    let S = 1;
    let isPortrait = false;
    let camZ = 1000;

    const assignRandomFlyParams = () => {
      pieces.forEach((p, idx) => {
        const dirX = (idx % 2 === 0 ? -1 : 1) * (180 + Math.random() * 260) * S;
        const dirY = (-140 - Math.random() * 220) * S;
        const dirZ = (420 + Math.random() * 380) * S;
        p.flyVel.set(dirX, dirY, dirZ);
        p.flyAxis.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
        p.flyAngle = 2.0 + Math.random() * 1.6;
        p.stagger = 0.03 * idx;
      });
    };
    assignRandomFlyParams();

    const rebuildBackSliver = () => {
      const k = W / 1918;
      const fracPts = [
        [0.147, 0.243],
        [0.252, 0.169],
        [0.287, 0.277],
        [0.151, 0.258],
      ];
      const cx = 0.219 * W - W / 2;
      const cy = H / 2 - 0.238 * H;
      sliverGroup.position.set(cx, cy, 30 * k);

      const localPts = fracPts.map(([fx, fy]) => [
        fx * W - W / 2 - cx,
        H / 2 - fy * H - cy,
      ]);
      const shape = roundedPolyShape(localPts, 10 * Math.max(0.6, k));
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 11 * Math.max(0.6, k),
        bevelEnabled: true,
        bevelThickness: 2.2 * Math.max(0.6, k),
        bevelSize: 2.2 * Math.max(0.6, k),
        bevelSegments: 3,
      });
      geo.computeVertexNormals();
      sliverMesh.geometry.dispose();
      sliverMesh.geometry = geo;
    };

    const rebuildCellsGeometry = (timeSec) => {
      const cells = computeLiveCells(
        panelW,
        panelH,
        S,
        timeSec,
        animStateRef.current.pointerNorm,
        isPortrait
      );

      const depth = 13 * S;
      const bevel = 2.6 * S;
      const radius = 20 * S;

      cells.forEach((cell, i) => {
        const piece = pieces[i];
        const shape = roundedPolyShape(cell.pts, radius);
        const extGeo = new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: true,
          bevelThickness: bevel,
          bevelSize: bevel,
          bevelSegments: 3,
        });
        extGeo.computeVertexNormals();
        piece.glassMesh.geometry.dispose();
        piece.glassMesh.geometry = extGeo;
      });
    };

    const updateLayout = () => {
      W = host.clientWidth || window.innerWidth;
      H = host.clientHeight || window.innerHeight;
      isPortrait = W < H;

      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camZ = (H / 2) / Math.tan(THREE.MathUtils.degToRad(15));
      camera.position.set(0, 0, camZ);
      camera.updateProjectionMatrix();

      const isPhone = W < 768;
      const headerEl = document.querySelector('header.hd');
      const headerH = headerEl ? headerEl.getBoundingClientRect().height : (isPhone ? 70 : 88);
      const sideMargin = isPhone ? 12 : W * 0.035;
      const topOffset = isPhone ? headerH + 8 : headerH + 12;
      const bottomMargin = isPhone ? 12 : 16;

      panelW = Math.max(280, W - sideMargin * 2);
      panelH = Math.max(420, H - topOffset - bottomMargin);
      S = panelW / 1730;

      // Center panel slightly below fixed header
      const centerOffsetY = (bottomMargin - topOffset) / 2;
      pieces.forEach((p) => {
        p.basePos.set(0, centerOffsetY, 0);
      });

      rebuildCellsGeometry(performance.now() / 1000);
      rebuildBackSliver();
    };

    updateLayout();
    window.addEventListener('resize', updateLayout);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => updateLayout()) : null;
    if (resizeObserver) {
      resizeObserver.observe(section);
    }

    const raycaster = new THREE.Raycaster();
    const pointerVec = new THREE.Vector2();
    const planeZ0 = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const intersectPt = new THREE.Vector3();

    const onPointerMove = (e) => {
      const rect = section.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      animStateRef.current.pointerInside = inside;
      if (!inside) {
        animStateRef.current.pointerNorm = null;
        return;
      }

      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      animStateRef.current.ndc = {
        x: (lx / W) * 2 - 1,
        y: -((ly / H) * 2 - 1),
      };

      const nx = Math.max(0, Math.min(1, lx / W));
      const ny = Math.max(0, Math.min(1, ly / H));
      animStateRef.current.pointerNorm = isPortrait ? { x: ny, y: nx } : { x: nx, y: ny };
    };

    const onPointerLeave = () => {
      animStateRef.current.pointerInside = false;
      animStateRef.current.pointerNorm = null;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    animStateRef.current.mode = 'entering';
    animStateRef.current.modeStart = performance.now();

    animStateRef.current.triggerShatterFn = () => {
      if (animStateRef.current.mode === 'shattering' || animStateRef.current.mode === 'shattered') return;
      assignRandomFlyParams();
      animStateRef.current.mode = 'shattering';
      animStateRef.current.modeStart = performance.now();
      setShattered(true);
    };

    animStateRef.current.triggerBackFn = () => {
      if (animStateRef.current.mode === 'reassembling' || animStateRef.current.mode === 'idle') return;
      animStateRef.current.mode = 'reassembling';
      animStateRef.current.modeStart = performance.now();
      setShattered(false);
    };

    let lastTime = performance.now();
    let lastRebuild = 0;
    let tiltRotX = THREE.MathUtils.degToRad(0.6);
    let tiltRotY = THREE.MathUtils.degToRad(-0.9);
    let glowFade = 0;
    let sliverHover = 0;
    let rafId = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;

      if (animStateRef.current.mode !== 'shattered' && now - lastRebuild >= 22) {
        lastRebuild = now;
        rebuildCellsGeometry(timeSec);
      }

      const targetRotY = animStateRef.current.pointerInside
        ? THREE.MathUtils.degToRad(animStateRef.current.ndc.x * 4.5 - 0.9)
        : THREE.MathUtils.degToRad(-0.9);
      const targetRotX = animStateRef.current.pointerInside
        ? THREE.MathUtils.degToRad(-animStateRef.current.ndc.y * 3.5 + 0.6)
        : THREE.MathUtils.degToRad(0.6);

      const tiltAlpha = 1 - Math.exp(-dt / 0.1);
      tiltRotX += (targetRotX - tiltRotX) * tiltAlpha;
      tiltRotY += (targetRotY - tiltRotY) * tiltAlpha;
      blockGroup.rotation.set(tiltRotX, tiltRotY, 0);
      blockGroup.updateMatrixWorld(true);

      let hoveredIdx = -1;
      let pointerWorld = intersectPt.set(0, 0, 0);

      if (animStateRef.current.pointerInside) {
        pointerVec.set(animStateRef.current.ndc.x, animStateRef.current.ndc.y);
        raycaster.setFromCamera(pointerVec, camera);
        raycaster.ray.intersectPlane(planeZ0, pointerWorld);

        if (animStateRef.current.mode === 'idle') {
          const hits = raycaster.intersectObjects(pieces.map((p) => p.glassMesh), false);
          if (hits.length > 0) {
            hoveredIdx = hits[0].object.userData.pieceIndex;
            pointerWorld.copy(hits[0].point);
          }
        }
      }

      const targetGlow = animStateRef.current.pointerInside && animStateRef.current.mode === 'idle' ? 1 : 0;
      glowFade += (targetGlow - glowFade) * (1 - Math.exp(-dt / 0.12));

      const mode = animStateRef.current.mode;
      const elapsed = (now - animStateRef.current.modeStart) / 1000;

      if (mode === 'entering' && elapsed >= 0.72 + 0.15) {
        animStateRef.current.mode = 'idle';
      } else if (mode === 'shattering' && elapsed >= 0.72 + 0.15) {
        animStateRef.current.mode = 'shattered';
      } else if (mode === 'reassembling' && elapsed >= 0.72 + 0.15) {
        animStateRef.current.mode = 'idle';
      }

      const kSpring = 170;
      const cDamp = 19;

      pieces.forEach((p, idx) => {
        const isHovered = idx === hoveredIdx && animStateRef.current.mode === 'idle';
        const targetLift = isHovered ? 42 * S : 0;

        let targetTipX = 0;
        let targetTipY = 0;
        if (isHovered) {
          const dx = Math.max(-1, Math.min(1, pointerWorld.x / (panelW * 0.35)));
          const dy = Math.max(-1, Math.min(1, (pointerWorld.y - p.basePos.y) / (panelH * 0.35)));
          targetTipY = dx * 0.2;
          targetTipX = -dy * 0.2;
        }

        const aLift = kSpring * (targetLift - p.lift) - cDamp * p.liftVel;
        p.liftVel += aLift * dt;
        p.lift += p.liftVel * dt;

        const aTipX = kSpring * (targetTipX - p.tipX) - cDamp * p.tipXVel;
        p.tipXVel += aTipX * dt;
        p.tipX += p.tipXVel * dt;

        const aTipY = kSpring * (targetTipY - p.tipY) - cDamp * p.tipYVel;
        p.tipYVel += aTipY * dt;
        p.tipY += p.tipYVel * dt;

        p.hoverBlend += ((isHovered ? 1 : 0) - p.hoverBlend) * (1 - Math.exp(-dt / 0.12));
        p.mat.iridescence = 0.55 + 0.45 * p.hoverBlend;
        p.mat.envMapIntensity = 1.0 + 0.9 * p.hoverBlend;

        if (p.mat.userData.shaderUniforms) {
          p.mat.userData.shaderUniforms.uPointerWorld.value.copy(pointerWorld);
          p.mat.userData.shaderUniforms.uGlowFade.value = glowFade;
          p.mat.userData.shaderUniforms.uScaleS.value = S;
        }

        let flyT = 0;
        if (mode === 'shattering') {
          const localT = Math.max(0, Math.min(1, (elapsed - p.stagger) / 0.72));
          flyT = easeInCubic(localT);
        } else if (mode === 'shattered') {
          flyT = 1;
        } else if (mode === 'entering' || mode === 'reassembling') {
          const localT = Math.max(0, Math.min(1, (elapsed - p.stagger) / 0.72));
          flyT = 1 - easeOutBack(localT);
        }

        const gravity = -420 * S * flyT * flyT;
        p.pivot.position.set(
          p.basePos.x + p.flyVel.x * flyT,
          p.basePos.y + p.flyVel.y * flyT + gravity,
          p.basePos.z + p.lift + p.flyVel.z * flyT
        );

        p.pivot.rotation.set(p.tipX, p.tipY, 0);
        if (flyT !== 0) {
          p.pivot.rotateOnAxis(p.flyAxis, p.flyAngle * flyT);
        }
        p.pivot.visible = flyT < 0.999;
      });

      const showSliver = mode === 'shattered' || (mode === 'shattering' && elapsed > 0.3);
      sliverGroup.visible = showSliver || (mode === 'reassembling' && elapsed < 0.25);

      if (sliverGroup.visible) {
        let sliverScale = 1;
        if (mode === 'shattering') {
          sliverScale = Math.min(1, (elapsed - 0.3) / 0.35);
        } else if (mode === 'reassembling') {
          sliverScale = Math.max(0, 1 - elapsed / 0.22);
        }
        sliverGroup.scale.setScalar(Math.max(0.001, sliverScale));

        let isSliverHovered = false;
        if (animStateRef.current.pointerInside && mode === 'shattered') {
          pointerVec.set(animStateRef.current.ndc.x, animStateRef.current.ndc.y);
          raycaster.setFromCamera(pointerVec, camera);
          const hits = raycaster.intersectObject(sliverMesh, false);
          isSliverHovered = hits.length > 0;
        }
        sliverHover += ((isSliverHovered ? 1 : 0) - sliverHover) * (1 - Math.exp(-dt / 0.12));

        const wobble = Math.sin(timeSec * Math.PI * 2) * 0.035;
        sliverGroup.rotation.set(
          0.08 + wobble * 0.5 + sliverHover * 0.1,
          -0.16 + wobble - sliverHover * 0.14,
          0
        );
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateLayout);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      pieces.forEach((p) => {
        p.glassMesh.geometry.dispose();
        p.mat.dispose();
      });
      sliverMesh.geometry.dispose();
      sliverMat.dispose();
      envTex.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!hero) return null;

  const currentDynamicWord =
    hero.dynamicWords && hero.dynamicWords.length > 0
      ? hero.dynamicWords[wordIdx % hero.dynamicWords.length]
      : null;

  const videoSrc = encodeURI(hero.heroVideo || '/images/This is what we will be.mp4');
  const videoPoster = hero.heroVideoPoster || '/images/hero-poster.webp';

  return (
    <section className={`gh-hero ${noWebGL ? 'gh-hero--static' : ''}`} ref={sectionRef}>
      {/* WebGL 3D Smoked-Glass Shards Background */}
      {!noWebGL && <div className="gh-canvas-host" ref={canvasHostRef} />}

      {/* Main BER Hero Content & Video Layout (sits cleanly over the smoked-glass shards) */}
      <div className={`container gh-hero-in ${shattered ? 'is-shattered' : ''}`}>
        {/* Left Column: Our BER Services Hero Content */}
        <div className="gh-content">
          {hero.badge && (
            <div className="gh-badge-pill">
              <span className="gh-badge-dot" />
              <span>{hero.badge}</span>
            </div>
          )}

          <h1 className="gh-title">
            {hero.title && <span>{hero.title} </span>}
            {hero.titleSub && <span className="gh-title-sub">{hero.titleSub}</span>}
            {currentDynamicWord && (
              <div className="gh-dynamic-wrap">
                <span
                  key={wordIdx}
                  className="gh-dynamic-word"
                  style={{ color: currentDynamicWord.color || '#16a1ce' }}
                >
                  {currentDynamicWord.text}
                </span>
              </div>
            )}
          </h1>

          {hero.description && <p className="gh-description">{hero.description}</p>}

          {/* Action Buttons */}
          <div className="gh-actions">
            {hero.primaryCta?.text && (
              hero.primaryCta.action === 'url' && hero.primaryCta.url ? (
                <Link to={hero.primaryCta.url} className="gh-btn-primary">
                  <span>{hero.primaryCta.text}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                </Link>
              ) : (
                <button type="button" className="gh-btn-primary" onClick={openModal}>
                  <span>{hero.primaryCta.text}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                </button>
              )
            )}

            {hero.secondaryCta?.text && (
              <button
                type="button"
                className="gh-btn-ghost"
                onClick={() => {
                  if (
                    !hero.secondaryCta.url ||
                    hero.secondaryCta.url.startsWith('#') ||
                    hero.secondaryCta.url === '/services-we-provide'
                  ) {
                    handleScrollToServices();
                  } else {
                    window.location.href = hero.secondaryCta.url;
                  }
                }}
              >
                <span>{hero.secondaryCta.text}</span>
              </button>
            )}

            {!noWebGL && (
              <button type="button" className="gh-btn-shatter" onClick={handleShatter}>
                Watch Reel →
              </button>
            )}
          </div>

          {/* Features Checklist */}
          {hero.features && hero.features.length > 0 && (
            <ul className="gh-feats">
              {hero.features.map((f, idx) => (
                <li key={idx}>
                   {f}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right Column: Our BER Smoked-Glass Video Showcase & Stats */}
        <div className="gh-visual">
          <div className="gh-platform-window">
            <div className="gh-window-bar">
              <div className="gh-window-dots">
                <span className="dot dot--red" />
                <span className="dot dot--yellow" />
                <span className="dot dot--green" />
              </div>
              {hero.windowBadge && <div className="gh-window-badge">{hero.windowBadge}</div>}
              {hero.windowLiveStatus && (
                <div className="gh-window-live">
                  <span className="live-ping" />
                  <span>{hero.windowLiveStatus}</span>
                </div>
              )}
            </div>

            <div className="gh-window-content">
              {hero.heroMediaType !== 'image' ? (
                <div className="gh-video-box">
                  <video
                    ref={videoRef}
                    src={videoSrcReady ? videoSrc : undefined}
                    poster={videoPoster}
                    autoPlay={!isMobile && hero.heroVideoAutoplay !== false}
                    loop={hero.heroVideoLoop !== false}
                    muted={isMuted}
                    playsInline
                    preload={videoSrcReady ? 'metadata' : 'none'}
                    className="gh-showcase-video"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                  <div className="gh-video-overlay-bar">
                    <div className="gh-video-status">
                      <span className="gh-video-dot" />
                      <span>BER Live Reel</span>
                    </div>
                    <div className="gh-video-controls">
                      <button
                        type="button"
                        onClick={togglePlayPause}
                        title={isPlaying ? 'Pause video' : 'Play video'}
                        aria-label={isPlaying ? 'Pause video' : 'Play video'}
                      >
                        {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                      </button>
                      <button
                        type="button"
                        onClick={toggleMute}
                        title={isMuted ? 'Unmute video' : 'Mute video'}
                        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                      >
                        {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      </button>
                    </div>
                  </div>
                </div>
              ) : hero.heroImage ? (
                <div className="gh-image-box">
                  <img
                    src={hero.heroImage}
                    alt={hero.heroImageAlt || hero.title || ''}
                    fetchPriority="high"
                  />
                </div>
              ) : null}

              {hero.stats && hero.stats.length > 0 && (
                <div className="gh-stat-grid">
                  {hero.stats.map((st, i) => (
                    <div key={i} className="gh-stat-box">
                      <div className={`gh-stat-icon icon-${st.color || 'cyan'}`}>{st.icon}</div>
                      <div>
                        <div className="gh-stat-number">{st.value}</div>
                        <div className="gh-stat-name">{st.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Shatter Reveal View (Full-screen Video + 5 Pillars + ← Back Sliver) */}
      <div className={`gh-shatter-view ${shattered ? 'is-visible' : ''}`} aria-hidden={!shattered}>
        <button
          type="button"
          className="gh-back-sliver-btn"
          onClick={handleBack}
          aria-label="Back to hero"
        >
          ← Back
        </button>

        <div className="gh-terms-col">
          <div className="gh-terms-grid">
            <div className="gh-terms-left">
              <h2 className="gh-terms-title">Digital engineering, in five pillars.</h2>

              <div className="gh-terms-list">
                {PILLARS.map((item) => (
                  <p key={item.term} className="gh-term-item">
                    <strong>{item.term}</strong> — {item.desc}
                  </p>
                ))}
              </div>

              <div className="gh-terms-actions">
                <button type="button" className="gh-btn-primary" onClick={openModal}>
                  <span>{hero.primaryCta?.text || 'Get a Free Consultation'}</span>
                </button>
              </div>
            </div>

            <div className="gh-terms-right">
              <div className="gh-video-card">
                <video
                  ref={shatterVideoRef}
                  src={shattered ? videoSrc : undefined}
                  poster={videoPoster}
                  loop
                  muted={isMuted}
                  playsInline
                  preload="metadata"
                  className="gh-video-el"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
                <div className="gh-video-bar">
                  <div className="gh-video-badge">
                    <span className="gh-video-dot" />
                    <span>BER Live Reel</span>
                  </div>
                  <div className="gh-video-ctrls">
                    <button type="button" onClick={togglePlayPause} aria-label={isPlaying ? 'Pause' : 'Play'}>
                      {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                    </button>
                    <button type="button" onClick={toggleMute} aria-label={isMuted ? 'Unmute' : 'Mute'}>
                      {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
