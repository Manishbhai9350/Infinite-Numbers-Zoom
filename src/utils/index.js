import { Group, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Vector2, Vector3, WebGPURenderer } from "three/webgpu";
import { degToRad } from "three/src/math/MathUtils.js";


export function GetPositions(nos) {
    const Positions = [];
}


export function GetSquares(size = 0,nos = 0){
    if(!size || !nos) return null;

    const Squares = new Group();

    const TotalPlanes = (nos-1) * 4;
    const StartPosition = new Vector3(
        -(nos/2 * size),
        -(nos/2 * size),
        3
    )
    const Direction = new Vector2(1,0)

    for(let i = 0; i < TotalPlanes; i++) {
        const square = new Mesh(
            new PlaneGeometry(size,size),
            new MeshBasicMaterial({color:'red'})
        )
        Squares.add(square)


        const Position = new Vector3().copy(StartPosition)

        square.position.copy(Position);


        // if(Math.floor(TotalPlanes / nos))

        const lane = Math.floor(i / nos)

        console.log(lane,i)

        if(lane == 1) {
            Direction.set(0,-1)
        }
        if(lane == 2) {
            Direction.set(-1,0)
        }
        if(lane == 3) {
            Direction.set(0,1)
        }


        StartPosition.x += Direction.x * size
        StartPosition.y += Direction.y * size

    }

    return Squares;

}


export function GetSceneBounds(renderer = new WebGPURenderer(),camera = new PerspectiveCamera()){
    const aspect = camera.aspect;
    const z = camera.position.z;
    const theta = degToRad(camera.fov) / 2;
    const height = Math.tan(theta) * z * 2;
    const width =  height * aspect;
    return {width,height}
}