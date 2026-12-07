function el(name) {
  const node = {
    nodeType: 1,
    nodeName: name,
    tagName: name,
    attrs: {},
    children: [],
    style: {},
    parentNode: null,
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    },
    setAttribute(key, value) {
      this.attrs[key] = String(value);
    },
    setAttributeNS(_ns, key, value) {
      this.attrs[key] = String(value);
    },
    removeAttribute(key) {
      delete this.attrs[key];
    },
    getAttribute(key) {
      return this.attrs[key];
    },
    querySelector() {
      return null;
    },
    getContext() {
      return {
        measureText() {
          return { width: 0, actualBoundingBoxDescent: 0 };
        },
      };
    },
  };
  return node;
}

globalThis.document = {
  createElementNS: (_ns, name) => el(name),
  createElement: (name) => el(name),
  body: el("body"),
};
globalThis.window = globalThis;

const Two = (await import("../src/two.js")).default;

function find(root, id) {
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    if (node.attrs && node.attrs.id === id) return node;
    for (const child of node.children || []) stack.push(child);
  }
  return null;
}

function fix(value) {
  return Math.floor(value * 1000000) / 1000000;
}

function verts(shape) {
  return shape.vertices
    .map((v) => {
      const left = v.controls.left;
      const right = v.controls.right;
      return [
        v.command,
        fix(v.x),
        fix(v.y),
        "L",
        fix(left.x),
        fix(left.y),
        "R",
        fix(right.x),
        fix(right.y),
      ].join(" ");
    })
    .join(" | ");
}

const two = new Two({ type: Two.Types.svg, width: 800, height: 600 });
const small = two.makeEllipse(0, 0, 30, 10);
const big = two.makeEllipse(0, 0, 120, 40);
const group = two.makeGroup();
group.position.set(10, 20);
group.scale = new Two.Vector(4, 1);
const child = new Two.Ellipse(0, 0, 30, 10);
group.add(child);
const rot = two.makeEllipse(5, 6, 30, 10);
rot.rotation = Math.PI / 2;
const fixed = two.makeEllipse(0, 0, 30, 10, 12);
const circle = two.makeCircle(0, 0, 15);
two.update();

const root = two.renderer.domElement;
const groupNode = find(root, group.id);
const lines = [
  ["small", verts(small), find(root, small.id).attrs.d],
  ["big", verts(big), find(root, big.id).attrs.d],
  ["child", verts(child), find(root, child.id).attrs.d],
  ["group", groupNode.attrs.transform],
  ["rot", verts(rot), find(root, rot.id).attrs.d, find(root, rot.id).attrs.transform],
  ["fixed", String(fixed.vertices.length), verts(fixed), find(root, fixed.id).attrs.d],
  ["circle", verts(circle), find(root, circle.id).attrs.d],
];
for (const line of lines) console.log(line.join("\t"));
