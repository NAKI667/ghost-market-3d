// Geometry is built in the closed pose. The three independent assemblies open along Z.
window.makeGhostModel = function makeGhostModel(T, index) {
  const group = new T.Group()
  const layers = ['Cover', 'Core', 'Base'].map(name => {
    const layer = new T.Group()
    layer.name = name
    group.add(layer)
    return layer
  })
  const [front, core, rear] = layers
  const pi = Math.PI
  const material = (color, metalness, roughness, extras) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, ...extras })
  const silver = material(0xc8c9d3, .72, .31)
  const chrome = material(0xe6e6f4, .81, .18)
  const graphite = material(0x383840, .53, .35)
  const rubber = material(0x17171d, .04, .77)
  const black = material(0x090910, .16, .41)
  const violet = material(0x7832ec, .42, .27)
  const plum = material(0x36156a, .46, .34)
  const enamel = material(0xf7f6ff, .19, .31)
  const gold = material(0xe9b165, .62, .27)
  const board = material(0x25183c, .19, .48)
  const copper = material(0xa77bc7, .41, .32)
  const led = material(0xb79aff, .12, .23, { emissive: 0x7530ed, emissiveIntensity: 1.4 })
  const glass = material(0x251648, .39, .085)
  const leather = material(0x24242b, .06, .69)

  // Directional machining marks and a fine pebbled grain, generated locally.
  function grain(mat, brushed) {
    const size = 128, pixels = new Uint8Array(size * size * 4)
    let seed = 347
    function random() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let y = 0; y < size; y++) {
      const line = random()
      for (let x = 0; x < size; x++) {
        const value = brushed ? 184 + 54 * line + 17 * random() : 155 + 100 * random()
        pixels.set([value, value, value, 255], (y * size + x) * 4)
      }
    }
    const tex = new T.DataTexture(pixels, size, size)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.set(brushed ? .7 : 1.2, 1.2)
    tex.generateMipmaps = true
    tex.minFilter = T.LinearMipmapLinearFilter
    tex.magFilter = T.LinearFilter
    tex.needsUpdate = true
    mat.map = tex
    mat.addEventListener('dispose', () => tex.dispose())
  }
  grain(silver, true)
  if (index === 3) grain(leather, false)

  // Batch tiny pieces by material per layer. No per-screw or per-trace draw calls.
  const batches = layers.map(() => new Map())
  function add(layer, geometry, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const geo = geometry.index ? geometry.toNonIndexed() : geometry
    if (geo !== geometry) geometry.dispose()
    if (rx) geo.rotateX(rx)
    if (ry) geo.rotateY(ry)
    if (rz) geo.rotateZ(rz)
    geo.translate(x, y, z)
    const bucket = batches[layers.indexOf(layer)]
    if (!bucket.has(mat)) bucket.set(mat, [])
    bucket.get(mat).push(geo)
  }
  function outline(w, h, radius, x = 0, y = 0) {
    const shape = new T.Shape()
    const a = w / 2, b = h / 2, r = Math.min(a, b, radius)
    shape.moveTo(x - a + r, y - b)
    shape.lineTo(x + a - r, y - b)
    shape.absarc(x + a - r, y - b + r, r, -pi / 2, 0, false)
    shape.lineTo(x + a, y + b - r)
    shape.absarc(x + a - r, y + b - r, r, 0, pi / 2, false)
    shape.lineTo(x - a + r, y + b)
    shape.absarc(x - a + r, y + b - r, r, pi / 2, pi, false)
    shape.lineTo(x - a, y - b + r)
    shape.absarc(x - a + r, y - b + r, r, pi, pi * 1.5, false)
    return shape
  }
  function slab(layer, mat, x, y, z, w, h, depth, radius, bevel = .008, holes = [], ry = 0) {
    const b = Math.min(bevel, depth * .45, radius * .85)
    const shape = outline(w - 2 * b, h - 2 * b, radius - b)
    for (const [cx, cy, width, height = width, r = width / 2] of holes) {
      shape.holes.push(outline(width + 2 * b, height + 2 * b, r + b, cx - x, cy - y))
    }
    const d = depth - b * 2
    const geom = new T.ExtrudeGeometry(shape, {
      depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b,
      bevelSegments: b > .012 ? 4 : 2, curveSegments: radius > .15 ? 12 : 4
    })
    geom.translate(0, 0, -d / 2)
    add(layer, geom, mat, x, y, z, 0, ry)
  }
  function box(layer, mat, x, y, z, w, h, d, angle = 0) {
    add(layer, new T.BoxGeometry(w, h, d), mat, x, y, z, 0, 0, angle)
  }
  function disc(layer, mat, x, y, z, r, d, sides = 64) {
    add(layer, new T.CylinderGeometry(r, r, d, sides), mat, x, y, z, pi / 2)
  }
  function ring(layer, mat, x, y, z, r, section) {
    add(layer, new T.TorusGeometry(r, section, 8, 72), mat, x, y, z)
  }
  function line(layer, mat, z, x, y, u, v, width = .012, depth = .006) {
    box(layer, mat, (x + u) / 2, (y + v) / 2, z, Math.hypot(u - x, v - y),
      width, depth, Math.atan2(v - y, u - x))
  }
  function logo(layer, mat, x, y, z, size) {
    const path = new T.Shape()
    path.moveTo(-1, -.93)
    path.lineTo(-1, 0)
    path.absarc(0, 0, 1, pi, 0, true)
    path.lineTo(1, -.93)
    path.lineTo(.53, -.61)
    path.lineTo(0, -1)
    path.lineTo(-.53, -.61)
    path.closePath()
    for (const sign of [-1, 1]) path.holes.push(outline(.29, .47, .085, sign * .32, .02))
    const g = new T.ExtrudeGeometry(path, { depth: .007, bevelEnabled: false, curveSegments: 12 })
    g.scale(size, size, 1)
    add(layer, g, mat, x, y, z)
  }
  function screw(layer, x, y, z) {
    disc(layer, black, x, y, z, .054, .008, 20)
    disc(layer, silver, x, y, z + .005, .042, .009, 20)
    disc(layer, graphite, x, y, z + .011, .021, .005, 6)
  }
  function chip(x, y, w, h, z, count) {
    slab(core, black, x, y, z + .04, w, h, .072, .027)
    for (const sign of [-1, 1]) {
      for (let j = 0; j < count; j++) {
        const px = x + w * ((j + .5) / count - .5) * .9
        box(core, silver, px, y + sign * (h / 2 + .027), z + .012, .022, .073, .018)
      }
    }
    disc(core, graphite, x - w * .37, y + h * .33, z + .077, .023, .004, 12)
    for (let i = 0; i < 3; i++) box(core, graphite, x, y - .046 * i, z + .078, w * (.52 - .06 * i), .018, .003)
  }
  function traces(x, y, z, length, count, spacing) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < count; j++) {
        const p = j - (count - 1) / 2, a = y + p * spacing
        const b = x + s * (length * .57 - Math.abs(p) * .025)
        const c = b + s * .15, end = x + s * length, v = a + p * .027
        line(core, copper, z, x, a, b, a)
        line(core, copper, z, b, a, c, v)
        line(core, copper, z, c, v, end, v)
        disc(core, gold, end, v, z + .003, .022, .006, 12)
      }
    }
  }
  // A hollow USB-C shell, contact tongue and separate gold pads. Connector faces -X.
  function usb(x, y, z, length, width, height) {
    const shell = outline(height, width, height / 2)
    shell.holes.push(outline(height - .055, width - .055, height / 2 - .0275))
    add(core, new T.ExtrudeGeometry(shell, {depth:length, bevelEnabled:false, curveSegments:10}),
      silver, x + length, y, z, 0, -pi / 2)
    box(core, black, x + length - .025, y, z, .05, width - .06, height - .061)
    box(core, graphite, x + length / 2 + .03, y, z, length - .06, width * .77, .049)
    for (let i = 0; i < 12; i++) {
      for (const s of [-1, 1]) box(core, gold, x + .135, y + (i - 5.5) * width * .056,
        z + s * .026, .125, width * .032, .005)
    }
  }

  function echo() {
    const hole = [[1.5, 0, .42]]
    slab(rear, silver, .34, 0, -.152, 3.32, 1.32, .145, .59, .033, hole)
    slab(rear, rubber, .34, 0, -.224, 3.17, 1.17, .028, .53, .01, hole)
    slab(core, graphite, .34, 0, 0, 3.285, 1.285, .16, .575, .014, hole)
    slab(core, board, .34, 0, .082, 3.13, 1.135, .028, .51, .006, hole)
    usb(-2, 0, 0, .88, .565, .276)
    traces(-.1, 0, .1, .91, 9, .062)
    chip(-.1, 0, .56, .51, .1, 8)
    chip(.68, 0, .39, .33, .1, 5)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 7; j++) box(core, gold, -.74 + j * .19, .428 * s, .105, .096, .053, .016)
      screw(core, 1.135, s * .37, .101)
    }
    slab(front, silver, .34, 0, .161, 3.32, 1.32, .162, .59, .027, hole)
    slab(front, graphite, .34, 0, .245, 3.18, 1.19, .063, .543, .023, hole)
    ring(front, chrome, 1.5, 0, .276, .236, .025)
    ring(rear, chrome, 1.5, 0, -.236, .232, .02)
    logo(front, enamel, -.77, 0, .278, .121)
    disc(front, black, .37, 0, .284, .497, .025)
    disc(front, violet, .37, 0, .3, .446, .027)
    ring(front, led, .37, 0, .315, .407, .009)
    disc(front, rubber, .37, 0, .32, .387, .03)
    for (let j = 0; j < 6; j++) ring(front, graphite, .37, 0, .337, .066 + j * .051, .008)
  }
  function vault() {
    slab(rear, silver, 0, 0, -.196, 4, 2.81, .183, .45, .045)
    slab(rear, graphite, 0, 0, -.289, 3.79, 2.61, .055, .366, .018)
    for (const x of [-1.46, 1.46]) slab(rear, rubber, x, 0, -.328, .16, 1.96, .044, .072)
    slab(core, graphite, .078, 0, 0, 3.79, 2.755, .222, .417, .02)
    for (const s of [-1, 1]) slab(core, graphite, -1.85, s * .72, 0, .25, .91, .22, .11)
    usb(-1.993, 0, 0, .365, .525, .19)
    slab(core, board, 0, 0, .106, 3.64, 2.467, .035, .326)
    for (const y of [-.54, .54]) {
      traces(0, y, .128, 1.52, 10, .055)
      for (const x of [-1.01, -.115, .78]) chip(x, y, .69, .625, .13, 9)
      for (const x of [-1.6, 1.6]) screw(core, x, Math.sign(y) * .99, .13)
    }
    for (let i = 0; i < 14; i++) {
      const x = -1.4 + .197 * i
      box(core, silver, x, 0, .15, .114, .075, .045)
      box(core, rubber, x, 0, .164, .063, .08, .04)
    }
    slab(front, silver, 0, 0, .196, 4, 2.81, .183, .45, .045)
    slab(front, rubber, 0, 0, .294, 3.79, 2.61, .068, .366, .02)
    for (let i = 0; i < 29; i++) {
      const x = -1.637 + .073 * i
      const h = 2.284 - Math.max(0, Math.abs(i - 14) - 12) * .05
      slab(front, graphite, x, 0, .344, .05, h, .082, .024, .015)
    }
    slab(front, graphite, 1.157, 0, .345, 1.065, 2.258, .064, .25, .018)
    slab(front, rubber, 1.157, 0, .375, 1.004, 2.196, .035, .219, .012)
    logo(front, enamel, 1.157, .54, .393, .143)
    slab(front, violet, 1.157, -.705, .399, .55, .095, .026, .047)
    slab(front, led, 1.157, -.705, .414, .389, .024, .007, .012)
  }
  function blink() {
    const x = -1.145
    slab(rear, rubber, 0, 0, -.106, 3.945, 1.51, .072, .755, .018)
    disc(rear, black, x, 0, -.054, .49, .039)
    disc(rear, glass, x, 0, -.023, .331, .025)
    ring(rear, plum, x, 0, -.007, .294, .017)
    disc(rear, black, x, 0, 0, .222, .032)
    const lens = new T.SphereGeometry(.196, 40, 24)
    lens.scale(1, 1, .347)
    add(rear, lens, glass, x, 0, .018)
    disc(rear, enamel, x - .077, .083, .077, .046, .006, 28)
    disc(rear, led, x - .019, .041, .085, .018, .005, 20)
    slab(core, silver, 0, 0, -.015, 4, 1.56, .128, .78, .024, [[x, 0, .846]])
    slab(core, rubber, 0, 0, .051, 3.838, 1.399, .056, .699, .018, [[x, 0, .846]])
    ring(core, chrome, x, 0, .083, .45, .025)
    ring(core, graphite, x, 0, .078, .563, .014)
    for (const s of [-1, 1]) {
      slab(core, graphite, .613, s * .433, .084, 2.122, .104, .042, .047)
      slab(core, chrome, .613, s * .433, .108, 2.035, .036, .032, .017)
      screw(core, 1.64, s * .246, .083)
    }
    slab(core, black, .594, 0, .085, 1.838, .384, .019, .17)
    for (let i = 0; i < 7; i++) box(core, graphite, .474 + i * .11, 0, .101, .034, .256, .026)
    slab(front, plum, .653, 0, .126, 2.37, 1.287, .079, .643, .026)
    slab(front, violet, .653, 0, .183, 2.37, 1.287, .115, .643, .041)
    logo(front, enamel, .18, 0, .241, .127)
    for (let i = 0; i < 7; i++) slab(front, plum, .814 + i * .088, 0, .246, .044,
      .646 - Math.max(i - 4, 0) * .057, .032, .022, .012)
  }

  function veil() {
    slab(rear, graphite, 0, -.298, -.13, 3.41, 3.404, .133, .279, .036)
    slab(rear, leather, 0, -.298, -.198, 3.305, 3.297, .055, .232, .018)
    // A woven conductive screen sits between the backing and cards.
    slab(core, silver, 0, -.293, -.049, 3.285, 3.275, .048, .221, .017)
    slab(core, graphite, 0, -.293, -.018, 3.158, 3.15, .025, .175)
    for (let i = 0; i < 46; i++) {
      const p = (i - 22.5) * .066
      const length = Math.abs(p) > 1.42 ? 2.89 : 3.058
      box(core, silver, p, -.293, .001, .021, length, .013)
      box(core, chrome, 0, -.293 + p, .012, length, .017, .013)
    }
    slab(rear, violet, .033, .612, -.07, 3.263, 2.776, .097, .24, .019)
    slab(rear, silver, -.035, .344, .021, 3.263, 2.652, .079, .236, .017)
    slab(front, rubber, 0, -.315, .091, 3.338, 3.318, .062, .254, .022)
    const face = new T.Shape()
    face.moveTo(-1.642, .27)
    face.lineTo(1.642, 1.127)
    face.lineTo(1.642, -1.688)
    face.quadraticCurveTo(1.642, -1.946, 1.384, -1.946)
    face.lineTo(-1.384, -1.946)
    face.quadraticCurveTo(-1.642, -1.946, -1.642, -1.688)
    face.closePath()
    add(front, new T.ExtrudeGeometry(face, {depth:.074, bevelSegments:4, bevelSize:.024, bevelThickness:.019}),
      leather, 0, 0, .137)
    line(front, graphite, .232, -1.637, .266, 1.635, 1.12, .022, .008)
    function stitch(x, y, u, v) {
      const n = Math.round(Math.hypot(u - x, v - y) / .112)
      for (let j = 0; j < n; j++) {
        const a = (j + .18) / n, b = (j + .82) / n
        line(front, silver, .234, x + (u - x) * a, y + (v - y) * a,
          x + (u - x) * b, y + (v - y) * b, .012, .008)
      }
    }
    stitch(-1.54, .176, 1.54, .98)
    stitch(-1.54, .176, -1.54, -1.692)
    stitch(1.54, .98, 1.54, -1.692)
    stitch(-1.396, -1.837, 1.396, -1.837)
    for (const s of [-1, 1]) stitch(s * 1.54, -1.692, s * 1.396, -1.837)
    logo(front, silver, -1.11, -1.315, .232, .151)
  }

  ;[echo, vault, blink, veil][index]()
  batches.forEach((map, i) => {
    for (const [mat, parts] of map) {
      const geometry = new T.BufferGeometry()
      for (const attribute of ['position', 'normal', 'uv']) {
        const size = parts[0].attributes[attribute].itemSize
        const array = new Float32Array(parts.reduce((n, p) => n + p.attributes[attribute].array.length, 0))
        let offset = 0
        for (const part of parts) {
          const values = part.attributes[attribute].array
          array.set(values, offset)
          offset += values.length
        }
        geometry.setAttribute(attribute, new T.BufferAttribute(array, size))
      }
      parts.forEach(part => part.dispose())
      const mesh = new T.Mesh(geometry, mat)
      mesh.castShadow = mesh.receiveShadow = true
      layers[i].add(mesh)
    }
  })
  const center = new T.Box3().setFromObject(group).getCenter(new T.Vector3())
  for (const layer of layers) for (const mesh of layer.children) {
    mesh.geometry.translate(-center.x, -center.y, -center.z)
  }
  return { group, layers }
}
