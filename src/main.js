import './style.css'
import * as THREE from 'three/webgpu';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader'
import {DRACOLoader} from 'three/examples/jsm/loaders/DRACOLoader'
import { Clock } from 'three';
import { GetSceneBounds, GetAllSquares } from './utils';
import { OrbitControls } from 'three/examples/jsm/Addons.js';

const {PI} = Math

const canvas = document.querySelector('canvas')

canvas.width = innerWidth;
canvas.height = innerHeight;

const scene = new THREE.Scene()

const renderer = new THREE.WebGPURenderer({canvas,antialias:true,alpha:true})
renderer.setClearColor(0x000000)

const camera = new THREE.PerspectiveCamera(75,innerWidth/innerHeight,1,1000)
camera.position.z = 5

const controls = new OrbitControls(camera,canvas)


const Manager = new THREE.LoadingManager();
const Draco = new DRACOLoader(Manager)
const GLB = new GLTFLoader(Manager)
const TextureLoader = new THREE.TextureLoader(Manager)

Draco.setDecoderPath('/draco/')
Draco.setDecoderConfig({type: 'wasm'})
GLB.setDRACOLoader(Draco)



const { width:SceneWidth,height:SceneHeight } = GetSceneBounds(renderer,camera)

// Adding Squares

const squares = GetAllSquares(.1,10)

if(squares){
  scene.add(squares)
}


const clock = new Clock()
let PrevTime = clock.getElapsedTime()

function Animate(){
  const CurrentTime = clock.getElapsedTime()
  const DT = CurrentTime - PrevTime;
  PrevTime = CurrentTime;
  renderer.render(scene,camera)
  requestAnimationFrame(Animate)
}

requestAnimationFrame(Animate)


function resize(){
  camera.aspect = innerWidth/innerHeight
  camera.updateProjectionMatrix()
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  renderer.setSize(innerWidth,innerHeight)
}

window.addEventListener('resize',resize)
