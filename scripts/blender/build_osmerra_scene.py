#!/usr/bin/env python3
"""Export the same unitless candidate heightfield used by the 2D plate."""
import argparse
import json
import math
import os
import sys

import bpy
from mathutils import Vector

def material(name, rgb, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    return mat, bsdf

def terrain(data):
    nx, ny = data["nx"], data["ny"]
    xmin, ymin, xmax, ymax = data["bounds"]
    heights = data["values"]
    stride = nx + 1
    faces = []
    for y in range(ny):
        for x in range(nx):
            a = y * stride + x
            for face in [(a, a + 1, a + stride + 1), (a, a + stride + 1, a + stride)]:
                if any(heights[p] > 0 for p in face):
                    faces.append(face)
    used = sorted({p for face in faces for p in face})
    indices = {p: i for i, p in enumerate(used)}
    mesh = bpy.data.meshes.new("Shared 2D/3D candidate heightfield")
    mesh.from_pydata([(xmin + (xmax-xmin)*(p%stride)/nx, ymin + (ymax-ymin)*(p//stride)/ny, heights[p]) for p in used],
                     [], [tuple(indices[p] for p in face) for face in faces])
    mesh.update()
    mesh.polygons.foreach_set("use_smooth", [True]*len(faces))
    colors = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="POINT")
    stops = [(0,(.47,.36,.19)),(.12,(.40,.39,.23)),(.42,(.20,.29,.16)),(.85,(.29,.30,.20)),(1.55,(.55,.48,.34)),(2.4,(.67,.63,.52))]
    buffer = []
    for p in used:
        h = heights[p]
        for (lo,c), (hi,d) in zip(stops, stops[1:]):
            t = min(1,max(0,(h-lo)/(hi-lo)))
            color = [a+(b-a)*t for a,b in zip(c,d)]
            if h <= hi:
                break
        shade = 1 + .065*math.sin(p*19.17)
        buffer.extend([v*shade for v in color]+[1])
    colors.data.foreach_set("color", buffer)
    obj = bpy.data.objects.new("Great Continent | candidate terrain", mesh)
    bpy.context.collection.objects.link(obj)
    mat, bsdf = material("Land | relative relief tint", (.4,.4,.3), .95)
    nodes = mat.node_tree.nodes
    color = nodes.new("ShaderNodeVertexColor")
    color.layer_name = "Col"
    mat.node_tree.links.new(color.outputs["Color"], bsdf.inputs["Base Color"])
    mesh.materials.append(mat)
    obj["plate_id"] = data["id"]
    obj["geography_status"] = "PROPOSAL"
    obj["source_note"] = "Visual candidate; not approved geographic data. Unitless drawing coordinates and heights."
    return obj

def build(args):
    with open(args.heightfield, encoding="utf-8") as file:
        data = json.load(file)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    land = terrain(data)
    bpy.ops.mesh.primitive_plane_add(size=70, location=(0,0,-.002))
    water = bpy.context.object
    water.name = "Water | visual sea level"
    water_mat, water_bsdf = material("Water | deep teal", (.024,.106,.133),.78)
    water_bsdf.inputs["Specular IOR Level"].default_value = .23
    water.data.materials.append(water_mat)
    scene = bpy.context.scene
    scene.world.color = (.12,.16,.17)
    scene["plate_id"] = data["id"]
    bpy.ops.object.camera_add(location=(9,-18,20))
    cam = bpy.context.object
    cam.rotation_euler = (Vector((0,0,0))-cam.location).to_track_quat("-Z","Y").to_euler()
    cam.data.lens = 44
    scene.camera = cam
    bpy.ops.object.light_add(type="SUN", rotation=(.57,-.53,-.26))
    bpy.context.object.data.energy = 2.1
    scene.render.resolution_x = 1600
    scene.render.resolution_y = 1050
    for path in [args.output,args.blend_output]:
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.blend_output))
    bpy.ops.object.select_all(action="DESELECT")
    land.select_set(True)
    water.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(args.output), export_format="GLB", use_selection=True, export_extras=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--heightfield", default="_site/assets/maps/heightfield.json")
    parser.add_argument("--output", default="_site/assets/models/osmerra-terrain.glb")
    parser.add_argument("--blend-output", default="_site/assets/models/osmerra-terrain.blend")
    build(parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []))
