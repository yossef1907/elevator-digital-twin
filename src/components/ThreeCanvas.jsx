import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';

const TOTAL_FLOORS = 10;
const FLOOR_HEIGHT = 3;
const CABIN_SPACING = 5.6;

export const ThreeCanvas = ({ elevatorState, selectedElevator, isFireActive }) => {
  const containerRef = useRef(null);
  const meshesRef = useRef([]);
  const doorsRef = useRef([]);
  const displaysRef = useRef([]);
  const sceneRef = useRef(null);
  const keyLightRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // قياس الأبعاد مع وجود Fallback بحجم الشاشة الكامل لضمان عدم حدوث 0px
    const width = containerRef.current.clientWidth || window.innerWidth;
    const height = containerRef.current.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x111110);
    scene.fog = new THREE.FogExp2(0x111110, 0.012);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(22, 16, 32);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // تنظيف الحاوية قبل الإضافة
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 13.5, 0);
    controls.update();

    // الإضاءة العامة والاتجاهية
    const ambientLight = new THREE.HemisphereLight(0xded5c2, 0x141313, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffe0ae, 1.8);
    keyLight.position.set(20, 35, 20);
    keyLight.castShadow = true;
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    // المواد والخامات المعمارية
    const mats = {
      marble: new THREE.MeshStandardMaterial({ color: 0x4a4842, roughness: 0.3, metalness: 0.1 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x1a1b1c, roughness: 0.4, metalness: 0.3 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xc5a059, roughness: 0.25, metalness: 0.85 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0xe0d6c3, transmission: 0.8, transparent: true, opacity: 0.4, roughness: 0.1, metalness: 0.1 }),
      warm: new THREE.MeshBasicMaterial({ color: 0xffdca4 })
    };

    const createBox = (w, h, d, mat, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      scene.add(mesh);
      return mesh;
    };

    // أرضية الفندق الأساسية
    createBox(26, 0.3, 20, mats.marble, 0, -0.15, 0);

    // بناء الهيكل المعماري (10 طوابق مع الأعمدة النحاسية والإنارة)
    const pillarPositions = [-8.4, -2.8, 2.8, 8.4];
    const cabinCenters = [-5.6, 0, 5.6];

    for (let f = 0; f < TOTAL_FLOORS; f++) {
      const y = f * FLOOR_HEIGHT;
      // أسقف وأرضيات الأدوار
      createBox(24, 0.18, 18, mats.dark, 0, y, -0.4);
      // حواف نحاسية أمومية
      createBox(23, 0.08, 0.25, mats.brass, 0, y + 0.1, 8.2);

      // الأعمدة الهيكلية
      pillarPositions.forEach(x => {
        createBox(0.3, FLOOR_HEIGHT, 16.5, mats.dark, x, y + FLOOR_HEIGHT / 2, 0);
        createBox(0.2, FLOOR_HEIGHT, 0.2, mats.brass, x, y + FLOOR_HEIGHT / 2, 7.5);
      });

      // إضاءة الطوابق الخلفية
      cabinCenters.forEach(x => {
        createBox(4.4, 2.0, 0.05, mats.glass, x, y + 1.4, -8.1);
        const pl = new THREE.PointLight(0xffd596, 0.4, 8);
        pl.position.set(x, y + 1.7, 5.5);
        scene.add(pl);
      });
    }

    // الجدار الخلفي الرئيسي للمبنى
    createBox(24, 31, 0.3, mats.dark, 0, 13.5, -8.3);

    // بناء كابينات المصاعد الزجاجية وشاشات العرض الرقمية
    const meshes = [];
    const doors = [];
    const displays = [];

    const createDisplayCanvas = (text) => {
      const canvas = document.createElement('canvas');
      canvas.width = 256; canvas.height = 80;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#12110f'; ctx.fillRect(0, 0, 256, 80);
      ctx.fillStyle = '#f2d89b'; ctx.font = 'bold 44px monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 40);
      return { canvas, ctx, texture: new THREE.CanvasTexture(canvas) };
    };

    [0xd1a75f, 0x9e8d6b, 0xc89758].forEach((accentColor, i) => {
      const group = new THREE.Group();
      const metalMat = new THREE.MeshStandardMaterial({ color: 0x77694f, metalness: 0.85, roughness: 0.2 });
      const doorMat = new THREE.MeshPhysicalMaterial({ color: accentColor, transmission: 0.6, transparent: true, opacity: 0.75, roughness: 0.1 });

      const addPart = (geo, mat, x, y, z) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        m.castShadow = true;
        group.add(m);
        return m;
      };

      // سقف وأرضية الكابينة
      addPart(new THREE.BoxGeometry(2.7, 0.16, 2.7), metalMat, 0, 0.08, 0);
      addPart(new THREE.BoxGeometry(2.7, 0.16, 2.7), metalMat, 0, 2.5, 0);

      // الجدران الزجاجية البانورامية
      const glassWallGeo = new THREE.BoxGeometry(0.05, 2.26, 2.5);
      addPart(glassWallGeo, mats.glass, -1.3, 1.25, 0);
      addPart(glassWallGeo, mats.glass, 1.3, 1.25, 0);
      addPart(new THREE.BoxGeometry(2.55, 2.26, 0.05), mats.glass, 0, 1.25, -1.3);

      // أبواب المصعد
      const leftDoor = addPart(new THREE.BoxGeometry(1.2, 2.22, 0.06), doorMat, -0.6, 1.25, 1.3);
      const rightDoor = addPart(new THREE.BoxGeometry(1.2, 2.22, 0.06), doorMat, 0.6, 1.25, 1.3);

      // شاشة العرض الرقمية فوق الأبواب
      const displayData = createDisplayCanvas('00');
      addPart(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: displayData.texture }), 0, 2.7, 1.32);

      // الإضاءة الداخلية للكابينة
      const cabinLight = new THREE.PointLight(0xffeba8, 1.2, 7);
      cabinLight.position.set(0, 2.1, 0.2);
      group.add(cabinLight);

      // موضع الكابينة الأفقي
      group.position.set((i - 1) * CABIN_SPACING, 0, 2.4);
      scene.add(group);

      meshes.push(group);
      doors.push({ left: leftDoor, right: rightDoor, isOpen: false });
      displays.push(displayData);
    });

    meshesRef.current = meshes;
    doorsRef.current = doors;
    displaysRef.current = displays;

    // الحلقة التكرارية لـ Render
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // ضبط الحجم عند تغيير حجم الشاشة
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth || window.innerWidth;
      const h = containerRef.current.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, []);

  // ربط حركة المصاعد والشاشات والأبواب بالحالة المباشرة (State)
  useEffect(() => {
    if (!elevatorState || !elevatorState.length) return;

    elevatorState.forEach((el, i) => {
      const group = meshesRef.current[i];
      const door = doorsRef.current[i];
      const displayData = displaysRef.current[i];

      if (!group || !door || !displayData) return;

      const currentFloor = Math.max(0, Math.min(9, Number(el.currentFloor) || 0));
      const targetY = currentFloor * FLOOR_HEIGHT;
      const isMoving = el.status === 'MOVING';

      // تحريك المصعد لولبياً بسلاسة بواسطة GSAP
      gsap.to(group.position, {
        y: targetY,
        duration: 1.0,
        ease: 'power1.inOut',
        overwrite: 'auto'
      });

      // تحديث رقم الدور واتجاه السهم على الشاشة
      const arrow = isMoving ? (el.direction === 'DOWN' ? '↓ ' : '↑ ') : '';
      const floorText = arrow + String(currentFloor).padStart(2, '0');

      displayData.ctx.fillStyle = '#12110f';
      displayData.ctx.fillRect(0, 0, 256, 80);
      displayData.ctx.fillStyle = '#f2d89b';
      displayData.ctx.font = 'bold 44px monospace';
      displayData.ctx.textAlign = 'center';
      displayData.ctx.textBaseline = 'middle';
      displayData.ctx.fillText(floorText, 128, 40);
      displayData.texture.needsUpdate = true;

      // حركة فتح وإغلاق الأبواب تلقائياً
      const shouldDoorsBeOpen = !isMoving && (!el.destinationQueue || el.destinationQueue.length === 0);
      if (shouldDoorsBeOpen && !door.isOpen) {
        gsap.to(door.left.position, { x: -1.55, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(door.right.position, { x: 1.55, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });
        door.isOpen = true;
      } else if (!shouldDoorsBeOpen && door.isOpen) {
        gsap.to(door.left.position, { x: -0.6, duration: 0.5, ease: 'power2.in', overwrite: 'auto' });
        gsap.to(door.right.position, { x: 0.6, duration: 0.5, ease: 'power2.in', overwrite: 'auto' });
        door.isOpen = false;
      }

      // تكبير المصعد المحدد قاطبةً
      const scale = i === selectedElevator ? 1.04 : 1.0;
      group.scale.set(scale, scale, scale);
    });
  }, [elevatorState, selectedElevator]);

  // إضاءة طوارئ الحريق
  useEffect(() => {
    if (sceneRef.current && keyLightRef.current) {
      if (isFireActive) {
        sceneRef.current.background.setHex(0x2b0606);
        keyLightRef.current.color.setHex(0xff2222);
      } else {
        sceneRef.current.background.setHex(0x111110);
        keyLightRef.current.color.setHex(0xffe0ae);
      }
    }
  }, [isFireActive]);

  return <div ref={containerRef} className="absolute inset-0 w-full h-full z-0" />;
};