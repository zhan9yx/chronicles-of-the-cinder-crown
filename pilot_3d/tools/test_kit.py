"""Small dependency-free regression suite for the procedural authoring kit."""

import sys
from pathlib import Path
import unittest
import numpy as np
from validate_glb import winding
from check_fit import hits

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "lib"))
from mesh_builder import catmull_clark, loop_subdivide, frames, Model, blend


class GeometryTests(unittest.TestCase):
    def test_refinement(self):
        p = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]]
        q, f = catmull_clark(p, [[0, 1, 2, 3]], 2)
        self.assertEqual((len(q), f.shape), (25, (16, 4)))
        q, f = loop_subdivide(p, [[0, 1, 2], [0, 2, 3]], 2)
        self.assertEqual((len(q), f.shape), (25, (32, 3)))
        self.assertEqual(np.ptp(q[:, 2]), 0)

    def test_transport(self):
        u = np.linspace(-1.5, 1.5, 24)
        path = np.stack((np.sin(u), u, np.cos(u)), 1)
        frame = np.array(list(frames(path)))
        self.assertTrue(np.allclose(np.linalg.norm(frame, axis=2), 1))
        self.assertTrue(((frame[:-1] * frame[1:]).sum(2) > 0.9).all())

    def test_split(self):
        m = Model()
        m.joint("root", None, (0, 0, 0))
        m.joint("child", "root", (0, 1, 0))
        m.add(
            "test",
            [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0.1]],
            [[0, 1, 2], [0, 2, 3]],
            sharp=[(0, 2)],
            bone=blend("root", "child", 1, 0, 1),
        )
        a, _ = m.parts["test"][0]
        self.assertEqual(len(a["POSITION"]), 6)
        self.assertTrue(np.allclose(a["WEIGHTS_0"].sum(1), 1))

    def test_inside_out(self):
        m = Model()
        m.box("test", (0, 0, 0), (1, 1, 1))
        a, f = m.parts["test"][0]
        winding(a["POSITION"], f, a["NORMAL"], "test")
        with self.assertRaisesRegex(ValueError, "inside-out"):
            winding(a["POSITION"], f[:, ::-1], -a["NORMAL"], "test")
        with self.assertRaisesRegex(ValueError, "reversed"):
            winding(a["POSITION"], f[:, ::-1], a["NORMAL"], "test")

    def test_crossing(self):
        a = np.array([[[0.0, 0, 0], [1, 0, 0], [0, 1, 0]]])
        b = np.array([[[0.4, 0.4, -1], [0.4, 0.4, 1], [0.5, 0.5, 1]]])
        self.assertTrue(hits(b, a)[0])
        self.assertFalse(hits(b + 10, a)[0])


if __name__ == "__main__":
    unittest.main()
