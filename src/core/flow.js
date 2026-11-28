// Two balanced columns of blocks (STYLEGUIDE.md: flow). CSS columns leave one
// side empty with only a couple of blocks, so blocks are dealt out here: each,
// in order, goes to whichever column is shorter so far. Narrow containers
// (under 600px, Torn's phone layout) get one column in order.
//
// The flow element holds two `.nfh-flow__col` children, made on first use. A
// block holding the focus is never moved (moving an element drops focus from
// a field being typed in); the rest are only moved when their column changes.

const NARROW_PX = 600;

function columns(flow) {
  let cols = flow.querySelectorAll(":scope > .nfh-flow__col");
  if (cols.length !== 2) {
    flow.replaceChildren();
    for (let i = 0; i < 2; i++) {
      const col = document.createElement("div");
      col.className = "nfh-flow__col";
      flow.appendChild(col);
    }
    cols = flow.querySelectorAll(":scope > .nfh-flow__col");
  }
  return [cols[0], cols[1]];
}

// Lay `blocks` (in order) out in `flow`; blocks no longer listed are removed.
export function balanceFlow(flow, blocks) {
  const [left, right] = columns(flow);
  const wanted = new Set(blocks);
  for (const col of [left, right]) {
    for (const child of [...col.children]) {
      if (!wanted.has(child)) child.remove();
    }
  }
  // New blocks need to be in the page to be measured.
  for (const block of blocks) {
    if (!block.parentElement || (block.parentElement !== left && block.parentElement !== right)) left.appendChild(block);
  }

  const narrow = flow.clientWidth > 0 && flow.clientWidth < NARROW_PX;
  const focused = blocks.find((block) => block.contains(document.activeElement));
  const target = [[], []];
  const height = [0, 0];
  for (const block of blocks) {
    let side;
    if (narrow) side = 0;
    else if (block === focused) side = block.parentElement === right ? 1 : 0;
    else side = height[1] < height[0] ? 1 : 0;
    target[side].push(block);
    height[side] += block.offsetHeight + 8;
  }

  for (const [index, col] of [left, right].entries()) {
    const current = [...col.children];
    const want = target[index];
    if (current.length === want.length && current.every((child, i) => child === want[i])) continue;
    for (const block of want) {
      if (block === focused && block.parentElement === col) continue;
      col.appendChild(block);
    }
  }
  flow.classList.toggle("nfh-flow--single", target[1].length === 0);
  flow.hidden = blocks.length === 0;
}
