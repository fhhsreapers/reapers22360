import sys, time
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TDocStd import TDocStd_Document
from OCP.TCollection import TCollection_ExtendedString, TCollection_AsciiString
from OCP.XCAFDoc import XCAFDoc_DocumentTool
from OCP.OCP.collections import Sequence_TDF_Label as TDF_LabelSequence
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.RWGltf import RWGltf_CafWriter
from OCP.OCP.collections import IndexedDataMap_TCollection_AsciiString_TCollection_AsciiString as TColStd_IndexedDataMapOfStringString
from OCP.Message import Message_ProgressRange
from OCP.IFSelect import IFSelect_RetDone
from OCP.Bnd import Bnd_Box
from OCP.BRepBndLib import BRepBndLib
from OCP.RWMesh import RWMesh_CoordinateSystem
src, out, lin, ang = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
t=time.time()
doc = TDocStd_Document(TCollection_ExtendedString("XmlOcaf"))
r = STEPCAFControl_Reader(); r.SetColorMode(True); r.SetNameMode(True); r.SetLayerMode(False)
assert r.ReadFile(src) == IFSelect_RetDone
r.Transfer(doc)
print("read", time.time()-t, flush=True)
st = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
labels = TDF_LabelSequence(); st.GetFreeShapes(labels)
for i in range(1, labels.Length()+1):
    s = st.GetShape_s(labels.Value(i))
    b=Bnd_Box(); BRepBndLib.Add_s(s,b); p,q=b.CornerMin(),b.CornerMax(); print("bbox", p.X(),p.Y(),p.Z(),q.X(),q.Y(),q.Z(), flush=True)
    BRepMesh_IncrementalMesh(s, lin, False, ang, True)
print("mesh", time.time()-t, flush=True)
w = RWGltf_CafWriter(TCollection_AsciiString(out), True)
w.ChangeCoordinateSystemConverter().SetInputLengthUnit(0.001)
w.ChangeCoordinateSystemConverter().SetInputCoordinateSystem(RWMesh_CoordinateSystem.RWMesh_CoordinateSystem_Zup)
w.Perform(doc, TColStd_IndexedDataMapOfStringString(), Message_ProgressRange())
print("done", time.time()-t)
