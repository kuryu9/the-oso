/**
 * The OSO - Cluster The Hib 3D Interactive Virtual Tour
 * Built with Three.js (r128) & OrbitControls
 * 
 * Specifications:
 * - Luas Tanah: 6 x 12 meter (72 m²)
 * - Tinggi Plafon: 4.0 meter
 * - Facade: the-hib.jpg
 * - Denah: denah-the-hib.png
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

let _initialized = false;


    // Global variables
    let scene, camera, renderer, controls;
    let houseGroup, roofGroup, interiorGroup, dimensionGroup, hotspotGroup, denahMesh;
    let dayLightGroup, nightLightGroup;
    let isNight = false;
    let isRoofCut = false;
    let isDenahMode = false;
    let showDimensions = true;
    let isAutoRotating = false;
    let animFrameId = null;

    // Render scheduling state (see step()/setupVisibilityGating)
    let needsRender = true;
    let renderPixelRatio = 1;
    let frameCount = 0;
    let fpsWindowStart = 0;
    let lastFps = 0;

    // Camera target and position animation
    let cameraTargetPos = null;
    let cameraTargetLookAt = null;
    let isAnimatingCamera = false;
    let roofTargetY = 0;
    let roofTargetOpacity = 1;

    // Textures storage
    const textures = {};

    // DOM Elements
    let container, canvas;

    // Room info data
    const roomData = {
        fasad: {
            name: "Fasad Minimalis Modern (The Hib)",
            size: "Lebar 6.0m • Tinggi Plafon 4.0m",
            desc: "Arsitektur modern tropis dengan kanopi baja hitam kokoh, dinding panel bergaris aksen estetik, jendela lengkung elegan, dan pencahayaan sconce hangat.",
            features: ["Kanopi Baja Hitam", "Pintu Kayu Solid & Portal Granit", "Taman Asri & Lampu Sorot", "Pondasi Strauss Pile 4m"]
        },
        carport: {
            name: "Carport Mobil Full Keramik",
            size: "3.0 × 5.0 Meter (Kapasitas 1 Mobil + Motor)",
            desc: "Area carport sudah terpasang keramik outdoor bermotif aksen granit hitam tahan beban berat, lengkap dengan kanopi pelindung.",
            features: ["Free Kanopi Terpasang", "Keramik Heavy Duty Outdoor", "Lampu Sorot Kanopi", "Stop Kontak Outdoor"]
        },
        tamu: {
            name: "Ruang Tamu & Ruang Keluarga",
            size: "3.0 × 5.5 Meter • Plafon Tinggi 4.0 Meter",
            desc: "Konsep open-space lapang dengan ketinggian plafon 4.0 meter membuat sirkulasi udara sangat sejuk alami tanpa terasa sesak.",
            features: ["Tinggi Plafon 4.0 Meter", "Sirkulasi Cross-Ventilation", "Lantai Granit Mengkilap", "Pencahayaan Downlight Hangat"]
        },
        kamar1: {
            name: "Kamar Tidur Utama (Master Bedroom)",
            size: "3.0 × 3.0 Meter",
            desc: "Kamar tidur utama dengan bukaan jendela tinggi menghadap carport depan untuk pencahayaan alami dan privasi terjaga.",
            features: ["Muat Queen Bed (160x200)", "Jendela Fasad Lengkung", "Stop Kontak AC & Saklar Ganda", "Lemari Built-in Ready"]
        },
        kamar2: {
            name: "Kamar Tidur 2 (Anak / Tamu)",
            size: "3.0 × 2.5 Meter",
            desc: "Kamar tidur fleksibel dengan pemandangan ke arah taman belakang, sangat tenang dan sejuk untuk anak maupun ruang kerja.",
            features: ["Bukaan Jendela ke Taman Belakang", "Muat Single Bed + Meja Belajar", "Instalasi AC Ready", "Plafon Tinggi"]
        },
        toilet: {
            name: "Kamar Mandi Minimalis",
            size: "1.5 × 1.5 Meter",
            desc: "Kamar mandi lengkap dengan sanitari modern, kloset duduk, shower, exhaust fan terpasang, dan dinding keramik anti-lembab.",
            features: ["Free Exhaust Fan", "Kloset Duduk & Hand Shower", "Dinding Keramik Full", "Pintu PVC Premium"]
        },
        dapur: {
            name: "Dapur & Taman Belakang (Service Area)",
            size: "3.0 × 2.5 Meter",
            desc: "Area dapur bersih dan halaman belakang terbuka untuk sirkulasi udara, cuci jemur, serta tempat tandon tanam dan pompa air.",
            features: ["Free Tandon Air Tanam", "Free Pompa Air Otomatis", "Meja Dapur & Kitchen Sink", "Saluran PDAM Siap Pakai"]
        }
    };

    /**
     * Create procedural high-res canvas textures for instant realistic rendering
     */
    function createProceduralTextures() {
        // 1. Carport Tile Texture (beige with dark geometric accent lines matching the-hib.jpg)
        const cpCanvas = document.createElement('canvas');
        cpCanvas.width = 512;
        cpCanvas.height = 512;
        const cpCtx = cpCanvas.getContext('2d');
        cpCtx.fillStyle = '#dfd6c6';
        cpCtx.fillRect(0, 0, 512, 512);
        // Tile grid
        const tileSize = 64;
        cpCtx.strokeStyle = '#b8aa97';
        cpCtx.lineWidth = 2;
        for (let x = 0; x <= 512; x += tileSize) {
            cpCtx.beginPath();
            cpCtx.moveTo(x, 0);
            cpCtx.lineTo(x, 512);
            cpCtx.stroke();
        }
        for (let y = 0; y <= 512; y += tileSize) {
            cpCtx.beginPath();
            cpCtx.moveTo(0, y);
            cpCtx.lineTo(512, y);
            cpCtx.stroke();
        }
        // Dark accent stripes (as seen in the-hib.jpg facade)
        cpCtx.fillStyle = '#26282b';
        cpCtx.fillRect(64, 128, 384, 28);
        cpCtx.fillRect(64, 256, 384, 28);
        cpCtx.fillRect(128, 384, 256, 28);
        textures.carport = new THREE.CanvasTexture(cpCanvas);
        textures.carport.wrapS = THREE.RepeatWrapping;
        textures.carport.wrapT = THREE.RepeatWrapping;
        textures.carport.repeat.set(2, 3);

        // 2. Wall Groove Texture (off-white panels with horizontal grooves)
        const wCanvas = document.createElement('canvas');
        wCanvas.width = 256;
        wCanvas.height = 256;
        const wCtx = wCanvas.getContext('2d');
        wCtx.fillStyle = '#f8f8f6';
        wCtx.fillRect(0, 0, 256, 256);
        wCtx.strokeStyle = '#d5d5ce';
        wCtx.lineWidth = 3;
        for (let y = 32; y < 256; y += 32) {
            wCtx.beginPath();
            wCtx.moveTo(0, y);
            wCtx.lineTo(256, y);
            wCtx.stroke();
        }
        textures.wallGroove = new THREE.CanvasTexture(wCanvas);
        textures.wallGroove.wrapS = THREE.RepeatWrapping;
        textures.wallGroove.wrapT = THREE.RepeatWrapping;
        textures.wallGroove.repeat.set(1, 4);

        // 3. Dark Granite Portal Texture
        const stCanvas = document.createElement('canvas');
        stCanvas.width = 256;
        stCanvas.height = 256;
        const stCtx = stCanvas.getContext('2d');
        stCtx.fillStyle = '#22252a';
        stCtx.fillRect(0, 0, 256, 256);
        // speckled noise
        for (let i = 0; i < 4000; i++) {
            const rx = Math.random() * 256;
            const ry = Math.random() * 256;
            const col = Math.random() > 0.5 ? '#3a3f47' : '#141618';
            stCtx.fillStyle = col;
            stCtx.fillRect(rx, ry, 2, 2);
        }
        textures.stonePortal = new THREE.CanvasTexture(stCanvas);
        textures.stonePortal.wrapS = THREE.RepeatWrapping;
        textures.stonePortal.wrapT = THREE.RepeatWrapping;

        // 4. Teak Wood Slats (for front door)
        const dCanvas = document.createElement('canvas');
        dCanvas.width = 256;
        dCanvas.height = 512;
        const dCtx = dCanvas.getContext('2d');
        dCtx.fillStyle = '#c07b38';
        dCtx.fillRect(0, 0, 256, 512);
        dCtx.strokeStyle = '#704217';
        dCtx.lineWidth = 4;
        for (let x = 20; x < 256; x += 20) {
            dCtx.beginPath();
            dCtx.moveTo(x, 0);
            dCtx.lineTo(x, 512);
            dCtx.stroke();
        }
        textures.woodDoor = new THREE.CanvasTexture(dCanvas);

        // 5. Roof Tile Texture (dark charcoal modern shingles)
        const rfCanvas = document.createElement('canvas');
        rfCanvas.width = 256;
        rfCanvas.height = 256;
        const rfCtx = rfCanvas.getContext('2d');
        rfCtx.fillStyle = '#1c1f24';
        rfCtx.fillRect(0, 0, 256, 256);
        rfCtx.fillStyle = '#282d34';
        for (let y = 0; y < 256; y += 32) {
            rfCtx.fillRect(0, y, 256, 28);
            rfCtx.fillStyle = '#0f1114';
            rfCtx.fillRect(0, y + 28, 256, 4);
            rfCtx.fillStyle = '#282d34';
        }
        for (let y = 0; y < 256; y += 32) {
            const offset = (y / 32) % 2 === 0 ? 0 : 32;
            for (let x = offset; x < 256; x += 64) {
                rfCtx.fillStyle = '#131518';
                rfCtx.fillRect(x, y, 2, 28);
            }
        }
        textures.roof = new THREE.CanvasTexture(rfCanvas);
        textures.roof.wrapS = THREE.RepeatWrapping;
        textures.roof.wrapT = THREE.RepeatWrapping;
        textures.roof.repeat.set(4, 6);

        // 6. Indoor Polished Tiles
        const inCanvas = document.createElement('canvas');
        inCanvas.width = 256;
        inCanvas.height = 256;
        const inCtx = inCanvas.getContext('2d');
        inCtx.fillStyle = '#f3ede4';
        inCtx.fillRect(0, 0, 256, 256);
        inCtx.strokeStyle = '#ded3c5';
        inCtx.lineWidth = 2;
        inCtx.strokeRect(0, 0, 128, 128);
        inCtx.strokeRect(128, 0, 128, 128);
        inCtx.strokeRect(0, 128, 128, 128);
        inCtx.strokeRect(128, 128, 128, 128);
        textures.indoorTile = new THREE.CanvasTexture(inCanvas);
        textures.indoorTile.wrapS = THREE.RepeatWrapping;
        textures.indoorTile.wrapT = THREE.RepeatWrapping;
        textures.indoorTile.repeat.set(4, 8);

        // 7. Grass Texture
        const gCanvas = document.createElement('canvas');
        gCanvas.width = 128;
        gCanvas.height = 128;
        const gCtx = gCanvas.getContext('2d');
        gCtx.fillStyle = '#4c873b';
        gCtx.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 2000; i++) {
            gCtx.fillStyle = Math.random() > 0.5 ? '#3b6f2c' : '#5ba147';
            gCtx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
        }
        textures.grass = new THREE.CanvasTexture(gCanvas);
        textures.grass.wrapS = THREE.RepeatWrapping;
        textures.grass.wrapT = THREE.RepeatWrapping;
        textures.grass.repeat.set(3, 3);
    }

    /**
     * Load image textures from 'img/produk/the-hib/'
     */
    function loadExternalTextures() {
        const loader = new THREE.TextureLoader();
        // Load denah texture for projection mode
        loader.load('/img/produk/the-hib/denah-the-hib.webp', function (texture) {
            textures.denahImage = texture;
            texture.generateMipmaps = true;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            if (denahMesh) {
                denahMesh.material.map = texture;
                denahMesh.material.needsUpdate = true;
            }
        }, undefined, function () {
            // Fallback if path with space has issues
            loader.load('/img/produk/the-hib/denah-the-hib.webp', function (texture) {
                textures.denahImage = texture;
                if (denahMesh) {
                    denahMesh.material.map = texture;
                    denahMesh.material.needsUpdate = true;
                }
            });
        });
    }

    /**
     * Initialize Three.js scene
     */
    function init() {
        if (_initialized) return;
        container = document.getElementById('the-hib-3d-container');
        canvas = document.getElementById('the-hib-3d-canvas');
        if (!container || !canvas) return;

        createProceduralTextures();
        loadExternalTextures();

        // Scene
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0e141f);
        scene.fog = new THREE.FogExp2(0x0e141f, 0.015);

        // Camera
        const aspect = container.clientWidth / container.clientHeight;
        camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 100);
        // Default position: 3/4 isometric perspective facing front-left facade
        camera.position.set(-9.5, 7.5, -13.5);

        // --- Performance tiering -------------------------------------------
        // A phone rendering at DPR 3 with a 2048² soft shadow map and 9 point
        // lights is what makes this tour feel heavy. Detect a weak device up
        // front and drop the expensive settings instead of guessing.
        const isMobile = window.matchMedia('(max-width: 768px)').matches;
        const isLowEnd = isMobile || navigator.hardwareConcurrency <= 4;
        const MAX_DPR = isLowEnd ? 1.25 : Math.min(window.devicePixelRatio, 1.75);

        // Renderer
        renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: !isLowEnd || window.devicePixelRatio < 2,
            alpha: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(MAX_DPR);
        renderPixelRatio = MAX_DPR;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = isLowEnd ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.1;
        scene.userData.isLowEnd = isLowEnd;

        // Controls
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.target.set(0, 1.8, 0.5);
        controls.maxPolarAngle = Math.PI / 2 - 0.04; // Don't clip below ground
        controls.minDistance = 4;
        controls.maxDistance = 32;

        // Create Groups
        houseGroup = new THREE.Group();
        roofGroup = new THREE.Group();
        interiorGroup = new THREE.Group();
        dimensionGroup = new THREE.Group();
        hotspotGroup = new THREE.Group();

        scene.add(houseGroup);
        houseGroup.add(roofGroup);
        houseGroup.add(interiorGroup);
        scene.add(dimensionGroup);
        scene.add(hotspotGroup);

        // Lighting
        setupLighting();

        // Build 3D Models
        buildGroundAndSite();
        buildBuildingStructure();
        buildFacadeAndCanopy();
        buildInteriorFurnishing();
        buildRoof();
        buildDimensionGuides();
        buildHotspots();
        buildDenahPlane();

        // Events
        window.addEventListener('resize', onWindowResize);
        setupInteractionEvents();

        // Hide loader
        const loaderEl = document.getElementById('the-hib-3d-loader');
        if (loaderEl) {
            setTimeout(() => {
                loaderEl.style.opacity = '0';
                setTimeout(() => loaderEl.style.display = 'none', 400);
            }, 300);
        }

        // Animation Loop
        fpsWindowStart = performance.now();
        loop();
        setupVisibilityGating();
        _initialized = true;
    }

    /**
     * Lighting Setup: Day & Night Modes
     */
    function setupLighting() {
        dayLightGroup = new THREE.Group();
        nightLightGroup = new THREE.Group();

        // --- Day Lighting ---
        const dayAmbient = new THREE.AmbientLight(0xd9e5ff, 0.6);
        const dayHemi = new THREE.HemisphereLight(0xfff6e6, 0x334433, 0.4);
        const daySun = new THREE.DirectionalLight(0xfff3db, 1.3);
        daySun.position.set(-12, 18, -14);
        daySun.castShadow = true;
        // Shadow map only needs to resolve the 6x12m lot; 2048² on a phone is
        // wasted fill rate. 1024² is indistinguishable at this framing.
        const shadowRes = scene.userData.isLowEnd ? 1024 : 1536;
        daySun.shadow.mapSize.width = shadowRes;
        daySun.shadow.mapSize.height = shadowRes;
        daySun.shadow.camera.near = 0.5;
        daySun.shadow.camera.far = 50;
        daySun.shadow.camera.left = -12;
        daySun.shadow.camera.right = 12;
        daySun.shadow.camera.top = 12;
        daySun.shadow.camera.bottom = -12;
        daySun.shadow.bias = -0.0004;

        dayLightGroup.add(dayAmbient);
        dayLightGroup.add(dayHemi);
        dayLightGroup.add(daySun);
        scene.add(dayLightGroup);

        // --- Night Lighting & Architectural Spotlights ---
        const nightAmbient = new THREE.AmbientLight(0x18243b, 0.25);
        const nightMoon = new THREE.DirectionalLight(0x406699, 0.25);
        nightMoon.position.set(-10, 16, -10);

        nightLightGroup.add(nightAmbient);
        nightLightGroup.add(nightMoon);

        // Facade Sconces (flanking arched window)
        const sconce1 = new THREE.PointLight(0xff9933, 1.8, 6, 1.8);
        sconce1.position.set(-2.0, 2.2, -0.9);
        const sconce2 = new THREE.PointLight(0xff9933, 1.8, 6, 1.8);
        sconce2.position.set(-0.8, 2.2, -0.9);

        // Porch Sconce
        const sconceDoor = new THREE.PointLight(0xffaa44, 2.0, 6, 1.8);
        sconceDoor.position.set(0.65, 2.4, -2.1);

        // Canopy Downlight
        const canopyLight = new THREE.SpotLight(0xffeedd, 2.2, 8, Math.PI / 3, 0.5);
        canopyLight.position.set(-1.4, 3.2, -3.5);
        canopyLight.target.position.set(-1.4, 0, -3.5);
        nightLightGroup.add(canopyLight.target);

        // Garden Glow
        const gardenLight = new THREE.PointLight(0x77ee99, 1.2, 4);
        gardenLight.position.set(2.0, 0.6, -3.8);

        // Interior Lights (Living Room 4m Plafon Downlight)
        const livingLight = new THREE.PointLight(0xffe6b8, 1.6, 9);
        livingLight.position.set(1.5, 3.7, 1.0);

        // Master Bedroom Lamp
        const bed1Light = new THREE.PointLight(0xffc585, 1.3, 6);
        bed1Light.position.set(-1.5, 2.2, 0.5);

        // Bedroom 2 Lamp
        const bed2Light = new THREE.PointLight(0xffc585, 1.3, 6);
        bed2Light.position.set(-1.5, 2.2, 4.5);

        // Kitchen light
        const kitchenLight = new THREE.PointLight(0xffeedd, 1.3, 6);
        kitchenLight.position.set(1.5, 3.5, 4.5);

        nightLightGroup.add(sconce1);
        nightLightGroup.add(sconce2);
        nightLightGroup.add(sconceDoor);
        nightLightGroup.add(canopyLight);
        nightLightGroup.add(gardenLight);
        nightLightGroup.add(livingLight);
        nightLightGroup.add(bed1Light);
        nightLightGroup.add(bed2Light);
        nightLightGroup.add(kitchenLight);

        // Interior lamps only ever need to light an enclosed room, but nine
        // simultaneous point lights are the single largest per-pixel cost in
        // the scene. On weak GPUs keep only the three that are visible from
        // outside (sconces + porch + canopy); the interior ones still render
        // as emissive fixtures but stop contributing lighting.
        if (scene.userData.isLowEnd) {
            [livingLight, bed1Light, bed2Light, kitchenLight, gardenLight]
                .forEach((l) => { l.visible = false; });
        }

        scene.add(nightLightGroup);
        nightLightGroup.visible = false;
    }

    /**
     * Build Ground, Lot Boundary (6x12m), Curb, and Street
     */
    function buildGroundAndSite() {
        // Base ground / street plane
        const baseGeo = new THREE.PlaneGeometry(30, 30);
        const baseMat = new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.9 });
        const baseMesh = new THREE.Mesh(baseGeo, baseMat);
        baseMesh.rotation.x = -Math.PI / 2;
        baseMesh.position.y = -0.05;
        baseMesh.receiveShadow = true;
        scene.add(baseMesh);

        // Asphalt street in front (Z: -12 to -6)
        const streetGeo = new THREE.PlaneGeometry(16, 5);
        const streetMat = new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.85 });
        const street = new THREE.Mesh(streetGeo, streetMat);
        street.rotation.x = -Math.PI / 2;
        street.position.set(0, -0.02, -8.5);
        street.receiveShadow = true;
        scene.add(street);

        // Street curbs
        const curbGeo = new THREE.BoxGeometry(16, 0.15, 0.25);
        const curbMat = new THREE.MeshStandardMaterial({ color: 0x777c85, roughness: 0.7 });
        const curb = new THREE.Mesh(curbGeo, curbMat);
        curb.position.set(0, 0.05, -6.1);
        curb.castShadow = true;
        curb.receiveShadow = true;
        scene.add(curb);

        // House Lot Slab: Exactly 6m width × 12m length (X: -3 to +3, Z: -6 to +6)
        const lotGeo = new THREE.BoxGeometry(6.0, 0.1, 12.0);
        const lotMat = new THREE.MeshStandardMaterial({ color: 0xe2ded4, roughness: 0.6 });
        const lot = new THREE.Mesh(lotGeo, lotMat);
        lot.position.set(0, 0.02, 0);
        lot.receiveShadow = true;
        houseGroup.add(lot);

        // Lot perimeter boundary line marker (subtle golden glow)
        const edges = new THREE.EdgesGeometry(lotGeo);
        const lineMat = new THREE.LineBasicMaterial({ color: 0xd4930a, linewidth: 2 });
        const boundaryLine = new THREE.LineSegments(edges, lineMat);
        boundaryLine.position.copy(lot.position);
        houseGroup.add(boundaryLine);

        // Carport Tiled Floor (X: -3.0 to +0.3, Z: -6.0 to -1.0)
        const cpGeo = new THREE.PlaneGeometry(3.3, 5.0);
        const cpMat = new THREE.MeshStandardMaterial({
            map: textures.carport,
            roughness: 0.5,
            metalness: 0.05
        });
        const cpFloor = new THREE.Mesh(cpGeo, cpMat);
        cpFloor.rotation.x = -Math.PI / 2;
        cpFloor.position.set(-1.35, 0.075, -3.5);
        cpFloor.receiveShadow = true;
        houseGroup.add(cpFloor);

        // Front Garden Green Lawn & Planter (X: 0.3 to 3.0, Z: -6.0 to -2.0)
        const gardenGeo = new THREE.PlaneGeometry(2.7, 4.0);
        const gardenMat = new THREE.MeshStandardMaterial({
            map: textures.grass,
            roughness: 0.8
        });
        const gardenFloor = new THREE.Mesh(gardenGeo, gardenMat);
        gardenFloor.rotation.x = -Math.PI / 2;
        gardenFloor.position.set(1.65, 0.075, -4.0);
        gardenFloor.receiveShadow = true;
        houseGroup.add(gardenFloor);

        // Planter box wall (white border matching facade)
        const planterBorderGeo = new THREE.BoxGeometry(2.5, 0.25, 0.15);
        const planterMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 });
        const pBorderFront = new THREE.Mesh(planterBorderGeo, planterMat);
        pBorderFront.position.set(1.65, 0.18, -5.85);
        pBorderFront.castShadow = true;
        houseGroup.add(pBorderFront);

        // Garden shrubs and flowers
        createGardenFoliage();

        // Indoor Floor (Z: -2.0 to +6.0, X: -3.0 to +3.0)
        const inFloorGeo = new THREE.PlaneGeometry(6.0, 8.0);
        const inFloorMat = new THREE.MeshStandardMaterial({
            map: textures.indoorTile,
            roughness: 0.35,
            metalness: 0.05
        });
        const inFloor = new THREE.Mesh(inFloorGeo, inFloorMat);
        inFloor.rotation.x = -Math.PI / 2;
        inFloor.position.set(0, 0.08, 2.0);
        inFloor.receiveShadow = true;
        houseGroup.add(inFloor);
    }

    /**
     * Create Garden Foliage (hedges, round boxwood shrubs, flower dots)
     */
    function createGardenFoliage() {
        const shrubGeo = new THREE.SphereGeometry(0.32, 8, 8);
        const shrubMat1 = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.9 });
        const shrubMat2 = new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.9 });
        const flowerMat = new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.8 });

        const shrubPositions = [
            [2.3, 0.28, -5.4],
            [1.8, 0.28, -5.4],
            [1.3, 0.26, -5.4],
            [2.4, 0.25, -4.6],
            [2.5, 0.26, -3.8],
            [2.4, 0.24, -3.0],
            [1.4, 0.22, -4.6]
        ];

        shrubPositions.forEach((pos, idx) => {
            const mat = idx % 2 === 0 ? shrubMat1 : shrubMat2;
            const shrub = new THREE.Mesh(shrubGeo, mat);
            shrub.scale.set(1, 0.8, 1);
            shrub.position.set(pos[0], pos[1], pos[2]);
            shrub.castShadow = true;
            shrub.receiveShadow = true;
            houseGroup.add(shrub);
        });

        // Small colorful flower clusters
        const flowerGeo = new THREE.SphereGeometry(0.08, 6, 6);
        for (let i = 0; i < 8; i++) {
            const fl = new THREE.Mesh(flowerGeo, flowerMat);
            fl.position.set(1.5 + Math.random() * 0.9, 0.38, -5.2 + Math.random() * 2.0);
            houseGroup.add(fl);
        }
    }

    /**
     * Build Main Walls Structure with exactly 4.0m Ceiling Height
     */
    function buildBuildingStructure() {
        const wallMat = new THREE.MeshStandardMaterial({ color: 0xf3f2ee, roughness: 0.65 });
        const wallMatGroove = new THREE.MeshStandardMaterial({
            map: textures.wallGroove,
            color: 0xffffff,
            roughness: 0.55
        });

        const CEIL_H = 4.0; // 4.0 Meter Ceiling Height

        // 1. Left boundary exterior wall (X = -3.0, Z: -1.0 to 6.0)
        const leftWallGeo = new THREE.BoxGeometry(0.15, CEIL_H, 7.0);
        const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
        leftWall.position.set(-2.925, CEIL_H / 2, 2.5);
        leftWall.castShadow = true;
        leftWall.receiveShadow = true;
        interiorGroup.add(leftWall);

        // Low fence wall beside carport (X = -3.0, Z: -6.0 to -1.0, Height: 1.2m)
        const leftFenceGeo = new THREE.BoxGeometry(0.15, 1.2, 5.0);
        const leftFence = new THREE.Mesh(leftFenceGeo, wallMat);
        leftFence.position.set(-2.925, 0.6, -3.5);
        leftFence.castShadow = true;
        houseGroup.add(leftFence);

        // 2. Right boundary exterior wall (X = +3.0, Z: -2.0 to 6.0)
        const rightWallGeo = new THREE.BoxGeometry(0.15, CEIL_H, 8.0);
        const rightWall = new THREE.Mesh(rightWallGeo, wallMat);
        rightWall.position.set(2.925, CEIL_H / 2, 2.0);
        rightWall.castShadow = true;
        rightWall.receiveShadow = true;
        interiorGroup.add(rightWall);

        // Low right fence along garden (X = +3.0, Z: -6.0 to -2.0, Height: 0.9m)
        const rightFenceGeo = new THREE.BoxGeometry(0.15, 0.9, 4.0);
        const rightFence = new THREE.Mesh(rightFenceGeo, wallMat);
        rightFence.position.set(2.925, 0.45, -4.0);
        rightFence.castShadow = true;
        houseGroup.add(rightFence);

        // 3. Back exterior wall (Z = 6.0, X: -3.0 to +3.0)
        const backWallGeo = new THREE.BoxGeometry(6.0, CEIL_H, 0.15);
        const backWall = new THREE.Mesh(backWallGeo, wallMat);
        backWall.position.set(0, CEIL_H / 2, 5.925);
        backWall.castShadow = true;
        backWall.receiveShadow = true;
        interiorGroup.add(backWall);

        // 4. Front Wall behind Carport (Bedroom 1 Front Wall: Z = -1.0, X: -3.0 to 0.0)
        // With cutout for tall arched French window
        const frontBedWallLGeo = new THREE.BoxGeometry(1.0, CEIL_H, 0.15);
        const frontBedWallL = new THREE.Mesh(frontBedWallLGeo, wallMatGroove);
        frontBedWallL.position.set(-2.45, CEIL_H / 2, -1.0);
        frontBedWallL.castShadow = true;
        interiorGroup.add(frontBedWallL);

        const frontBedWallRGeo = new THREE.BoxGeometry(0.9, CEIL_H, 0.15);
        const frontBedWallR = new THREE.Mesh(frontBedWallRGeo, wallMatGroove);
        frontBedWallR.position.set(-0.45, CEIL_H / 2, -1.0);
        frontBedWallR.castShadow = true;
        interiorGroup.add(frontBedWallR);

        // Upper lintel above window (reaching 4.0m height)
        const frontBedLintelGeo = new THREE.BoxGeometry(1.1, 1.2, 0.15);
        const frontBedLintel = new THREE.Mesh(frontBedLintelGeo, wallMatGroove);
        frontBedLintel.position.set(-1.4, 3.4, -1.0);
        frontBedLintel.castShadow = true;
        interiorGroup.add(frontBedLintel);

        // Lower sill below window
        const frontBedSillGeo = new THREE.BoxGeometry(1.1, 0.4, 0.15);
        const frontBedSill = new THREE.Mesh(frontBedSillGeo, wallMatGroove);
        frontBedSill.position.set(-1.4, 0.2, -1.0);
        frontBedSill.castShadow = true;
        interiorGroup.add(frontBedSill);

        // 5. Front Recessed Entrance Wall (Z = -2.0, X: 0.0 to 3.0)
        // Main entrance door wall
        const frontDoorWallL = new THREE.Mesh(new THREE.BoxGeometry(0.6, CEIL_H, 0.15), wallMat);
        frontDoorWallL.position.set(0.3, CEIL_H / 2, -2.0);
        interiorGroup.add(frontDoorWallL);

        const frontDoorWallR = new THREE.Mesh(new THREE.BoxGeometry(1.3, CEIL_H, 0.15), wallMat);
        frontDoorWallR.position.set(2.25, CEIL_H / 2, -2.0);
        interiorGroup.add(frontDoorWallR);

        const frontDoorLintel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.15), wallMat);
        frontDoorLintel.position.set(1.15, 3.3, -2.0);
        interiorGroup.add(frontDoorLintel);

        // Step-back connecting wall between Bedroom front (Z = -1.0) and Entrance (Z = -2.0)
        const stepWallGeo = new THREE.BoxGeometry(0.15, CEIL_H, 1.0);
        const stepWall = new THREE.Mesh(stepWallGeo, wallMat);
        stepWall.position.set(0.0, CEIL_H / 2, -1.5);
        stepWall.castShadow = true;
        interiorGroup.add(stepWall);

        // --- Interior Partition Walls (Ceiling Height 4.0m) ---
        // Longitudinal spine wall separating Left Rooms (Bedrooms/Bath) from Right (Living/Dining)
        // X = 0.0, Z: -1.0 to +3.5 (with doorways to bedrooms)
        const spineWall1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, CEIL_H, 1.2), wallMat);
        spineWall1.position.set(0.0, CEIL_H / 2, -0.4);
        interiorGroup.add(spineWall1);

        const spineWall2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, CEIL_H, 1.2), wallMat);
        spineWall2.position.set(0.0, CEIL_H / 2, 1.7);
        interiorGroup.add(spineWall2);

        // Transverse wall separating Master Bedroom from Bathroom (Z = +2.0, X: -3.0 to 0.0)
        const bed1BathWall = new THREE.Mesh(new THREE.BoxGeometry(3.0, CEIL_H, 0.12), wallMat);
        bed1BathWall.position.set(-1.5, CEIL_H / 2, 2.0);
        bed1BathWall.castShadow = true;
        interiorGroup.add(bed1BathWall);

        // Transverse wall separating Bathroom from Bedroom 2 (Z = +3.5, X: -3.0 to 0.0)
        const bathBed2Wall = new THREE.Mesh(new THREE.BoxGeometry(3.0, CEIL_H, 0.12), wallMat);
        bathBed2Wall.position.set(-1.5, CEIL_H / 2, 3.5);
        bathBed2Wall.castShadow = true;
        interiorGroup.add(bathBed2Wall);

        // Bathroom front wall with doorway (X = -1.3, Z: 2.0 to 3.5)
        const bathWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, CEIL_H, 0.6), wallMat);
        bathWall.position.set(-1.3, CEIL_H / 2, 2.3);
        interiorGroup.add(bathWall);

        // Rear partition separating Living Room from Kitchen & Backyard (Z = +3.5, X: 0.0 to 3.0)
        // Open concept archway with 4m height
        const kitchenWallL = new THREE.Mesh(new THREE.BoxGeometry(0.6, CEIL_H, 0.12), wallMat);
        kitchenWallL.position.set(0.3, CEIL_H / 2, 3.5);
        interiorGroup.add(kitchenWallL);

        const kitchenWallR = new THREE.Mesh(new THREE.BoxGeometry(0.6, CEIL_H, 0.12), wallMat);
        kitchenWallR.position.set(2.6, CEIL_H / 2, 3.5);
        interiorGroup.add(kitchenWallR);

        const kitchenArchLintel = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 0.12), wallMat);
        kitchenArchLintel.position.set(1.5, 3.5, 3.5);
        interiorGroup.add(kitchenArchLintel);
    }

    /**
     * Build Facade Details: Canopy, Door, Arched Window, Sconces, Chairs (matching the-hib.jpg)
     */
    function buildFacadeAndCanopy() {
        const darkMetalMat = new THREE.MeshStandardMaterial({
            color: 0x161719,
            metalness: 0.8,
            roughness: 0.25
        });

        // --- 1. Canopy (Kanopi Baja Hitam Modern) ---
        // 2 Front vertical square pillars (Height: 3.2m)
        const pillarGeo = new THREE.BoxGeometry(0.16, 3.2, 0.16);
        const pillar1 = new THREE.Mesh(pillarGeo, darkMetalMat);
        pillar1.position.set(-2.8, 1.6, -5.8);
        pillar1.castShadow = true;
        houseGroup.add(pillar1);

        const pillar2 = new THREE.Mesh(pillarGeo, darkMetalMat);
        pillar2.position.set(0.2, 1.6, -5.8);
        pillar2.castShadow = true;
        houseGroup.add(pillar2);

        // Front horizontal beam
        const frontBeamGeo = new THREE.BoxGeometry(3.2, 0.16, 0.16);
        const frontBeam = new THREE.Mesh(frontBeamGeo, darkMetalMat);
        frontBeam.position.set(-1.3, 3.2, -5.8);
        frontBeam.castShadow = true;
        houseGroup.add(frontBeam);

        // 2 Side longitudinal beams connecting pillars to house wall
        const sideBeamGeo = new THREE.BoxGeometry(0.16, 0.16, 4.8);
        const sideBeamL = new THREE.Mesh(sideBeamGeo, darkMetalMat);
        sideBeamL.position.set(-2.8, 3.2, -3.4);
        sideBeamL.castShadow = true;
        houseGroup.add(sideBeamL);

        const sideBeamR = new THREE.Mesh(sideBeamGeo, darkMetalMat);
        sideBeamR.position.set(0.2, 3.2, -3.4);
        sideBeamR.castShadow = true;
        houseGroup.add(sideBeamR);

        // Cross pergola slats
        const slatGeo = new THREE.BoxGeometry(2.9, 0.08, 0.1);
        for (let z = -5.2; z <= -1.4; z += 0.8) {
            const slat = new THREE.Mesh(slatGeo, darkMetalMat);
            slat.position.set(-1.3, 3.24, z);
            slat.castShadow = true;
            houseGroup.add(slat);
        }

        // Translucent frosted glass canopy roof panel
        const canopyRoofGeo = new THREE.PlaneGeometry(3.0, 4.8);
        const canopyRoofMat = new THREE.MeshStandardMaterial({
            color: 0x99bbcc,
            transparent: true,
            opacity: 0.45,
            roughness: 0.1,
            metalness: 0.1
        });
        const canopyRoof = new THREE.Mesh(canopyRoofGeo, canopyRoofMat);
        canopyRoof.rotation.x = Math.PI / 2 + 0.02; // slight slope
        canopyRoof.position.set(-1.3, 3.32, -3.4);
        houseGroup.add(canopyRoof);

        // --- 2. Entrance Portal & Wood Door (as seen in the-hib.jpg) ---
        // Raised entrance steps (2 dark stone steps)
        const step1Geo = new THREE.BoxGeometry(1.6, 0.15, 0.8);
        const stepMat = new THREE.MeshStandardMaterial({
            map: textures.stonePortal,
            roughness: 0.4
        });
        const step1 = new THREE.Mesh(step1Geo, stepMat);
        step1.position.set(1.15, 0.08, -2.4);
        step1.castShadow = true;
        step1.receiveShadow = true;
        houseGroup.add(step1);

        const step2Geo = new THREE.BoxGeometry(1.4, 0.15, 0.5);
        const step2 = new THREE.Mesh(step2Geo, stepMat);
        step2.position.set(1.15, 0.22, -2.1);
        step2.castShadow = true;
        step2.receiveShadow = true;
        houseGroup.add(step2);

        // Dark Granite Portal Surround
        const portalSurroundGeo = new THREE.BoxGeometry(1.3, 2.7, 0.25);
        const portalSurround = new THREE.Mesh(portalSurroundGeo, stepMat);
        portalSurround.position.set(1.15, 1.35, -2.05);
        portalSurround.castShadow = true;
        houseGroup.add(portalSurround);

        // Teak Wood Door with vertical slats
        const doorGeo = new THREE.BoxGeometry(0.9, 2.3, 0.08);
        const doorMat = new THREE.MeshStandardMaterial({
            map: textures.woodDoor,
            roughness: 0.4
        });
        const door = new THREE.Mesh(doorGeo, doorMat);
        door.position.set(1.15, 1.25, -2.0);
        door.castShadow = true;
        houseGroup.add(door);

        // Modern black vertical long handle
        const handleGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.7, 8);
        const handle = new THREE.Mesh(handleGeo, darkMetalMat);
        handle.position.set(0.8, 1.25, -1.94);
        houseGroup.add(handle);

        // --- 3. Arched French Window on Bedroom 1 Front Wall ---
        const winFrameGeo = new THREE.BoxGeometry(0.95, 2.2, 0.08);
        const winFrame = new THREE.Mesh(winFrameGeo, darkMetalMat);
        winFrame.position.set(-1.4, 1.5, -0.98);
        houseGroup.add(winFrame);

        // Window Glass with mullions
        const glassGeo = new THREE.PlaneGeometry(0.85, 2.1);
        const glassMat = new THREE.MeshStandardMaterial({
            color: 0x88aacc,
            transparent: true,
            opacity: 0.5,
            roughness: 0.1
        });
        const winGlass = new THREE.Mesh(glassGeo, glassMat);
        winGlass.position.set(-1.4, 1.5, -0.93);
        houseGroup.add(winGlass);

        // Arched top decorative frame
        const archGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.08, 16, 1, false, 0, Math.PI);
        const archMesh = new THREE.Mesh(archGeo, darkMetalMat);
        archMesh.rotation.z = Math.PI / 2;
        archMesh.rotation.y = Math.PI / 2;
        archMesh.position.set(-1.4, 2.6, -0.98);
        houseGroup.add(archMesh);

        // Sconce lamps on wall flanking window
        createWallSconce(-2.0, 2.2, -0.92);
        createWallSconce(-0.8, 2.2, -0.92);

        // Porch Sconce beside entrance door
        createWallSconce(0.65, 2.4, -2.02);

        // --- 4. Carport Terrace Furniture (Chairs & Table from the-hib.jpg) ---
        createPatioFurniture(-1.9, -1.5);
        createPatioFurniture(-0.9, -1.5);
        // Small round coffee table between chairs
        const tableGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.4, 16);
        const tableMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.3 });
        const table = new THREE.Mesh(tableGeo, tableMat);
        table.position.set(-1.4, 0.25, -1.5);
        table.castShadow = true;
        houseGroup.add(table);

        // --- 5. Modern Stylized White SUV Parked in Carport ---
        createCarportCar();
    }

    /**
     * Create decorative outdoor sconce lamp
     */
    function createWallSconce(x, y, z) {
        const sconceGroup = new THREE.Group();
        const baseGeo = new THREE.BoxGeometry(0.06, 0.22, 0.04);
        const baseMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.2 });
        const base = new THREE.Mesh(baseGeo, baseMat);

        const bulbGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8);
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffbb66 });
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.z = 0.03;

        sconceGroup.add(base);
        sconceGroup.add(bulb);
        sconceGroup.position.set(x, y, z);
        houseGroup.add(sconceGroup);
    }

    /**
     * Create stylish minimalist patio chair
     */
    function createPatioFurniture(x, z) {
        const chairGroup = new THREE.Group();
        const frameMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8 });
        const cushionMat = new THREE.MeshStandardMaterial({ color: 0xa87144, roughness: 0.7 });

        // Seat cushion
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.45), cushionMat);
        seat.position.y = 0.35;
        seat.castShadow = true;
        chairGroup.add(seat);

        // Curved backrest
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.05), cushionMat);
        back.position.set(0, 0.55, 0.2);
        back.castShadow = true;
        chairGroup.add(back);

        // Thin wire legs
        const legGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.35, 6);
        const offsets = [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]];
        offsets.forEach(([ox, oz]) => {
            const leg = new THREE.Mesh(legGeo, frameMat);
            leg.position.set(ox, 0.175, oz);
            chairGroup.add(leg);
        });

        chairGroup.position.set(x, 0.05, z);
        houseGroup.add(chairGroup);
    }

    /**
     * Create Stylized Modern SUV parked in carport
     */
    function createCarportCar() {
        const car = new THREE.Group();
        const carPaintMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.15,
            metalness: 0.2
        });
        const glassMat = new THREE.MeshStandardMaterial({
            color: 0x111622,
            roughness: 0.1,
            metalness: 0.9
        });
        const darkTireMat = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.8
        });

        // Lower body
        const bodyGeo = new THREE.BoxGeometry(1.65, 0.65, 3.8);
        const body = new THREE.Mesh(bodyGeo, carPaintMat);
        body.position.y = 0.55;
        body.castShadow = true;
        body.receiveShadow = true;
        car.add(body);

        // Cabin / Glass greenhouse
        const cabinGeo = new THREE.BoxGeometry(1.45, 0.55, 2.2);
        const cabin = new THREE.Mesh(cabinGeo, glassMat);
        cabin.position.set(0, 1.05, 0.2);
        cabin.castShadow = true;
        car.add(cabin);

        // Roof
        const roofGeo = new THREE.BoxGeometry(1.4, 0.06, 2.1);
        const carRoof = new THREE.Mesh(roofGeo, carPaintMat);
        carRoof.position.set(0, 1.34, 0.2);
        car.add(carRoof);

        // 4 Wheels
        const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16);
        wheelGeo.rotateZ(Math.PI / 2);
        const wheelPositions = [
            [-0.82, 0.3, -1.2],
            [0.82, 0.3, -1.2],
            [-0.82, 0.3, 1.2],
            [0.82, 0.3, 1.2]
        ];
        wheelPositions.forEach(([wx, wy, wz]) => {
            const wheel = new THREE.Mesh(wheelGeo, darkTireMat);
            wheel.position.set(wx, wy, wz);
            wheel.castShadow = true;
            car.add(wheel);
        });

        // Headlights & Taillights
        const hlMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const tlMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
        const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.05), hlMat);
        hl1.position.set(-0.55, 0.65, -1.9);
        const hl2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.05), hlMat);
        hl2.position.set(0.55, 0.65, -1.9);
        const tl1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.05), tlMat);
        tl1.position.set(-0.55, 0.65, 1.9);
        const tl2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.05), tlMat);
        tl2.position.set(0.55, 0.65, 1.9);
        car.add(hl1, hl2, tl1, tl2);

        // Position car inside carport (X = -1.4, Z = -3.6)
        car.position.set(-1.4, 0, -3.7);
        houseGroup.add(car);
    }

    /**
     * Build Detailed Interior Furniture matching denah-the-hib.png
     */
    function buildInteriorFurnishing() {
        const darkMetalMat = new THREE.MeshStandardMaterial({
            color: 0x161719,
            metalness: 0.8,
            roughness: 0.25
        });
        const glassMat = new THREE.MeshStandardMaterial({
            color: 0x88aacc,
            transparent: true,
            opacity: 0.55,
            roughness: 0.1
        });

        // --- 1. Ruang Tamu & Makan (X: 0 to 3, Z: -2 to 3.5, Plafon 4.0m) ---
        // Curved modern blue sofa (iconic feature from denah-the-hib.png)
        const sofaGroup = new THREE.Group();
        const blueSofaMat = new THREE.MeshStandardMaterial({ color: 0x1e4976, roughness: 0.6 });

        const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 0.7), blueSofaMat);
        sofaSeat.position.set(0, 0.25, 0);
        sofaSeat.castShadow = true;
        sofaGroup.add(sofaSeat);

        const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.2), blueSofaMat);
        sofaBack.position.set(0, 0.55, 0.3);
        sofaBack.castShadow = true;
        sofaGroup.add(sofaBack);

        // Curved chaise corner
        const chaise = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.8), blueSofaMat);
        chaise.position.set(-0.55, 0.25, -0.6);
        chaise.castShadow = true;
        sofaGroup.add(chaise);

        sofaGroup.position.set(1.4, 0.08, -0.6);
        interiorGroup.add(sofaGroup);

        // Living Room Coffee table & Rug
        const rugMat = new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.9 });
        const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), rugMat);
        rug.rotation.x = -Math.PI / 2;
        rug.position.set(1.4, 0.085, -0.6);
        interiorGroup.add(rug);

        const tableMat = new THREE.MeshStandardMaterial({ color: 0x2b2015, roughness: 0.4 });
        const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.5), tableMat);
        coffeeTable.position.set(1.4, 0.22, -0.6);
        coffeeTable.castShadow = true;
        interiorGroup.add(coffeeTable);

        // TV Credenza on right wall
        const credenza = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 1.8), tableMat);
        credenza.position.set(2.7, 0.3, -0.6);
        credenza.castShadow = true;
        interiorGroup.add(credenza);

        // Wall mounted TV
        const tvMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.2 });
        const tv = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 1.2), tvMat);
        tv.position.set(2.85, 1.4, -0.6);
        interiorGroup.add(tv);

        // 4-Seater Dining Table (Z: 1.2 to 2.2)
        const diningGroup = new THREE.Group();
        const dTableTop = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.8), tableMat);
        dTableTop.position.set(0, 0.72, 0);
        dTableTop.castShadow = true;
        diningGroup.add(dTableTop);

        // 4 Legs
        const dLegGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8);
        const dOffsets = [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]];
        dOffsets.forEach(([dx, dz]) => {
            const leg = new THREE.Mesh(dLegGeo, tableMat);
            leg.position.set(dx, 0.35, dz);
            diningGroup.add(leg);
        });

        // 4 Chairs
        const chairMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.5 });
        const chairGeo = new THREE.BoxGeometry(0.35, 0.45, 0.35);
        const cOffsets = [[0, -0.6], [0, 0.6], [-0.75, 0], [0.75, 0]];
        cOffsets.forEach(([cx, cz]) => {
            const c = new THREE.Mesh(chairGeo, chairMat);
            c.position.set(cx, 0.35, cz);
            c.castShadow = true;
            diningGroup.add(c);
        });

        diningGroup.position.set(1.5, 0.08, 1.8);
        interiorGroup.add(diningGroup);

        // Ceiling Chandelier hanging from 4.0m ceiling!
        const chandelierMat = new THREE.MeshStandardMaterial({ color: 0xd4930a, metalness: 0.9, roughness: 0.2 });
        const wireGeo = new THREE.CylinderGeometry(0.01, 0.01, 1.2, 6);
        const wire = new THREE.Mesh(wireGeo, chandelierMat);
        wire.position.set(1.5, 3.4, -0.6);
        const ringGeo = new THREE.TorusGeometry(0.3, 0.03, 8, 24);
        const ring = new THREE.Mesh(ringGeo, chandelierMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(1.5, 2.8, -0.6);
        interiorGroup.add(wire, ring);

        // --- 2. Kamar Tidur Utama (X: -3 to 0, Z: -1 to 2) ---
        const bedGroup = new THREE.Group();
        const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.6 });
        const sheetMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.8 });
        const pillowMat = new THREE.MeshStandardMaterial({ color: 0x334466, roughness: 0.8 });

        // Bed frame & mattress (Queen: 1.6 x 2.0m)
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.25, 2.05), woodMat);
        frame.position.y = 0.2;
        frame.castShadow = true;
        bedGroup.add(frame);

        const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 2.0), sheetMat);
        mattress.position.y = 0.45;
        mattress.castShadow = true;
        bedGroup.add(mattress);

        // Headboard
        const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 0.1), woodMat);
        headboard.position.set(0, 0.6, -1.02);
        headboard.castShadow = true;
        bedGroup.add(headboard);

        // 2 Pillows
        const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.4), pillowMat);
        pillow1.position.set(-0.45, 0.65, -0.75);
        const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.4), pillowMat);
        pillow2.position.set(0.45, 0.65, -0.75);
        bedGroup.add(pillow1, pillow2);

        // Nightstands
        const nightstandGeo = new THREE.BoxGeometry(0.4, 0.45, 0.4);
        const ns1 = new THREE.Mesh(nightstandGeo, woodMat);
        ns1.position.set(-1.15, 0.25, -0.85);
        const ns2 = new THREE.Mesh(nightstandGeo, woodMat);
        ns2.position.set(1.15, 0.25, -0.85);
        bedGroup.add(ns1, ns2);

        bedGroup.position.set(-1.5, 0.08, 0.5);
        interiorGroup.add(bedGroup);

        // Built-in Wardrobe along back wall of bedroom 1
        const wardrobeMat = new THREE.MeshStandardMaterial({ color: 0xdedede, roughness: 0.4 });
        const wardrobe1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.55), wardrobeMat);
        wardrobe1.position.set(-2.2, 1.28, 1.65);
        wardrobe1.castShadow = true;
        interiorGroup.add(wardrobe1);

        // --- 3. Kamar Mandi (X: -3 to -1.3, Z: 2 to 3.5) ---
        const toiletMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
        // Toilet commode
        const toiletBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.55), toiletMat);
        toiletBase.position.set(-2.6, 0.29, 2.5);
        toiletBase.castShadow = true;
        const toiletTank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.4, 0.2), toiletMat);
        toiletTank.position.set(-2.6, 0.6, 2.2);
        interiorGroup.add(toiletBase, toiletTank);

        // Vanity sink & mirror
        const vanity = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.4), woodMat);
        vanity.position.set(-1.6, 0.45, 2.3);
        const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.7), new THREE.MeshStandardMaterial({ color: 0xaaccff, metalness: 0.9, roughness: 0.1 }));
        mirror.position.set(-1.6, 1.25, 2.07);
        interiorGroup.add(vanity, mirror);

        // Glass shower divider
        const showerGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.0), glassMat);
        showerGlass.rotation.y = Math.PI / 2;
        showerGlass.position.set(-2.1, 1.08, 3.0);
        interiorGroup.add(showerGlass);

        // --- 4. Kamar Tidur 2 (X: -3 to 0, Z: 3.5 to 6.0) ---
        const bed2Group = new THREE.Group();
        const bed2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 1.9), sheetMat);
        bed2.position.set(-2.2, 0.3, 4.8);
        bed2.castShadow = true;
        interiorGroup.add(bed2);

        // Study desk & chair
        const desk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.75, 0.5), woodMat);
        desk.position.set(-0.8, 0.45, 5.65);
        desk.castShadow = true;
        interiorGroup.add(desk);

        const laptop = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.22), darkMetalMat);
        laptop.position.set(-0.8, 0.84, 5.65);
        interiorGroup.add(laptop);

        // --- 5. Dapur & Taman Belakang (X: 0 to 3, Z: 3.5 to 6.0) ---
        // Kitchen Counter (L-Shape)
        const kitchenCounter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 0.6), woodMat);
        kitchenCounter.position.set(1.0, 0.5, 3.9);
        kitchenCounter.castShadow = true;
        interiorGroup.add(kitchenCounter);

        // Stainless Sink & Cooktop
        const sink = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.4), darkMetalMat);
        sink.position.set(0.6, 0.93, 3.9);
        const stove = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.4), darkMetalMat);
        stove.position.set(1.4, 0.93, 3.9);
        interiorGroup.add(sink, stove);

        // Backyard open patio / lawn
        const backyardLawn = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.8), new THREE.MeshStandardMaterial({ map: textures.grass, roughness: 0.9 }));
        backyardLawn.rotation.x = -Math.PI / 2;
        backyardLawn.position.set(1.5, 0.082, 5.0);
        interiorGroup.add(backyardLawn);

        // Bonus Extra Utility: Tandon Air Tanam & Pompa Air
        const tandonGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.15, 16);
        const tandonMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.3 });
        const tandon = new THREE.Mesh(tandonGeo, tandonMat);
        tandon.position.set(2.5, 0.12, 5.4);
        tandon.castShadow = true;
        interiorGroup.add(tandon);

        const pumpGeo = new THREE.BoxGeometry(0.2, 0.25, 0.2);
        const pumpMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.6 });
        const pump = new THREE.Mesh(pumpGeo, pumpMat);
        pump.position.set(2.5, 0.2, 4.6);
        pump.castShadow = true;
        interiorGroup.add(pump);
    }

    /**
     * Build Modern Pitched Gable Roof matching the-hib.jpg
     */
    function buildRoof() {
        // ------------------------------------------------------------------
        // ROOF GEOMETRY CONTRACT
        // Every roof element below is derived from the SAME profile so the
        // slopes, gable walls and ridge can never drift apart (the previous
        // version placed two independently rotated planes, which is what made
        // the roof look broken from most camera angles).
        //
        //   Building envelope : X -3.0 .. +3.0, Z -2.0 .. +6.0, ceiling 4.0m
        //   Ridge             : X 0.65, Y 5.85, running along Z
        //   Overhang          : 0.5m on the two slopes, 0.2m front/back
        // ------------------------------------------------------------------
        const CEIL_H = 4.0;
        const RIDGE_X = 0.65;
        const RIDGE_Y = 5.85;
        const EAVE_X_L = -3.5;   // left wall -3.0 minus 0.5 overhang
        const EAVE_X_R = 3.5;    // right wall +3.0 plus 0.5 overhang
        const EAVE_Y = 3.82;     // eave sits just below the 4.0m ceiling line
        const ROOF_Z_START = -2.2;
        const ROOF_Z_END = 6.2;
        const ROOF_LEN = ROOF_Z_END - ROOF_Z_START;

        const roofMat = new THREE.MeshStandardMaterial({
            map: textures.roof,
            roughness: 0.72,
            metalness: 0.08,
            side: THREE.DoubleSide
        });
        const fasciaMat = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.45, metalness: 0.3 });
        const soffitMat = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.8 });

        // --- 1. Roof prism: gable profile extruded along Z ---
        // A single closed profile = correct silhouette from every angle,
        // plus a solid soffit underneath instead of an open hollow shell.
        const profile = new THREE.Shape();
        profile.moveTo(EAVE_X_L, EAVE_Y);
        profile.lineTo(RIDGE_X, RIDGE_Y);
        profile.lineTo(EAVE_X_R, EAVE_Y);
        profile.lineTo(EAVE_X_R, EAVE_Y - 0.14);   // eave thickness
        profile.lineTo(RIDGE_X, RIDGE_Y - 0.16);   // ridge thickness
        profile.lineTo(EAVE_X_L, EAVE_Y - 0.14);
        profile.closePath();

        const roofGeo = new THREE.ExtrudeGeometry(profile, {
            depth: ROOF_LEN,
            bevelEnabled: false,
            curveSegments: 1
        });
        // Shape is in XY, extrudes along +Z: shift so it starts at ROOF_Z_START
        roofGeo.translate(0, 0, ROOF_Z_START);

        // Tile texture must run along the slope, not through the thickness
        const uvAttr = roofGeo.attributes.uv;
        const posAttr = roofGeo.attributes.position;
        for (let i = 0; i < uvAttr.count; i++) {
            uvAttr.setXY(i, posAttr.getZ(i) * 0.55, posAttr.getY(i) * 0.85);
        }
        uvAttr.needsUpdate = true;

        const roofPrism = new THREE.Mesh(roofGeo, roofMat);
        roofPrism.castShadow = true;
        roofPrism.receiveShadow = true;
        roofGroup.add(roofPrism);

        // --- 2. Gable end walls (sopi-sopi), flush inside the roof panels ---
        const gableShape = new THREE.Shape();
        gableShape.moveTo(-3.0, CEIL_H - 0.02);
        gableShape.lineTo(RIDGE_X, RIDGE_Y - 0.1);
        gableShape.lineTo(3.0, CEIL_H - 0.02);
        gableShape.closePath();

        const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
            depth: 0.14,
            bevelEnabled: false,
            curveSegments: 1
        });
        const gableMat = new THREE.MeshStandardMaterial({ color: 0xecebe6, roughness: 0.8 });

        const frontGable = new THREE.Mesh(gableGeo, gableMat);
        frontGable.position.set(0, 0, ROOF_Z_START + 0.03);
        frontGable.castShadow = true;
        frontGable.receiveShadow = true;
        roofGroup.add(frontGable);

        const backGable = new THREE.Mesh(gableGeo, gableMat);
        backGable.position.set(0, 0, ROOF_Z_END - 0.17);
        backGable.castShadow = true;
        roofGroup.add(backGable);

        // --- 3. Ridge cap (nok) — must sit exactly on the ridge line ---
        const ridgeLen = ROOF_LEN + 0.06;
        const ridgeGeo = new THREE.CylinderGeometry(0.1, 0.1, ridgeLen, 12, 1, false, 0, Math.PI);
        ridgeGeo.rotateZ(Math.PI / 2);
        ridgeGeo.rotateY(Math.PI / 2);
        const ridge = new THREE.Mesh(ridgeGeo, fasciaMat);
        ridge.position.set(RIDGE_X, RIDGE_Y + 0.02, (ROOF_Z_START + ROOF_Z_END) / 2);
        ridge.castShadow = true;
        roofGroup.add(ridge);

        // --- 4. Fascia boards (lisplank) follow the real eave line ---
        const leftRun = Math.hypot(RIDGE_X - EAVE_X_L, RIDGE_Y - EAVE_Y);
        const rightRun = Math.hypot(EAVE_X_R - RIDGE_X, RIDGE_Y - EAVE_Y);
        const leftAngle = Math.atan2(RIDGE_Y - EAVE_Y, RIDGE_X - EAVE_X_L);
        const rightAngle = Math.atan2(RIDGE_Y - EAVE_Y, EAVE_X_R - RIDGE_X);

        // Eave fascia along the left and right edges (running along Z)
        const fasciaLG = new THREE.BoxGeometry(0.07, 0.26, ROOF_LEN);
        const fasciaL = new THREE.Mesh(fasciaLG, fasciaMat);
        fasciaL.position.set(EAVE_X_L, EAVE_Y - 0.07, (ROOF_Z_START + ROOF_Z_END) / 2);
        fasciaL.castShadow = true;
        roofGroup.add(fasciaL);

        const fasciaR = new THREE.Mesh(fasciaLG, fasciaMat);
        fasciaR.position.set(EAVE_X_R, EAVE_Y - 0.07, (ROOF_Z_START + ROOF_Z_END) / 2);
        fasciaR.castShadow = true;
        roofGroup.add(fasciaR);

        // Raking fascia along the front and back gable edges
        [-1, 1].forEach((dir) => {
            const zPos = dir < 0 ? ROOF_Z_START - 0.02 : ROOF_Z_END + 0.02;

            const rakeL = new THREE.Mesh(new THREE.BoxGeometry(leftRun, 0.26, 0.07), fasciaMat);
            rakeL.position.set((EAVE_X_L + RIDGE_X) / 2, (EAVE_Y + RIDGE_Y) / 2 - 0.07, zPos);
            rakeL.rotation.z = leftAngle;
            rakeL.castShadow = true;
            roofGroup.add(rakeL);

            const rakeR = new THREE.Mesh(new THREE.BoxGeometry(rightRun, 0.26, 0.07), fasciaMat);
            rakeR.position.set((EAVE_X_R + RIDGE_X) / 2, (EAVE_Y + RIDGE_Y) / 2 - 0.07, zPos);
            rakeR.rotation.z = -rightAngle;
            rakeR.castShadow = true;
            roofGroup.add(rakeR);
        });

        // --- 5. Flat roof over the rear service area (Z 3.5 .. 6.0, right side) ---
        // Matches the denah where kitchen/backyard has its own lower roof.
        const flatRoof = new THREE.Mesh(
            new THREE.BoxGeometry(1.4, 0.16, 2.5),
            soffitMat
        );
        flatRoof.position.set(2.3, EAVE_Y - 0.12, 4.75);
        flatRoof.castShadow = true;
        flatRoof.receiveShadow = true;
        roofGroup.add(flatRoof);

        // --- 6. Carport slab under the pergola (gate + porch canopy) ---
        const porchSlab = new THREE.Mesh(
            new THREE.BoxGeometry(3.3, 0.14, 0.9),
            soffitMat
        );
        porchSlab.position.set(-1.3, 3.42, -1.55);
        porchSlab.castShadow = true;
        roofGroup.add(porchSlab);
    }

    /**
     * Build 3D Architectural Measurement Dimension Guides (6x12m and 4m Plafon)
     */
    function buildDimensionGuides() {
        const lineMat = new THREE.LineBasicMaterial({ color: 0xd4930a, linewidth: 3 });

        // 1. Width Dimension Bar: Front Width 6.00 Meter
        const wPoints = [
            new THREE.Vector3(-3.0, 0.15, -6.4),
            new THREE.Vector3(3.0, 0.15, -6.4)
        ];
        const wLineGeo = new THREE.BufferGeometry().setFromPoints(wPoints);
        const wLine = new THREE.Line(wLineGeo, lineMat);
        dimensionGroup.add(wLine);

        // End ticks
        const tick1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-3.0, 0.15, -6.2), new THREE.Vector3(-3.0, 0.15, -6.6)
        ]), lineMat);
        const tick2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(3.0, 0.15, -6.2), new THREE.Vector3(3.0, 0.15, -6.6)
        ]), lineMat);
        dimensionGroup.add(tick1, tick2);

        // 2. Length Dimension Bar: Side Depth 12.00 Meter
        const lPoints = [
            new THREE.Vector3(-3.4, 0.15, -6.0),
            new THREE.Vector3(-3.4, 0.15, 6.0)
        ];
        const lLineGeo = new THREE.BufferGeometry().setFromPoints(lPoints);
        const lLine = new THREE.Line(lLineGeo, lineMat);
        dimensionGroup.add(lLine);

        const tick3 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-3.2, 0.15, -6.0), new THREE.Vector3(-3.6, 0.15, -6.0)
        ]), lineMat);
        const tick4 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-3.2, 0.15, 6.0), new THREE.Vector3(-3.6, 0.15, 6.0)
        ]), lineMat);
        dimensionGroup.add(tick3, tick4);

        // 3. Height Dimension Bar: Ceiling 4.00 Meter!
        const hPoints = [
            new THREE.Vector3(3.3, 0.05, -2.0),
            new THREE.Vector3(3.3, 4.05, -2.0)
        ];
        const hLineGeo = new THREE.BufferGeometry().setFromPoints(hPoints);
        const hLine = new THREE.Line(hLineGeo, new THREE.LineBasicMaterial({ color: 0x10b981, linewidth: 3 }));
        dimensionGroup.add(hLine);

        const tick5 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(3.1, 0.05, -2.0), new THREE.Vector3(3.5, 0.05, -2.0)
        ]), lineMat);
        const tick6 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(3.1, 4.05, -2.0), new THREE.Vector3(3.5, 4.05, -2.0)
        ]), lineMat);
        dimensionGroup.add(tick5, tick6);

        // Text Sprites for Dimensions
        const spriteWidth = createTextSprite("↔ Lebar: 6.00 Meter", "#d4930a", 0.6);
        spriteWidth.position.set(0, 0.4, -6.5);
        dimensionGroup.add(spriteWidth);

        const spriteLength = createTextSprite("↕ Panjang: 12.00 Meter (Lt. 72m²)", "#d4930a", 0.6);
        spriteLength.position.set(-3.7, 0.4, 0);
        dimensionGroup.add(spriteLength);

        const spriteHeight = createTextSprite("⭐ Tinggi Plafon: 4.00 Meter", "#10b981", 0.7);
        spriteHeight.position.set(3.8, 2.0, -2.0);
        dimensionGroup.add(spriteHeight);
    }

    /**
     * Create Canvas-backed 3D Text Sprite
     */
    function createTextSprite(text, color, scale = 0.5) {
        const sCanvas = document.createElement('canvas');
        sCanvas.width = 512;
        sCanvas.height = 128;
        const sCtx = sCanvas.getContext('2d');

        sCtx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        sCtx.roundRect(8, 8, 496, 112, 20);
        sCtx.fill();

        sCtx.lineWidth = 4;
        sCtx.strokeStyle = color;
        sCtx.roundRect(8, 8, 496, 112, 20);
        sCtx.stroke();

        sCtx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
        sCtx.fillStyle = '#ffffff';
        sCtx.textAlign = 'center';
        sCtx.textBaseline = 'middle';
        sCtx.fillText(text, 256, 64);

        const texture = new THREE.CanvasTexture(sCanvas);
        const spriteMat = new THREE.SpriteMaterial({ map: texture, depthTest: false, depthWrite: false });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(scale * 3.6, scale * 0.9, 1);
        return sprite;
    }

    /**
     * Build Interactive Room Hotspots / Clickable Pins
     */
    function buildHotspots() {
        const pinDefs = [
            { key: 'fasad', label: '🏠 Fasad Depan', pos: [-1.4, 2.5, -4.5] },
            { key: 'carport', label: '🚗 Carport 3x5m', pos: [-1.4, 1.2, -3.5] },
            { key: 'tamu', label: '🛋️ R. Tamu (Plafon 4m)', pos: [1.5, 2.0, -0.2] },
            { key: 'kamar1', label: '🛏️ Kamar Utama', pos: [-1.5, 2.0, 0.5] },
            { key: 'kamar2', label: '🛏️ Kamar Tidur 2', pos: [-1.5, 2.0, 4.8] },
            { key: 'toilet', label: '🚿 Kamar Mandi', pos: [-2.1, 1.8, 2.75] },
            { key: 'dapur', label: '🍳 Dapur & Taman', pos: [1.5, 1.8, 4.8] }
        ];

        pinDefs.forEach(def => {
            const pinSprite = createPinSprite(def.label);
            pinSprite.position.set(def.pos[0], def.pos[1], def.pos[2]);
            pinSprite.userData = { roomKey: def.key };
            hotspotGroup.add(pinSprite);
        });
    }

    /**
     * Create floating pin sprite
     */
    function createPinSprite(labelText) {
        const pCanvas = document.createElement('canvas');
        pCanvas.width = 320;
        pCanvas.height = 96;
        const pCtx = pCanvas.getContext('2d');

        // Background pill
        pCtx.fillStyle = 'rgba(5, 150, 105, 0.95)';
        pCtx.roundRect(8, 8, 304, 80, 24);
        pCtx.fill();

        pCtx.lineWidth = 3;
        pCtx.strokeStyle = '#34d399';
        pCtx.roundRect(8, 8, 304, 80, 24);
        pCtx.stroke();

        pCtx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
        pCtx.fillStyle = '#ffffff';
        pCtx.textAlign = 'center';
        pCtx.textBaseline = 'middle';
        pCtx.fillText(labelText, 160, 48);

        const tex = new THREE.CanvasTexture(pCanvas);
        const spriteMat = new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(1.8, 0.55, 1);
        return sprite;
    }

    /**
     * Build Floor Plan Projection Mesh for Mode Denah
     */
    function buildDenahPlane() {
        const denahGeo = new THREE.PlaneGeometry(6.0, 12.0);
        const denahMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.95,
            side: THREE.DoubleSide
        });
        denahMesh = new THREE.Mesh(denahGeo, denahMat);
        denahMesh.rotation.x = -Math.PI / 2;
        denahMesh.position.set(0, 0.12, 0);
        denahMesh.visible = false;
        houseGroup.add(denahMesh);
    }

    /**
     * Setup Event Listeners for UI buttons
     */
    function setupInteractionEvents() {
        // Mode Buttons
        const btnFasad = document.getElementById('btn-mode-fasad');
        const btnInterior = document.getElementById('btn-mode-interior');
        const btnDenah = document.getElementById('btn-mode-denah');

        if (btnFasad) {
            btnFasad.addEventListener('click', () => setViewMode('fasad'));
        }
        if (btnInterior) {
            btnInterior.addEventListener('click', () => setViewMode('interior'));
        }
        if (btnDenah) {
            btnDenah.addEventListener('click', () => setViewMode('denah'));
        }

        // Action Toggles
        const btnDayNight = document.getElementById('btn-toggle-daynight');
        if (btnDayNight) {
            btnDayNight.addEventListener('click', toggleDayNight);
        }

        const btnDimensi = document.getElementById('btn-toggle-dimensi');
        if (btnDimensi) {
            btnDimensi.addEventListener('click', toggleDimensions);
        }

        const btnRotate = document.getElementById('btn-toggle-rotate');
        if (btnRotate) {
            btnRotate.addEventListener('click', toggleAutoRotate);
        }

        const btnReset = document.getElementById('btn-reset-cam');
        if (btnReset) {
            btnReset.addEventListener('click', resetCamera);
        }

        const btnFullscreen = document.getElementById('btn-fullscreen');
        if (btnFullscreen) {
            btnFullscreen.addEventListener('click', toggleFullscreen);
        }

        // Camera Preset dropdown/chips
        const presetButtons = document.querySelectorAll('[data-cam-preset]');
        presetButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const preset = btn.getAttribute('data-cam-preset');
                goToCameraPreset(preset);
            });
        });

        // Click on 3D Canvas / Raycasting for Hotspots
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();

        canvas.addEventListener('pointerdown', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = ((e.clientX - rect.left) / canvas.clientWidth) * 2 - 1;
            mouse.y = -((e.clientY - rect.top) / canvas.clientHeight) * 2 + 1;

            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObjects(hotspotGroup.children);
            if (intersects.length > 0) {
                const roomKey = intersects[0].object.userData.roomKey;
                if (roomKey) {
                    goToCameraPreset(roomKey);
                }
            }
        });
    }

    /**
     * Switch View Mode: 'fasad', 'interior' (cutaway), or 'denah'
     */
    function setViewMode(mode) {
        // Update active button state
        document.querySelectorAll('.hib-mode-btn').forEach(b => {
            b.classList.remove('active', 'bg-emerald-600', 'text-white', 'shadow-lg');
            b.classList.add('bg-slate-800/80', 'text-gray-300');
        });

        const activeBtn = document.getElementById('btn-mode-' + mode);
        if (activeBtn) {
            activeBtn.classList.add('active', 'bg-emerald-600', 'text-white', 'shadow-lg');
            activeBtn.classList.remove('bg-slate-800/80', 'text-gray-300');
        }

        if (mode === 'fasad') {
            isRoofCut = false;
            isDenahMode = false;
            roofTargetY = 0;
            roofTargetOpacity = 1;
            roofGroup.visible = true;
            if (denahMesh) denahMesh.visible = false;
            updateRoomInfo('fasad');
            goToCameraPreset('fasad');
        } else if (mode === 'interior') {
            isRoofCut = true;
            isDenahMode = false;
            roofTargetY = 9.0; // Lift roof up
            roofTargetOpacity = 0;
            if (denahMesh) denahMesh.visible = false;
            updateRoomInfo('tamu');
            goToCameraPreset('interior');
        } else if (mode === 'denah') {
            isRoofCut = true;
            isDenahMode = true;
            roofTargetY = 12.0;
            roofTargetOpacity = 0;
            roofGroup.visible = false;
            if (denahMesh) denahMesh.visible = true;
            updateRoomInfo('denah');
            goToCameraPreset('top');
        }
    }

    /**
     * Camera Presets Positions and LookAts
     */
    function goToCameraPreset(preset) {
        let targetPos, targetLookAt;

        switch (preset) {
            case 'fasad':
            case 'depan':
                targetPos = new THREE.Vector3(-0.5, 3.5, -13.5);
                targetLookAt = new THREE.Vector3(-0.5, 2.0, -1.0);
                updateRoomInfo('fasad');
                break;
            case 'carport':
                targetPos = new THREE.Vector3(-3.5, 2.6, -7.8);
                targetLookAt = new THREE.Vector3(-1.4, 1.2, -3.2);
                updateRoomInfo('carport');
                break;
            case 'tamu':
            case 'living':
                if (!isRoofCut) setViewMode('interior');
                targetPos = new THREE.Vector3(2.8, 6.0, -3.8);
                targetLookAt = new THREE.Vector3(1.5, 1.5, 0.5);
                updateRoomInfo('tamu');
                break;
            case 'kamar1':
                if (!isRoofCut) setViewMode('interior');
                targetPos = new THREE.Vector3(-2.8, 5.5, -2.5);
                targetLookAt = new THREE.Vector3(-1.5, 1.2, 0.5);
                updateRoomInfo('kamar1');
                break;
            case 'kamar2':
                if (!isRoofCut) setViewMode('interior');
                targetPos = new THREE.Vector3(-3.0, 5.5, 2.2);
                targetLookAt = new THREE.Vector3(-1.5, 1.2, 4.8);
                updateRoomInfo('kamar2');
                break;
            case 'toilet':
                if (!isRoofCut) setViewMode('interior');
                targetPos = new THREE.Vector3(-2.5, 4.5, 1.2);
                targetLookAt = new THREE.Vector3(-2.1, 1.0, 2.75);
                updateRoomInfo('toilet');
                break;
            case 'dapur':
                if (!isRoofCut) setViewMode('interior');
                targetPos = new THREE.Vector3(3.2, 5.5, 2.5);
                targetLookAt = new THREE.Vector3(1.5, 1.2, 4.8);
                updateRoomInfo('dapur');
                break;
            case 'interior':
                targetPos = new THREE.Vector3(-7.5, 8.5, -8.5);
                targetLookAt = new THREE.Vector3(0, 1.5, 1.5);
                break;
            case 'top':
                targetPos = new THREE.Vector3(0, 18.0, 0.1);
                targetLookAt = new THREE.Vector3(0, 0, 0);
                break;
            default:
                targetPos = new THREE.Vector3(-9.5, 7.5, -13.5);
                targetLookAt = new THREE.Vector3(0, 1.8, 0.5);
                break;
        }

        animateCameraTo(targetPos, targetLookAt);
    }

    /**
     * Smooth Camera Animation Lerp
     */
    function animateCameraTo(pos, lookAt) {
        cameraTargetPos = pos.clone();
        cameraTargetLookAt = lookAt.clone();
        isAnimatingCamera = true;
    }

    /**
     * Day & Night Mode Toggle
     */
    function toggleDayNight() {
        isNight = !isNight;
        const btn = document.getElementById('btn-toggle-daynight');

        if (isNight) {
            dayLightGroup.visible = false;
            nightLightGroup.visible = true;
            scene.background = new THREE.Color(0x060911);
            scene.fog.color = new THREE.Color(0x060911);
            if (btn) btn.innerHTML = '☀️ Siang';
        } else {
            dayLightGroup.visible = true;
            nightLightGroup.visible = false;
            scene.background = new THREE.Color(0x0e141f);
            scene.fog.color = new THREE.Color(0x0e141f);
            if (btn) btn.innerHTML = '🌙 Malam';
        }
        needsRender = true;
    }

    /**
     * Dimensions Guide Toggle
     */
    function toggleDimensions() {
        showDimensions = !showDimensions;
        dimensionGroup.visible = showDimensions;
        const btn = document.getElementById('btn-toggle-dimensi');
        if (btn) {
            btn.classList.toggle('text-emerald-400', showDimensions);
            btn.classList.toggle('text-gray-400', !showDimensions);
        }
        needsRender = true;
    }

    /**
     * Auto Rotate Toggle
     */
    function toggleAutoRotate() {
        isAutoRotating = !isAutoRotating;
        controls.autoRotate = isAutoRotating;
        controls.autoRotateSpeed = 1.2;
        const btn = document.getElementById('btn-toggle-rotate');
        if (btn) {
            btn.classList.toggle('bg-emerald-600', isAutoRotating);
            btn.classList.toggle('text-white', isAutoRotating);
        }
    }

    /**
     * Reset Camera to Initial View
     */
    function resetCamera() {
        setViewMode('fasad');
        animateCameraTo(new THREE.Vector3(-9.5, 7.5, -13.5), new THREE.Vector3(0, 1.8, 0.5));
    }

    /**
     * Fullscreen Toggle
     */
    function toggleFullscreen() {
        const elem = document.getElementById('the-hib-3d-box');
        if (!elem) return;

        if (!document.fullscreenElement) {
            if (elem.requestFullscreen) {
                elem.requestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }

    /**
     * Update Room Information Box
     */
    function updateRoomInfo(key) {
        const titleEl = document.getElementById('hib-room-title');
        const sizeEl = document.getElementById('hib-room-size');
        const descEl = document.getElementById('hib-room-desc');
        const featsEl = document.getElementById('hib-room-features');

        if (!titleEl) return;

        const data = roomData[key] || roomData.fasad;
        titleEl.textContent = data.name;
        if (sizeEl) sizeEl.textContent = data.size;
        if (descEl) descEl.textContent = data.desc;

        if (featsEl) {
            featsEl.innerHTML = data.features.map(f =>
                `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-950/70 text-emerald-300 border border-emerald-800/60">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>${f}
                </span>`
            ).join('');
        }
    }

    /**
     * Handle Resize
     */
    function onWindowResize() {
        if (!container || !renderer || !camera) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.setPixelRatio(renderPixelRatio);
        needsRender = true;
    }

    /**
     * Pause the loop whenever the canvas leaves the viewport.
     * Without this the tour keeps burning GPU while the visitor reads the
     * sections below it — the main reason the page felt heavy on laptops.
     */
    function setupVisibilityGating() {
        if (!('IntersectionObserver' in window)) return;
        const io = new IntersectionObserver((entries) => {
            const visible = entries[0].isIntersecting;
            if (visible && animFrameId === null) {
                resizeRenderer();
                needsRender = true;
                loop();
            } else if (!visible && animFrameId !== null) {
                cancelAnimationFrame(animFrameId);
                animFrameId = null;
            }
        }, { rootMargin: '150px' });
        io.observe(container);
    }

    function resizeRenderer() {
        if (!renderer || !container) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w === 0 || h === 0) return;
        const current = renderer.getSize(new THREE.Vector2());
        if (current.x !== w || current.y !== h) {
            renderer.setSize(w, h);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        }
    }

    /**
     * Main Render Loop
     * Skips work when nothing changed (no camera motion, no animation) and
     * when the tab is hidden, so idle frames cost nothing.
     */
    function loop() {
        if (animFrameId !== null) return;
        animFrameId = requestAnimationFrame(step);
    }

    function step() {
        animFrameId = null;

        // Tab in background: stop entirely
        if (document.hidden) return;

        let dirty = needsRender;
        needsRender = false;

        // Smooth camera transition
        if (isAnimatingCamera && cameraTargetPos && cameraTargetLookAt) {
            camera.position.lerp(cameraTargetPos, 0.06);
            controls.target.lerp(cameraTargetLookAt, 0.06);

            if (camera.position.distanceTo(cameraTargetPos) < 0.08 &&
                controls.target.distanceTo(cameraTargetLookAt) < 0.08) {
                isAnimatingCamera = false;
            }
            dirty = true;
        }

        // Smooth roof lift animation
        if (roofGroup) {
            const dy = roofTargetY - roofGroup.position.y;
            if (Math.abs(dy) > 0.001) {
                roofGroup.position.y += dy * 0.08;
                dirty = true;
            }
            if (isRoofCut && roofGroup.position.y > 8.0) {
                roofGroup.visible = false;
            } else if (!isRoofCut) {
                roofGroup.visible = true;
            }
        }

        // OrbitControls damping only needs frames while it is settling
        if (controls.update()) dirty = true;

        if (dirty) renderer.render(scene, camera);

        // Collect an FPS sample so the improvement can be measured
        recordFrame();

        animFrameId = requestAnimationFrame(step);
    }

    function recordFrame() {
        frameCount++;
        const now = performance.now();
        if (now - fpsWindowStart >= 1000) {
            lastFps = Math.round((frameCount * 1000) / (now - fpsWindowStart));
            frameCount = 0;
            fpsWindowStart = now;
        }
    }

    // Expose Global controller for external links & modals
    window.TheHib3D = {
        init: init,
        setViewMode: setViewMode,
        goToPreset: goToCameraPreset,
        toggleDayNight: toggleDayNight,
        toggleDimensions: toggleDimensions,
        // Diagnostics
        getStats: () => ({
            fps: lastFps,
            running: animFrameId !== null,
            pixelRatio: renderPixelRatio,
            lowEnd: !!(scene && scene.userData.isLowEnd),
            drawCalls: renderer ? renderer.info.render.calls : 0,
            triangles: renderer ? renderer.info.render.triangles : 0,
            textures: renderer ? renderer.info.memory.textures : 0
        }),
        // Exposed read-only handles for debugging / QA tooling
        get camera() { return camera; },
        get scene() { return scene; },
        get controls() { return controls; },
        requestRender: () => { needsRender = true; }
    };

export function mountTheHib3D() {
    init();
    return window.TheHib3D;
}

export function disposeTheHib3D() {
    if (animFrameId !== null) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
    }
    window.removeEventListener('resize', onWindowResize);
    if (controls && typeof controls.dispose === 'function') {
        controls.dispose();
    }
    if (renderer) {
        renderer.dispose();
    }
    _initialized = false;
}

