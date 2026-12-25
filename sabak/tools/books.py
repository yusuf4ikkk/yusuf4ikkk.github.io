"""Рендер книг: по одной на предмет и стопка для первого экрана. python3 books.py куда"""
import sys, math, bpy, mathutils
out = sys.argv[1]; V = mathutils.Vector
def mat(name, c, rough=.45, coat=.2):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat; return m
def box(size, loc, m, bev, parent):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, scale=True)
    b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 4; o.data.materials.append(m); o.parent = parent; bpy.ops.object.shade_smooth(); return o
def text(s, size, loc, m, parent, font, wide=0):
    bpy.ops.object.text_add(location=loc); o = bpy.context.object; o.data.body = s; o.data.size = size; o.data.align_x = "CENTER"; o.data.align_y = "CENTER"; o.data.extrude = .012; o.data.bevel_depth = .004
    o.data.font = font; o.data.materials.append(m); o.parent = parent
    if wide:  # надпись ровно по ширине обложки
        bpy.context.view_layer.update(); k = min(wide / o.dimensions.x, 1.5); o.data.size *= k
def ring(R, r, loc, m, parent):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, major_segments=96); o = bpy.context.object; o.scale.z = .5; o.data.materials.append(m); o.parent = parent; bpy.ops.object.shade_smooth()
def book(color, mark, title, font):
    e = bpy.data.objects.new("book", None); bpy.context.scene.collection.objects.link(e)
    c, p, g = mat("c", color), mat("p", (.86, .80, .66), .8, 0), mat("g", (.93, .87, .72), .35, .5)
    for z in (.21, -.21): box((1.5, 2.06, .05), (0, 0, z), c, .02, e)
    box((.07, 2.06, .47), (-.75, 0, 0), c, .03, e); box((1.40, 1.94, .37), (-.01, 0, 0), p, .012, e)
    for i in range(9): box((1.402, 1.942, .004), (-.01, 0, -.16 + i * .04), mat("l", (.66, .58, .44), .9, 0), .001, e)
    top = .72 if len(title) == 1 else .82
    for i, line in enumerate(title): text(line, .32, (0, top - i * .28, .24), g, e, font, 1.27 if len(title) == 1 else 0)
    ring(.36, .016, (0, -.17, .236), g, e); ring(.41, .007, (0, -.17, .236), g, e); text(mark, .47, (0, -.18, .24), g, e, font)
    for i in range(7): ring(.075, .011, (-.54 + i * .18, -.82, .236), g, e)
    return e
def scene(name, build, cam, scale, res):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; font = bpy.data.fonts.load("/tmp/onest.ttf"); build(font)
    for loc, e, sz, c in (((-3.5, -2.5, 5.5), 420, 2.2, (1, .94, .85)), ((4, -3, 3), 90, 3, (.8, .9, 1))):
        l = bpy.data.lights.new("l", "AREA"); l.energy = e; l.size = sz; l.color = c; o = bpy.data.objects.new("l", l); o.location = loc; o.rotation_euler = (-V(loc)).to_track_quat("-Z", "Y").to_euler(); s.collection.objects.link(o)
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.9, .95, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .5
    cd = bpy.data.cameras.new("c"); cd.type = "ORTHO"; cd.ortho_scale = scale; co = bpy.data.objects.new("c", cd); co.location = cam; co.rotation_euler = (-V(cam)).to_track_quat("-Z", "Y").to_euler(); s.collection.objects.link(co); s.camera = co
    s.render.engine = "CYCLES"; s.cycles.samples = 64; s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = "Standard"
    s.render.resolution_x, s.render.resolution_y = res; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; s.render.filepath = f"{out}/{name}.png"; bpy.ops.render.render(write_still=True)
C = {"m": ((.0, .18, .20), "½", ("Математика",)), "k": ((.50, .025, .03), "Ө", ("Кыргыз", "тили")), "r": ((.05, .075, .36), "Я", ("Русский", "язык"))}
for k, (c, t, n) in C.items():
    def one(f, c=c, t=t, n=n): b = book(c, t, n, f); b.rotation_euler = (math.radians(6), math.radians(-10), math.radians(-7))
    scene("book-" + k, one, (0, -2.0, 6), 2.45, (480, 560))
def stack(f):
    for i, (k, rot, x) in enumerate((("r", 14, .05), ("k", -9, -.06), ("m", 22, .04))):
        b = book(*C[k], f); b.location = (x, 0, -.47 + i * .475); b.rotation_euler = (0, 0, math.radians(rot))
if "--stack" in sys.argv: scene("books", stack, (1.2, -5, 4.6), 3.3, (900, 760))
