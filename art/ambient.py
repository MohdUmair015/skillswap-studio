# Bake short-range contact shading into vertex colours, with deterministic
# cosine-weighted samples and a small offset to avoid self-intersection.
from mathutils.bvhtree import BVHTree
b.context.view_layer.update()
verts=[];faces=[]
bake=[]
for obj in scene.objects:
    if obj.type!='MESH' or obj.parent.name in ('Token','Axis','Meridian'):continue
    offset=len(verts)
    bake.append(obj)
    verts.extend([obj.matrix_world@v.co for v in obj.data.vertices])
    faces.extend([tuple(i+offset for i in f.vertices) for f in obj.data.polygons])
tree=BVHTree.FromPolygons(verts,faces)
for obj in bake:
    data=obj.data
    colors=data.color_attributes.new(name="Shade",type="BYTE_COLOR",domain="POINT")
    data.color_attributes.active_color=colors
    normals=obj.matrix_world.to_3x3().inverted().transposed()
    values=[]
    for i,vert in enumerate(data.vertices):
        p=obj.matrix_world@vert.co
        normal=(normals@vert.normal).normalized()
        value=1
        if normal.length>.5 and p.y<24 and p.z<9:
            frame=normal.to_track_quat("Z","Y")
            for k in range(14):
                r=math.sqrt((k+.5)/14)
                ray=frame@Vector((r*cos(2.4*k),r*sin(2.4*k),math.sqrt(1-r*r)))
                dist=tree.ray_cast(p+.006*normal,ray,.84)[3]
                if dist is not None:value-=.041*(1-dist/.84)
        values.extend((value,value,value,1))
    colors.data.foreach_set("color",values)
