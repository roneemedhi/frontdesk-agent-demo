import assert from "node:assert";
// WCAG AA contrast for the semantic text pairs used in both themes.
function lum(hex) {
  const c = hex.replace('#','').match(/../g).map((v) => { v = parseInt(v,16)/255;
    return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}
function ratio(a,b) { const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
const pairs = [
  ["#14201d", "#f6f1e7"],
  ["#14201d", "#fffdf7"],
  ["#43534d", "#f6f1e7"],
  ["#43534d", "#fffdf7"],
  ["#0c5b4c", "#f6f1e7"],
  ["#0c5b4c", "#fffdf7"],
  ["#ffffff", "#0c5b4c"],
  ["#b23a1e", "#f6f1e7"],
  ["#8a5a08", "#fffdf7"],
  ["#8a2c12", "#ffe0d6"],
  ["#6b4e0e", "#fdf0d5"],
  ["#27455e", "#e2ecf5"],
  ["#eef3ef", "#101816"],
  ["#eef3ef", "#182420"],
  ["#b9c9c1", "#101816"],
  ["#b9c9c1", "#182420"],
  ["#5fd3b3", "#101816"],
  ["#5fd3b3", "#182420"],
  ["#ffb59d", "#101816"],
  ["#f2c86b", "#182420"]
];
for (const [fg,bg] of pairs) assert.ok(ratio(fg,bg) >= 4.5, `${fg} on ${bg} = ${ratio(fg,bg).toFixed(2)}`);
console.log("frontdesk-agent-demo theme contrast tests passed");
