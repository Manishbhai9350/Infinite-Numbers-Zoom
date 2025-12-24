import {
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshBasicNodeMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Vector2,
  Vector3,
  WebGPURenderer,
} from "three/webgpu";
import * as THREE from "three/webgpu";
import { degToRad } from "three/src/math/MathUtils.js";

import {
  atan,
  atan2,
  attribute,
  clamp,
  cos,
  floor,
  Fn,
  length,
  positionLocal,
  positionWorld,
  texture,
  time,
  uv,
  vec2,
  vec4,
} from "three/tsl";
import { InstancedBufferAttribute } from "three";

export function GetSquare(size = 0, nos = 0, numbersTexture, n = 0) {
  if (!size || !nos) return null;

  const Squares = new Group();

  const TotalPlanes = (nos - 1) * 4;

  // Starting Position
  const StartPositionInitial = new Vector3(
    -((nos / 2 - 1 / 2) * size),
    -((nos / 2 - 1 / 2) * size),
    0
  );

  // Material and Geometry
  const geometry = new PlaneGeometry(size, size);
  const material = new MeshBasicNodeMaterial();

  // TSL CODING
  material.colorNode = Fn(() => {
    const Time = time;
    let numsUV = uv();

    const position = attribute('positions','vec2');
    const ln = length(position).sub(Time);

    const theta = atan2(position.y,position.x).add(ln);

    const spiral = cos(theta)
      .add(1)
      .mul(9 / 4);
    const offset = floor(spiral);

    numsUV = numsUV.add(vec2(offset, 0)).div(vec2(10, 1));

    const numbers = texture(numbersTexture, numsUV);
    return numbers;
    // return vec4(length(positionWorld).div(10), 0, 0, 1);
    // return vec4(cos(theta).add(1).div(2),0,0,1)
  })();

  const positions = new Float32Array(TotalPlanes * 2);

  // Instanced mesh (ONE draw call)
  const squares = new THREE.InstancedMesh(geometry, material, TotalPlanes);

  Squares.add(squares);

  // reusable helper
  const dummy = new THREE.Object3D();

  const StartPosition = new THREE.Vector3().copy(StartPositionInitial);
  const Direction = new THREE.Vector2(1, 0);

  for (let i = 0; i < TotalPlanes; i++) {
    // position
    dummy.position.set(StartPosition.x, StartPosition.y, StartPosition.z ?? 0);

    // rotation / scale if needed
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);

    // update matrix
    dummy.updateMatrix();
    squares.setMatrixAt(i, dummy.matrix);

    // angle (same logic)
    positions[i * 2 + 0] = dummy.position.x * n;
    positions[i * 2 + 1] = dummy.position.y * n;

    // direction logic
    if (i + 1 === nos * 1) Direction.set(0, 1);
    if (i + 2 === nos * 2) Direction.set(-1, 0);
    if (i + 3 === nos * 3) Direction.set(0, -1);

    StartPosition.x += Direction.x * size;
    StartPosition.y += Direction.y * size;
  }

  squares.geometry.setAttribute('positions',new InstancedBufferAttribute(positions,2))

  // IMPORTANT
  squares.instanceMatrix.needsUpdate = true;

  return Squares;
}

export function GetAllSquares(size = 0, nos = 0, texture) {
  const SquaresParent = new Group();

  for (let i = 0; i < 20; i++) {
    const Squares = GetSquare(size, nos, texture, i * 2);
    const scale = 1.66 ** i * 0.1;
    Squares.scale.setScalar(scale);
    SquaresParent.add(Squares);
  }

  return SquaresParent;
}

export function GetSceneBounds(
  renderer = new WebGPURenderer(),
  camera = new PerspectiveCamera()
) {
  const aspect = camera.aspect;
  const z = camera.position.z;
  const theta = degToRad(camera.fov) / 2;
  const height = Math.tan(theta) * z * 2;
  const width = height * aspect;
  return { width, height };
}
