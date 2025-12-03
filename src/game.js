import * as THREE from 'three';
import { Player } from './player.js';
import { AIManager } from './ai.js';
import { UIManager } from './ui.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        this.clock = new THREE.Clock();
        
        this.aiManager = new AIManager();
        this.player = new Player(this.scene, this.camera);
        
        this.gameObjects = [];
        this.npcs = [];
        
        this.uiManager = new UIManager(
            this.aiManager,
            (message) => this.handlePlayerMessage(message)
        );
        
        this.init();
    }
    
    async init() {
        this.createWorld();
        this.setupLights();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        if (this.aiManager.loadApiKey()) {
            this.uiManager.hideApiKeyModal();
            await this.startGame();
        } else {
            this.uiManager.showApiKeyModal(async (key) => {
                this.aiManager.setApiKey(key);
                await this.startGame();
            });
        }
        
        this.animate();
    }
    
    createWorld() {
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 50, 100);
        
        const groundGeometry = new THREE.PlaneGeometry(100, 100);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a7c59,
            roughness: 0.8
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        const gridHelper = new THREE.GridHelper(100, 20, 0x000000, 0x000000);
        gridHelper.material.opacity = 0.2;
        gridHelper.material.transparent = true;
        this.scene.add(gridHelper);
        
        for (let i = 0; i < 20; i++) {
            this.createRandomTree();
        }
        
        for (let i = 0; i < 10; i++) {
            this.createRandomRock();
        }
    }
    
    setupLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(50, 50, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.far = 150;
        directionalLight.shadow.camera.left = -50;
        directionalLight.shadow.camera.right = 50;
        directionalLight.shadow.camera.top = 50;
        directionalLight.shadow.camera.bottom = -50;
        this.scene.add(directionalLight);
    }
    
    createRandomTree() {
        const x = (Math.random() - 0.5) * 80;
        const z = (Math.random() - 0.5) * 80;
        this.createTree(x, z);
    }
    
    createTree(x, z) {
        const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 3, 8);
        const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x4a2511 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.set(x, 1.5, z);
        trunk.castShadow = true;
        this.scene.add(trunk);
        
        const leavesGeometry = new THREE.SphereGeometry(1.5, 8, 8);
        const leavesMaterial = new THREE.MeshStandardMaterial({ color: 0x2d5016 });
        const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
        leaves.position.set(x, 4, z);
        leaves.castShadow = true;
        this.scene.add(leaves);
        
        this.gameObjects.push(trunk, leaves);
    }
    
    createRandomRock() {
        const x = (Math.random() - 0.5) * 80;
        const z = (Math.random() - 0.5) * 80;
        this.createRock(x, z);
    }
    
    createRock(x, z) {
        const geometry = new THREE.DodecahedronGeometry(0.8, 0);
        const material = new THREE.MeshStandardMaterial({
            color: 0x808080,
            roughness: 0.9
        });
        const rock = new THREE.Mesh(geometry, material);
        rock.position.set(x, 0.4, z);
        rock.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        rock.castShadow = true;
        this.scene.add(rock);
        
        this.gameObjects.push(rock);
    }
    
    createChest(x, z) {
        const baseGeometry = new THREE.BoxGeometry(1, 0.6, 0.8);
        const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.set(x, 0.3, z);
        base.castShadow = true;
        
        const lidGeometry = new THREE.BoxGeometry(1, 0.2, 0.8);
        const lid = new THREE.Mesh(lidGeometry, baseMaterial);
        lid.position.set(x, 0.7, z);
        lid.castShadow = true;
        
        this.scene.add(base);
        this.scene.add(lid);
        this.gameObjects.push(base, lid);
        
        return base;
    }
    
    createPortal(x, z) {
        const geometry = new THREE.TorusGeometry(1.5, 0.3, 16, 32);
        const material = new THREE.MeshStandardMaterial({
            color: 0x9b59b6,
            emissive: 0x9b59b6,
            emissiveIntensity: 0.5
        });
        const portal = new THREE.Mesh(geometry, material);
        portal.position.set(x, 1.5, z);
        portal.rotation.x = Math.PI / 2;
        
        const innerGeometry = new THREE.CircleGeometry(1.2, 32);
        const innerMaterial = new THREE.MeshBasicMaterial({
            color: 0xe74c3c,
            transparent: true,
            opacity: 0.7
        });
        const inner = new THREE.Mesh(innerGeometry, innerMaterial);
        inner.position.set(x, 1.5, z);
        
        this.scene.add(portal);
        this.scene.add(inner);
        this.gameObjects.push(portal, inner);
        
        const animate = () => {
            portal.rotation.z += 0.01;
            requestAnimationFrame(animate);
        };
        animate();
        
        return portal;
    }
    
    createNPC(name, x, z) {
        const bodyGeometry = new THREE.CapsuleGeometry(0.4, 1.2, 8, 16);
        const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x3498db });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.set(x, 1, z);
        body.castShadow = true;
        
        const headGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const headMaterial = new THREE.MeshStandardMaterial({ color: 0xffdbac });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.set(x, 2, z);
        head.castShadow = true;
        
        this.scene.add(body);
        this.scene.add(head);
        this.gameObjects.push(body, head);
        
        const npcData = {
            name: name,
            body: body,
            head: head,
            position: new THREE.Vector3(x, 0, z)
        };
        this.npcs.push(npcData);
        
        return body;
    }
    
    async handlePlayerMessage(message) {
        const response = await this.aiManager.sendMessage(
            message,
            (type, data) => this.handleToolCall(type, data)
        );
        
        this.uiManager.updateGameStatus(this.aiManager.getGameState());
        return response;
    }
    
    handleToolCall(type, data) {
        switch (type) {
            case 'quest':
                this.uiManager.showSystemMessage(`Новий квест: ${data.title}`);
                break;
                
            case 'object':
                if (data.type === 'tree') {
                    this.createTree(data.x, data.z);
                } else if (data.type === 'rock') {
                    this.createRock(data.x, data.z);
                } else if (data.type === 'chest') {
                    this.createChest(data.x, data.z);
                } else if (data.type === 'portal') {
                    this.createPortal(data.x, data.z);
                }
                this.uiManager.showSystemMessage(`Створено ${data.type} на карті`);
                break;
                
            case 'npc':
                this.createNPC(data.name, data.x, data.z);
                this.uiManager.showSystemMessage(`${data.name} з'явився в грі`);
                break;
                
            case 'player':
                this.uiManager.showSystemMessage(`${data.reason}`);
                break;
                
            case 'location':
                this.uiManager.showSystemMessage(`Локація змінена: ${data.location}`);
                break;
        }
    }
    
    async startGame() {
        this.uiManager.showSystemMessage('Ініціалізація гри...');
        
        try {
            const intro = await this.aiManager.startNewGame();
            this.uiManager.addMessage('assistant', intro);
            this.uiManager.updateGameStatus(this.aiManager.getGameState());
        } catch (error) {
            this.uiManager.addMessage('error', `Помилка запуску: ${error.message}`);
        }
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        
        this.player.update(delta);
        
        this.renderer.render(this.scene, this.camera);
    }
}

new Game();
