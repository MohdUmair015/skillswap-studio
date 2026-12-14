# Convert evaluated meshes, preserving individual pivots for the moving parts.
b.context.view_layer.update()
dg=b.context.evaluated_depsgraph_get()
for o in list(scene.objects):
    if o.type not in ('MESH','CURVE','FONT'):continue
    ev=o.evaluated_get(dg)
    d=b.data.meshes.new_from_object(ev)
    dest=b.data.objects.new(o.name,d);scene.collection.objects.link(dest)
    dest.parent=o.parent;dest.matrix_basis=o.matrix_basis.copy()
    b.data.objects.remove(o,do_unlink=True)
for name,g in groups.items():
    b.ops.object.select_all(action='DESELECT')
    objects=list(g.children)
    for o in objects:o.select_set(True)
    b.context.view_layer.objects.active=objects[0]
    if len(objects)>1:b.ops.object.join()
    objects[0].name=name+"Mesh"
exec((out.parent/"ambient.py").read_text())
b.ops.wm.save_as_mainfile(filepath=str(out/'atlas.blend'))
for name,parts in [('coast',['Gallery','Folio','Meridian','Pearls','Passage','Recto','Verso']),('mint',['Mint','Axis','Token']),('studio',['Desk'])]:
    b.ops.object.select_all(action='DESELECT')
    for key,g in groups.items():
        if any(key.startswith(p) for p in parts):
            for o in [g,*g.children]:o.select_set(True)
    if b.context.selected_objects:
        b.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),use_selection=True,export_vertex_color="ACTIVE",export_texcoords=False,export_animations=False,export_yup=True)
scene.world=b.data.worlds.new("Dawn");scene.world.use_nodes=True
scene.world.node_tree.nodes.get("Background").inputs[0].default_value=(.64,.69,1,1)
scene.world.node_tree.nodes.get("Background").inputs[1].default_value=1.05
b.ops.object.light_add(type="SUN",location=(3,-5,12))
sun=b.context.object;sun.data.energy=5;sun.data.angle=.105;sun.data.color=(1,.81,.65)
sun.rotation_euler=Vector((1,.41,-.72)).to_track_quat('-Z','Y').to_euler()
group("Sea")
box((0,0,-.05),(200,200,.1),mat("Water","b4c3dc",.8,.14),0)
b.ops.object.camera_add()
cam=b.context.object;scene.camera=cam
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
scene.render.resolution_x=1080;scene.render.resolution_y=660;scene.render.resolution_percentage=100
cam.data.lens=29
for n,p,t in [('discovery',(0,-16,3.15),(0,1,3.8)),('wallet',(-20,-8,3),(-20,0,3)),('mentor',(17,-9,3.3),(17,0,2.6))]:
    if n!='discovery' and 'Token' not in groups:continue
    cam.location=p;cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(out/(n+'.png'))
    b.ops.render.render(write_still=True)
