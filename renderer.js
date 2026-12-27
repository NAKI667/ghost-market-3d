import * as T from 'three'

// The light cards exist only in the reflection environment.
function studio(renderer) {
  const room = new T.Scene()
  room.background = new T.Color(0x34343e)
  const plane = new T.PlaneGeometry()
  function card(x, y, z, w, h, intensity, tint = 0xffffff) {
    const color = new T.Color(tint).multiplyScalar(intensity)
    const panel = new T.Mesh(plane, new T.MeshBasicMaterial({color,side:T.DoubleSide}))
    panel.position.set(x,y,z)
    panel.scale.set(w,h,1)
    panel.lookAt(0,0,0)
    room.add(panel)
  }
  card(-3,4,3,6,3,4.5)
  card(4,1,2,1.1,6,6.5,0xeaeaff)
  card(-4,-1,-2,1.5,6,3.8,0xb7bfff)
  card(1,-4,1,6,1.1,1.8)
  card(0,3,-4,7,2,4)
  const pmrem = new T.PMREMGenerator(renderer)
  const target = pmrem.fromScene(room,0.045,0.1,20,{size:128})
  pmrem.dispose()
  plane.dispose()
  room.children.forEach(panel=>panel.material.dispose())
  return target.texture
}

function createViewer() {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (!gl) return null
  const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setClearColor(0,0)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  scene.environment = studio(renderer)
  scene.environmentIntensity = 0.85
  const key = new T.DirectionalLight(0xfffaff,2.2)
  key.position.set(-4,6,6)
  key.castShadow = true
  Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:18})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1024,1024)
  key.shadow.bias = -0.00025
  key.shadow.normalBias = 0.008
  key.shadow.radius = 2
  const rim = new T.DirectionalLight(0xc4bcff,3.7)
  rim.position.set(4,3,-4)
  scene.add(key,rim,new T.HemisphereLight(0xffffff,0x83809a,0.55))

  const camera = new T.OrthographicCamera(-3,3,3,-3,0.1,40)
  camera.position.z = 10
  const pivot = new T.Group()
  scene.add(pivot)
  const cache = new Map()
  const box = new T.Box3(), bounds = new T.Box3()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let host, active, pose, target, frame, last, lost=false
  const observer = new ResizeObserver(()=>request())
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    lost=true
    host?.classList.remove('webgl')
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false
    scene.environment.dispose()
    scene.environment=studio(renderer)
    request()
  })
  function load(index) {
    if (!cache.has(index)) {
      const {group,layers} = window.makeGhostModel(T,index)
      const parts = []
      group.traverse(mesh=>{
        if(!mesh.isMesh) return
        mesh.castShadow = mesh.receiveShadow = true
        mesh.geometry.computeBoundingBox()
        parts.push(mesh)
      })
      cache.set(index,{index,group,layers,parts,base:layers.map(l=>l.position.z)})
    }
    pivot.clear()
    active=cache.get(index)
    pivot.add(active.group)
  }
  function draw() {
    const width=host.clientWidth, height=host.clientHeight
    if (!width || !height || lost) return
    const ratio=Math.min(2,window.devicePixelRatio || 1)
    if(canvas.width!==Math.floor(width*ratio) || canvas.height!==Math.floor(height*ratio)){
      renderer.setPixelRatio(ratio)
      renderer.setSize(width,height,false)
    }
    const [pitch,yaw,open] = pose
    const angle=[29,-19,22,-15][active.index]
    const rad=T.MathUtils.degToRad
    pivot.rotation.set(rad(pitch+14*(1-open)),rad(yaw-18*(1-open)),rad(angle*(1-open)+open*12),'XYZ')
    active.layers.forEach((layer,j)=>{
      layer.position.z=active.base[j]+(1-j)*open*[1.22,1.65,1.25,1.64][active.index]
    })
    pivot.updateMatrixWorld(true)
    // Fit the projected geometry, including the separated shells and connectors.
    bounds.makeEmpty()
    for (const mesh of active.parts) {
      box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld)
      bounds.union(box)
    }
    const aspect=width/height
    const half=Math.max(2.22/aspect,1.44,
      Math.max(-bounds.min.y,bounds.max.y)*1.09,
      Math.max(-bounds.min.x,bounds.max.x)*1.08/aspect)
    camera.left=-(camera.right=half*aspect)
    camera.bottom=-(camera.top=half)
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    if(renderer.info.render.triangles>0 && !lost) host.classList.add('webgl')
  }
  function tick(now) {
    frame=0
    if (!host?.isConnected || lost) return
    const blend=reduced.matches ? 1 : 1-Math.exp(-Math.min(80,now-last)/65)
    last=now
    let moving=false
    pose=pose.map((v,j)=>{
      const gap=target[j]-v
      if(Math.abs(gap)<0.001 || blend===1)return target[j]
      moving=true
      return v+gap*blend
    })
    try { draw() } catch {
      host.classList.remove('webgl')
      return
    }
    if(moving)request()
  }
  function request(){
    if(!frame)frame=requestAnimationFrame(tick)
  }
  return function update(container,index,pitch,yaw,expanded,dragging){
    if(host!==container){
      observer.disconnect()
      host=container
      if(!host)return
      host.append(canvas)
      observer.observe(host)
      pose=null
    }
    if(!host)return
    if(active?.index!==index)load(index)
    target=[pitch,yaw,Number(expanded)]
    if(!pose || reduced.matches || dragging)pose=target.slice()
    if(!frame)last=performance.now()-16
    request()
  }
}

let viewer
window.updateGhostStudio=(...args)=>{
  if(typeof window.makeGhostModel!=='function')return
  try{
    if(viewer===undefined)viewer=createViewer()
    viewer?.(...args)
  }catch{
    args[0]?.classList.remove('webgl')
    viewer=null
  }
}
