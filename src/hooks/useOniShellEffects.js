import { useEffect, useRef } from "react";
import gsap from "gsap";
import VanillaTilt from "vanilla-tilt";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/** Sparse constellation: dark dots + thin lines on purple gradient (particles.js 2.x) */
const PARTICLES_CONFIG = {
  particles: {
    number: {
      value: 40,
      density: { enable: true, value_area: 1250 },
    },
    color: { value: "#121018" },
    shape: { type: "circle" },
    opacity: { value: 0.62, random: true },
    size: { value: 2.4, random: true },
    line_linked: {
      enable: true,
      distance: 82,
      color: "#0a0812",
      opacity: 0.34,
      width: 0.7,
      /* Same RGB as `color`. Needed because particles.js runs densityAutoParticles() before it sets
         color_rgb_line; with move.enable false, removeParticles() draws links and crashes without this. */
      color_rgb_line: { r: 10, g: 8, b: 18 },
    },
    move: {
      enable: false,
      speed: 0,
      direction: "none",
      random: false,
      straight: true,
      out_mode: "out",
      bounce: false,
    },
  },
  interactivity: {
    detect_on: "canvas",
    events: {
      onhover: { enable: false, mode: "repulse" },
      onclick: { enable: false, mode: "push" },
      resize: true,
    },
    modes: { repulse: { distance: 80 } },
  },
  retina_detect: true,
};

function lerpRgb(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function rgbToStr(a) {
  return `rgb(${a[0]},${a[1]},${a[2]})`;
}

/**
 * Background / 3D / tilt / nav polish from Script.js — keeps Oni.html shell behavior.
 */
export function useOniShellEffects(visualEffectsOn, songCardRevision) {
  const waveCanvasRef = useRef(null);
  const waveAnimRef = useRef(null);
  const threeCleanupRef = useRef(null);

  useEffect(() => {
    const mountId = "particles-js";

    const run = () => {
      const mount = document.getElementById(mountId);
      if (!mount || typeof window.particlesJS !== "function") return;

      mount.style.width = "100%";
      mount.style.height = "100%";
      mount.style.position = "fixed";
      mount.style.top = "0";
      mount.style.left = "0";
      mount.style.zIndex = "-3";

      /* Never set window.pJS = null — that overwrites particles.js’s constructor and causes "pJS is not a constructor". */
      try {
        window.particlesJS(mountId, PARTICLES_CONFIG);
      } catch (e) {
        console.warn("particles.js init:", e);
      }
    };

    const id = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(id);
      const mount = document.getElementById(mountId);
      mount?.querySelectorAll(".particles-js-canvas-el").forEach((el) => el.remove());
    };
  }, []);

  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas || !visualEffectsOn) {
      if (waveAnimRef.current) {
        cancelAnimationFrame(waveAnimRef.current);
        waveAnimRef.current = null;
      }
      return;
    }
    const wctx = canvas.getContext("2d");
    if (!wctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let currentColors = [
      [0, 170, 255],
      [179, 0, 255],
    ];
    const targetColors = [
      [0, 170, 255],
      [179, 0, 255],
    ];

    const loop = () => {
      const w = canvas.width;
      const h = canvas.height;
      currentColors = [
        lerpRgb(currentColors[0], targetColors[0], 0.02),
        lerpRgb(currentColors[1], targetColors[1], 0.02),
      ];
      wctx.clearRect(0, 0, w, h);
      const grad = wctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, rgbToStr(currentColors[0]));
      grad.addColorStop(1, rgbToStr(currentColors[1]));
      wctx.fillStyle = grad;
      wctx.globalAlpha = 0.05;
      wctx.beginPath();
      wctx.ellipse(w * 0.7, h * 0.25, w * 0.8, h * 0.5, 0, 0, Math.PI * 2);
      wctx.fill();
      wctx.globalAlpha = 0.03;
      wctx.beginPath();
      wctx.ellipse(w * 0.2, h * 0.6, w * 0.6, h * 0.4, 0, 0, Math.PI * 2);
      wctx.fill();
      waveAnimRef.current = requestAnimationFrame(loop);
    };
    waveAnimRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      if (waveAnimRef.current) cancelAnimationFrame(waveAnimRef.current);
    };
  }, [visualEffectsOn]);

  useEffect(() => {
    const container = document.getElementById("headphone-scene");
    if (!container || !visualEffectsOn) {
      if (threeCleanupRef.current) {
        threeCleanupRef.current();
        threeCleanupRef.current = null;
      }
      return;
    }

    let renderer;
    let cancelled = false;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        50,
        container.clientWidth / Math.max(300, container.clientHeight),
        0.1,
        100
      );
      camera.position.set(0, 0, 4);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);

      const ambient = new THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambient);
      const p1 = new THREE.PointLight(0x00c6ff, 1.8, 50);
      p1.position.set(4, 3, 6);
      const p2 = new THREE.PointLight(0xff66cc, 1.2, 50);
      p2.position.set(-4, -2, 6);
      scene.add(p1, p2);
      window.oni3dPointLight = p1;

      const loader = new GLTFLoader();
      let model = null;
      loader.load(
        "/models/headphones.glb",
        (gltf) => {
          if (cancelled) return;
          model = gltf.scene;
          model.scale.set(1.6, 1.6, 1.6);
          model.rotation.y = Math.PI;
          scene.add(model);
          window.oni3dModel = model;
        },
        undefined,
        () => {}
      );

      const onResize = () => {
        const w = container.clientWidth;
        const h = Math.max(300, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", onResize);

      let rot = 0;
      let frame;
      const anim = () => {
        frame = requestAnimationFrame(anim);
        rot += 0.002;
        if (model) {
          model.rotation.y = rot;
          model.position.y = Math.sin(rot * 2) * 0.05;
        }
        renderer.render(scene, camera);
      };
      anim();

      threeCleanupRef.current = () => {
        cancelled = true;
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", onResize);
        if (renderer?.domElement?.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
        renderer?.dispose?.();
        window.oni3dModel = undefined;
        window.oni3dPointLight = undefined;
      };
    } catch (e) {
      console.warn("three.js init:", e);
    }

    return () => {
      if (threeCleanupRef.current) {
        threeCleanupRef.current();
        threeCleanupRef.current = null;
      }
    };
  }, [visualEffectsOn]);

  useEffect(() => {
    const eq = document.querySelectorAll(".holo-eq div");
    if (!eq.length) return;
    const id = setInterval(() => {
      eq.forEach((bar) => {
        bar.style.height = `${20 + Math.random() * 60}px`;
      });
    }, 120);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const buttons = document.querySelectorAll("#bottomNav .nav-btn");
    const cleanups = [];
    buttons.forEach((btn) => {
      const enter = () => {
        try {
          gsap.to(btn, { scale: 1.12, duration: 0.28, ease: "power2.out" });
        } catch {
          /* ignore */
        }
      };
      const leave = () => {
        try {
          gsap.to(btn, { scale: 1, duration: 0.28, ease: "power2.out" });
        } catch {
          /* ignore */
        }
      };
      btn.addEventListener("mouseenter", enter);
      btn.addEventListener("mouseleave", leave);
      cleanups.push(() => {
        btn.removeEventListener("mouseenter", enter);
        btn.removeEventListener("mouseleave", leave);
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll(".song-card, .premium-card");
    if (!els.length) return;
    try {
      VanillaTilt.init(els, {
        max: 10,
        speed: 400,
        glare: true,
        "max-glare": 0.25,
      });
    } catch {
      /* ignore */
    }
    return () => {
      els.forEach((el) => {
        try {
          el.vanillaTilt?.destroy?.();
        } catch {
          /* ignore */
        }
      });
    };
  }, [songCardRevision]);

  return { waveCanvasRef };
}
