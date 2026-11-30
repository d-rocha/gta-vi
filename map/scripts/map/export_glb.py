"""Write a self-contained, indexed glTF 2.0 mesh (Y up, +Z south)."""
import io
import json
import struct

import numpy as np
from scipy.ndimage import map_coordinates


def export_glb(path, elevation, texture, aspect):
    rows, cols = 181, round(180*aspect)+1
    v, u = np.mgrid[:rows, :cols] / np.array([rows-1, cols-1])[:, None, None]
    coordinates = [v*(elevation.shape[0]-1), u*(elevation.shape[1]-1)]
    height = map_coordinates(elevation, coordinates, order=1)*.10
    positions = np.dstack(((u-.5)*aspect,height,v-.5)).reshape(-1,3)
    dz, dx = np.gradient(height, 1/(rows-1), aspect/(cols-1))
    normals = np.dstack((-dx, np.ones_like(dx), -dz)).reshape(-1,3)
    normals /= np.linalg.norm(normals,axis=1,keepdims=True)
    northwest = np.arange(rows*cols).reshape(rows,cols)[:-1,:-1].ravel()
    triangles = np.stack((northwest,northwest+cols,northwest+1,
                          northwest+1,northwest+cols,northwest+cols+1),axis=1)
    binary = bytearray()
    views, accessors = [], []

    def view(data, target=None):
        binary.extend(bytes(-len(binary)%4))
        entry = dict(buffer=0,byteOffset=len(binary),byteLength=len(data))
        if target is not None:
            entry["target"] = target
        views.append(entry)
        binary.extend(data)
        return len(views)-1

    def accessor(data, kind, component, target):
        entry = dict(bufferView=view(data.tobytes(),target), componentType=component,
                     count=len(data),type=kind)
        if not accessors:
            entry.update(min=data.min(axis=0).tolist(),max=data.max(axis=0).tolist())
        accessors.append(entry)
        return len(accessors)-1

    pos = accessor(positions.astype("<f4"),"VEC3",5126,34962)
    norm = accessor(normals.astype("<f4"),"VEC3",5126,34962)
    uv = accessor(np.dstack((u,v)).reshape(-1,2).astype("<f4"),"VEC2",5126,34962)
    indices = accessor(triangles.ravel().astype("<u2"),"SCALAR",5123,34963)
    image = io.BytesIO()
    texture.thumbnail((2048,2048))
    texture.save(image,format="JPEG",quality=94)
    image_view = view(image.getvalue())
    primitive = dict(attributes=dict(POSITION=pos,NORMAL=norm,TEXCOORD_0=uv),
                     indices=indices,material=0)
    doc = dict(asset={"version":"2.0","generator":"Leonida offline terrain pipeline"},
               scene=0,scenes=[{"nodes":[0]}],nodes=[{"mesh":0,"name":"Leonida"}],
               meshes=[{"primitives":[primitive]}],bufferViews=views,accessors=accessors,
               buffers=[{"byteLength":len(binary)}],
               materials=[{"pbrMetallicRoughness":{"baseColorTexture":{"index":0},
                                                    "metallicFactor":0,"roughnessFactor":1}}],
               textures=[{"source":0}],images=[{"bufferView":image_view,"mimeType":"image/jpeg"}])
    header = json.dumps(doc,separators=(",",":")).encode("utf-8")
    header += b" "*(-len(header)%4)
    binary.extend(bytes(-len(binary)%4))
    with path.open("wb") as stream:
        stream.write(struct.pack("<4sII",b"glTF",2,28+len(header)+len(binary)))
        stream.write(struct.pack("<I4s",len(header),b"JSON")+header)
        stream.write(struct.pack("<I4s",len(binary),b"BIN\0")+binary)
