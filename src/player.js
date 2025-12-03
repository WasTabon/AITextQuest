import * as THREE from 'three';

export class Player {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        
        this.position = new THREE.Vector3(0, 1.6, 0);
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        
        this.moveSpeed = 5;
        this.lookSpeed = 0.002;
        
        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;
        
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
        
        this.camera.position.copy(this.position);
        
        this.initControls();
        
        this.raycaster = new THREE.Raycaster();
        this.interactDistance = 3;
    }
    
    initControls() {
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        
        document.addEventListener('click', () => {
            document.body.requestPointerLock();
        });
    }
    
    onKeyDown(event) {
        switch (event.code) {
            case 'KeyW':
                this.moveForward = true;
                break;
            case 'KeyS':
                this.moveBackward = true;
                break;
            case 'KeyA':
                this.moveLeft = true;
                break;
            case 'KeyD':
                this.moveRight = true;
                break;
        }
    }
    
    onKeyUp(event) {
        switch (event.code) {
            case 'KeyW':
                this.moveForward = false;
                break;
            case 'KeyS':
                this.moveBackward = false;
                break;
            case 'KeyA':
                this.moveLeft = false;
                break;
            case 'KeyD':
                this.moveRight = false;
                break;
        }
    }
    
    onMouseMove(event) {
        if (document.pointerLockElement === document.body) {
            this.euler.setFromQuaternion(this.camera.quaternion);
            
            this.euler.y -= event.movementX * this.lookSpeed;
            this.euler.x -= event.movementY * this.lookSpeed;
            
            this.euler.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.euler.x));
            
            this.camera.quaternion.setFromEuler(this.euler);
        }
    }
    
    update(delta) {
        const moveSpeed = this.moveSpeed * delta;
        
        this.velocity.set(0, 0, 0);
        
        this.direction.z = Number(this.moveForward) - Number(this.moveBackward);
        this.direction.x = Number(this.moveRight) - Number(this.moveLeft);
        this.direction.normalize();
        
        if (this.moveForward || this.moveBackward) {
            this.velocity.z -= this.direction.z * moveSpeed;
        }
        if (this.moveLeft || this.moveRight) {
            this.velocity.x -= this.direction.x * moveSpeed;
        }
        
        const rotatedVelocity = this.velocity.clone().applyQuaternion(this.camera.quaternion);
        rotatedVelocity.y = 0;
        
        this.position.add(rotatedVelocity);
        
        this.position.x = Math.max(-50, Math.min(50, this.position.x));
        this.position.z = Math.max(-50, Math.min(50, this.position.z));
        
        this.camera.position.copy(this.position);
    }
    
    getInteractableObject(objects) {
        this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
        
        const intersects = this.raycaster.intersectObjects(objects, true);
        
        if (intersects.length > 0 && intersects[0].distance < this.interactDistance) {
            return intersects[0].object;
        }
        
        return null;
    }
    
    getPosition() {
        return this.position.clone();
    }
    
    setPosition(x, y, z) {
        this.position.set(x, y, z);
        this.camera.position.copy(this.position);
    }
}
