"""Рендер нана и тарелки (вид сверху). Запуск: python3 nan.py куда_сложить"""
import sys, math, numpy as np, cv2, bpy
out = sys.argv[1]; N = 1400; rng = np.random.default_rng(7)
y, x = np.mgrid[0:N, 0:N]; X = (x + .5) / N * 2 - 1; Y = 1 - (y + .5) / N * 2; r = np.hypot(X, Y); a = np.arctan2(Y, X)
def noise(cells, k=1):
    g = np.zeros((N, N), np.float32); amp = 1
    for i in range(k):
        c = cells * 2 ** i; g += amp * cv2.resize(rng.standard_normal((c + 3, c + 3)).astype(np.float32), (N, N), interpolation=cv2.INTER_CUBIC); amp *= .5
    return g / g.std()
S = lambda e0, e1, v: np.clip((v - e0) / (e1 - e0), 0, 1) ** 2 * (3 - 2 * np.clip((v - e0) / (e1 - e0), 0, 1))
big, mid, fine = noise(5, 2), noise(22, 3), noise(150, 2)
# --- нан ---
rr = r / (.965 + .0022 * noise(6))
h = .085 + .15 * np.exp(-((rr - .79) / .125) ** 2) + .012 * big * (.4 + rr) + .0035 * mid + .0011 * fine
h *= np.sqrt(np.clip(1 - np.clip((rr - .78) / .22, 0, 1) ** 2.4, 0, 1))
pits = np.zeros_like(h)
for R, n in ((0, 1), (.10, 6), (.20, 12), (.31, 18), (.42, 24), (.53, 30)):
    for i in range(n):
        t = 2 * math.pi * (i + .5 * (n % 4 == 0)) / n; pits = np.maximum(pits, np.exp(-((X - R * math.cos(t)) ** 2 + (Y - R * math.sin(t)) ** 2) / .013 ** 2))
h -= .04 * pits
brown = np.clip(.10 + .72 * np.exp(-((rr - .80) / .16) ** 2) + .15 * big + .10 * mid + .5 * S(.9, 1.0, rr), 0, 1.15)[..., None]
pale, gold, dark = (np.array(c) for c in ((.90, .64, .30), (.72, .36, .095), (.36, .125, .025)))
col = np.where(brown < .55, pale + (gold - pale) * (brown / .55), gold + (dark - gold) * ((brown - .55) / .6))
col = col * (1 - .35 * pits[..., None]) * (1 + .03 * fine[..., None])
seed = np.zeros((N, N), np.float32); placed = []
while len(placed) < 300:
    R, t = math.sqrt(rng.random()) * .80, rng.random() * 2 * math.pi; px, py = R * math.cos(t), R * math.sin(t)
    if any((px - q) ** 2 + (py - w) ** 2 < .035 ** 2 for q, w in placed): continue
    placed.append((px, py)); th = rng.random() * math.pi; dx, dy = X - px, Y - py
    u, v = dx * math.cos(th) + dy * math.sin(th), -dx * math.sin(th) + dy * math.cos(th)
    d = (u / .0175) ** 2 + (v / (.0095 * (1 - .28 * np.clip(u / .0175, -1, 1)))) ** 2
    seed = np.maximum(seed, np.sqrt(np.clip(1 - d, 0, 1)).astype(np.float32))
h += .011 * seed; m = S(.05, .4, seed)[..., None]; col = col * (1 - m) + np.array([.93, .78, .52]) * m
# --- тарелка: белая глазурь, синий поясок и лепестки по краю ---
pr = r / .985
ph = .02 + .16 * S(.72, 1.0, pr); ph += .012 * np.exp(-((pr - .985) / .012) ** 2)
pc = np.ones((N, N, 3)) * np.array([.90, .89, .86]); blue, teal = np.array([.02, .07, .30]), np.array([.0, .30, .34])
def paint(mask, c): global pc; pc = pc * (1 - mask[..., None]) + c * mask[..., None]
band = lambda c, w: 1 - S(w, w + .004, abs(pr - c))
k = 24; f = abs(((a / (2 * math.pi) * k) % 1) - .5) * 2             # 0 в середине лепестка, 1 между ними
paint((1 - S(-.006, .006, (pr - .805) - .115 * np.sqrt(np.clip(1 - (f / .80) ** 2, 0, 1)))) * S(.803, .807, pr) * (f < .80), blue)
paint((1 - S(-.006, .006, (pr - .805) - .066 * np.sqrt(np.clip(1 - (f / .45) ** 2, 0, 1)))) * S(.803, .807, pr) * (f < .45), np.array([.90, .89, .86]))
g = 1 - f; paint(1 - S(.012, .018, np.hypot(pr - .905, (g) * math.pi / k * .905)), teal)
paint(band(.800, .006), blue); paint(band(.955, .009), blue); paint(band(.935, .0025), teal)
# --- сцена ---
def render(name, H, C, rough, coat, sss, size):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    img = bpy.data.images.new("c", N, N, float_buffer=True); img.colorspace_settings.name = "Linear Rec.709"
    img.pixels.foreach_set(np.dstack([np.clip(C, 0, 1), np.ones((N, N))])[::-1].astype(np.float32).ravel())
    G = 900; idx = np.linspace(0, N - 1, G).astype(int); hh = cv2.GaussianBlur(H.astype(np.float32), (0, 0), .8)[np.ix_(idx, idx)]
    gx = X[np.ix_(idx, idx)]; gy = Y[np.ix_(idx, idx)]; keep = (r[np.ix_(idx, idx)] < 1)
    ids = np.arange(G * G).reshape(G, G); q = np.stack([ids[1:, :-1], ids[1:, 1:], ids[:-1, 1:], ids[:-1, :-1]], -1)
    inside = keep & (hh > .004); ok = inside[1:, :-1] & inside[1:, 1:] & inside[:-1, 1:] & inside[:-1, :-1]; q = q[ok]
    me = bpy.data.meshes.new("m"); me.vertices.add(G * G); me.vertices.foreach_set("co", np.stack([gx, gy, hh], -1).astype(np.float32).ravel())
    me.loops.add(q.size); me.loops.foreach_set("vertex_index", q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set("loop_start", np.arange(0, q.size, 4))
    uv = me.uv_layers.new(); uu = np.stack([(gx.ravel() + 1) / 2, (gy.ravel() + 1) / 2], -1)[q.ravel()]; uv.data.foreach_set("uv", uu.astype(np.float32).ravel())
    me.update(calc_edges=True); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool)); ob = bpy.data.objects.new("o", me); s.collection.objects.link(ob)
    mt = bpy.data.materials.new("m"); mt.use_nodes = True; nt = mt.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); t = nt.nodes.new("ShaderNodeTexImage"); t.image = img
    nt.links.new(t.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .12
    b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Scale"].default_value = .03; me.materials.append(mt)
    for loc, e, sz in (((-2.6, 2.6, 2.6), 150, 1.6), ((2.8, -1.2, 3.2), 28, 3)):
        l = bpy.data.lights.new("l", "AREA"); l.energy = e; l.size = sz; l.color = (1, .95, .87); o = bpy.data.objects.new("l", l); o.location = loc
        import mathutils; o.rotation_euler = (-mathutils.Vector(loc)).to_track_quat("-Z", "Y").to_euler(); s.collection.objects.link(o)
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.85, .93, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .55
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = 2; co = bpy.data.objects.new("c", cam); co.location = (0, 0, 5); s.collection.objects.link(co); s.camera = co
    s.render.engine = "CYCLES"; s.cycles.samples = 72; s.cycles.use_denoising = True; s.cycles.device = "CPU"; s.render.film_transparent = True; s.view_settings.view_transform = "Standard"
    s.render.resolution_x = s.render.resolution_y = size; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; s.render.filepath = f"{out}/{name}.png"; bpy.ops.render.render(write_still=True)
render("nan", h, col, .42, .18, .12, 900)
if len(sys.argv) < 3: render("plate", ph, pc, .22, .6, 0, 900)
