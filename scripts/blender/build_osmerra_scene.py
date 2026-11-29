#!/usr/bin/env python3
"""Build the Osmerra candidate relief scene in Blender and export a web GLB.

IMPORTANT: This is an explicitly unapproved visual candidate. Its coastline and
mountain placements are illustrative, not verified geography. It must never be
used to promote OPEN/PROPOSAL features or to imply approved elevations.
"""
import argparse
import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector, noise


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="_site/assets/models/osmerra-terrain.glb")
    parser.add_argument("--blend-output", default="_site/assets/models/osmerra-terrain.blend")
    return parser.parse_args(argv)


def inside_polygon(poly, x, y):
    inside = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / ((yj - yi) or 1e-9) + xi):
            inside = not inside
        j = i
    return inside


# These local-space outlines are carried forward from the first schematic only
# to provide a visual placeholder. They are not approved coastline geometry.
OUTLINE = [(-9,-4),(-8,-1),(-9,2),(-7,5),(-4,5.4),(-2,6.1),(1,5.4),(3,6),(5.7,4.9),(8,3.6),(9,1),(8.4,-1),(9,-3),(7,-5),(4.5,-6),(1.5,-5.8),(-1,-6.2),(-4,-5.2),(-6.6,-4.5)]
INNER_SEA = [(-1.4,1.5),(-.5,2.9),(1.3,2.8),(2.5,1.5),(2.3,-.2),(1.1,-1.1),(-.6,-.6),(-1.5,.5)]
EASTERN_GULF = [(4.7,-2.3),(5.5,-1.2),(7.2,-1.1),(8.0,-2.0),(7.5,-3.5),(6.2,-4.0),(5.0,-3.5)]
NARROWS = [(2.0,-.1),(2.9,-.5),(3.7,-1.1),(4.8,-2.2),(5.1,-2.8),(4.4,-3.0),(3.9,-2.1),(3.1,-1.5),(2.3,-.8)]

# Candidate-only ridge masses. Their positions and dimensions are not geography.
# Separated southern masses are deliberately not joined into one range.
RIDGES = [
    # Eastern highland spine candidate
    (1.9, 1.4, 5.2, .62, -.30, 1.65),
    # Separated Gulf East upland segments
    (5.45, .15, 2.3, .48, -1.05, 1.20),
    (5.95, -1.65, 1.65, .42, -.82, .95),
    # Separate southern mountain masses
    (-3.7, -4.65, 1.75, .62, .15, 1.45),
    (.0, -4.85, 1.45, .52, -.12, 1.30),
    (3.7, -4.55, 1.6, .58, .18, 1.35),
    # Northern upland texture only; not the unresolved Northern Ridges
    (-5.2, 3.6, 1.5, .75, .3, .75),
]


def land_at(x, y):
    return (inside_polygon(OUTLINE, x, y)
            and not inside_polygon(INNER_SEA, x, y)
            and not inside_polygon(EASTERN_GULF, x, y)
            and not inside_polygon(NARROWS, x, y))


def ridge_height(x, y, ridge):
    cx, cy, length, width, angle, amplitude = ridge
    dx, dy = x - cx, y - cy
    along = dx * math.cos(angle) + dy * math.sin(angle)
    across = -dx * math.sin(angle) + dy * math.cos(angle)
    return amplitude * math.exp(-(along / length) ** 2) * math.exp(-(across / width) ** 2)


def terrain_height(x, y):
    broad = 0.12 + 0.10 * math.sin(x * .55 + y * .22) + 0.08 * math.cos(y * .63 - x * .31)
    hills = 0.0
    for ridge in RIDGES:
        hills += ridge_height(x, y, ridge)
    n1 = noise.fractal(Vector((x * .78, y * .78, 2.71)), 1.0, 2.0, 4)
    n2 = noise.fractal(Vector((x * 2.2, y * 2.2, 8.13)), 1.0, 2.0, 3)
    fine = (n1 * .12) + (n2 * .035)
    # Keep coast-adjacent low ground low; the ridge candidates create the relief.
    return max(.045, broad + hills + fine)


def mix(a, b, t):
    return tuple(a[i] * (1.0 - t) + b[i] * t for i in range(3))


def color_for_height(h):
    # Linear-looking fantasy atlas palette: lowlands, forested uplands,
    # weathered highlands, exposed rock, and high snow.
    stops = [
        (0.12, (0.16, 0.27, 0.19)),
        (0.42, (0.29, 0.39, 0.25)),
        (0.95, (0.48, 0.48, 0.31)),
        (1.55, (0.48, 0.43, 0.34)),
        (2.15, (0.62, 0.60, 0.52)),
        (2.65, (0.82, 0.81, 0.74)),
    ]
    for i in range(len(stops) - 1):
        h0, c0 = stops[i]
        h1, c1 = stops[i + 1]
        if h <= h1:
            return mix(c0, c1, max(0.0, min(1.0, (h - h0) / (h1 - h0))))
    return stops[-1][1]


def make_material(name, base_color, roughness=0.85, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*base_color, 1.0)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def make_terrain():
    nx, ny = 230, 158
    xmin, xmax, ymin, ymax = -9.5, 9.5, -6.5, 6.5
    verts, faces, colors = [], [], []
    for j in range(ny + 1):
        y = ymin + (ymax - ymin) * j / ny
        for i in range(nx + 1):
            x = xmin + (xmax - xmin) * i / nx
            h = terrain_height(x, y) if land_at(x, y) else 0.0
            verts.append((x, y, h))
            colors.append((*color_for_height(h), 1.0))
    stride = nx + 1
    for j in range(ny):
        for i in range(nx):
            cx = xmin + (xmax - xmin) * (i + .5) / nx
            cy = ymin + (ymax - ymin) * (j + .5) / ny
            if land_at(cx, cy):
                a = j * stride + i
                b, c, d = a + 1, a + stride, a + stride + 1
                faces.append((a, b, d, c))
    mesh = bpy.data.meshes.new("Candidate relief surface · dense heightfield")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    attr = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="POINT")
    for item, color in zip(attr.data, colors):
        item.color = color
    for poly in mesh.polygons:
        poly.use_smooth = True
    obj = bpy.data.objects.new("GREAT CONTINENT · candidate relief only", mesh)
    bpy.context.collection.objects.link(obj)
    mat = bpy.data.materials.new("Atlas terrain · elevation-tinted vertex colors")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    color_node = nodes.new("ShaderNodeVertexColor")
    color_node.layer_name = "Col"
    links.new(color_node.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = .94
    obj.data.materials.append(mat)
    obj["geography_status"] = "PROPOSAL / UNVERIFIED"
    obj["source_note"] = "Visual candidate only. Coastline and relief placement are not approved geographic data."
    return obj


def make_water_polygon(name, polygon, z, material):
    mesh = bpy.data.meshes.new(name + " mesh")
    mesh.from_pydata([(x, y, z) for x, y in polygon], [], [tuple(range(len(polygon)))])
    mesh.update()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.triangulate(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    return obj


def make_coastline(name, polygon, z, material, bevel=.025):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 2
    curve.bevel_depth = bevel
    curve.bevel_resolution = 2
    spline = curve.splines.new("POLY")
    spline.points.add(len(polygon) - 1)
    for point, (x, y) in zip(spline.points, polygon):
        point.co = (x, y, z, 1.0)
    spline.use_cyclic_u = True
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    return obj


def make_ocean():
    bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, -.30))
    obj = bpy.context.object
    obj.name = "OPEN WATER · surrounding ocean"
    obj.scale = (17.0, 13.0, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(make_material("Deep ocean · blue teal", (.025, .095, .14), .34, .18))
    return obj


def add_blender_studio_rig(scene):
    scene.render.resolution_x = 1800
    scene.render.resolution_y = 1200
    scene.render.resolution_percentage = 100
    bpy.ops.object.camera_add(location=(15.5, -18.5, 17.0))
    camera = bpy.context.object
    camera.name = "Atlas preview camera"
    target = Vector((0.0, 0.0, 0.45))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = 52
    scene.camera = camera

    def area_light(name, location, energy, color, size):
        bpy.ops.object.light_add(type="AREA", location=location)
        light = bpy.context.object
        light.name = name
        light.data.energy = energy
        light.data.color = color
        light.data.shape = "DISK"
        light.data.size = size
        light.rotation_euler = (target - light.location).to_track_quat("-Z", "Y").to_euler()
        return light

    area_light("Warm key · sunset", (-9, -8, 16), 3200, (1.0, .78, .54), 11)
    area_light("Cool fill · ocean bounce", (10, 8, 12), 2100, (.48, .72, 1.0), 13)
    area_light("Rim · highland edge", (-2, 14, 10), 2400, (1.0, .86, .68), 9)


def build_scene(output, blend_output):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in bpy.data.materials:
        bpy.data.materials.remove(block)
    scene = bpy.context.scene
    scene.world.color = (.035, .055, .075)

    make_ocean()
    terrain = make_terrain()
    water = make_material("Inner Sea and Eastern Gulf · deep marine", (.035, .16, .21), .27, .22)
    coast = make_material("Coastline highlight · aged parchment", (.72, .61, .40), .72, .05)
    for name, poly in [("INNER SEA · water surface", INNER_SEA), ("EASTERN GULF · water surface", EASTERN_GULF), ("NARROWS · connecting water", NARROWS)]:
        make_water_polygon(name, poly, -.045, water)
        make_coastline(name + " · shore edge", poly, .015, coast, .018)
    make_coastline("GREAT CONTINENT · schematic coast edge", OUTLINE, .018, coast, .032)

    # The editable .blend includes a studio camera and lighting rig. The web GLB
    # omits them because the browser supplies responsive camera controls.
    add_blender_studio_rig(scene)
    os.makedirs(os.path.dirname(os.path.abspath(output)), exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(blend_output)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend_output))

    bpy.ops.object.select_all(action="SELECT")
    bpy.context.view_layer.objects.active = terrain
    operator = bpy.ops.export_scene.gltf
    available = {prop.identifier for prop in operator.get_rna_type().properties}
    options = {
        "filepath": os.path.abspath(output),
        "export_format": "GLB",
        "export_apply": True,
        "export_texcoords": True,
        "export_normals": True,
        "export_materials": "EXPORT",
        "export_cameras": False,
        "export_lights": False,
    }
    if "export_colors" in available:
        options["export_colors"] = True
    elif "export_vertex_color" in available:
        options["export_vertex_color"] = True
    # Blender changes exporter options between releases. Only pass properties
    # supported by the installed Blender/glTF exporter version.
    operator(**{key: value for key, value in options.items() if key in available})
    print("OSMERRA_BLEND_OUTPUT=" + os.path.abspath(blend_output))
    print("OSMERRA_GLB_OUTPUT=" + os.path.abspath(output))
    print("OSMERRA_GEOGRAPHY_STATUS=PROPOSAL_UNVERIFIED")


if __name__ == "__main__":
    args = parse_args()
    build_scene(args.output, args.blend_output)
