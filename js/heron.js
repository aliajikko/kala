/* ==========================================================================
   Kala — the grey heron of the Glowing Shore
   A distant shadow with moonlight on its upper edges. Drawn in code.

   KalaHeron.draw(ctx, phase, opts)   in flight, facing right, centred on the body,
                                      about 74 units from bill to toes.
       phase       wingbeat angle in radians
       opts.legs   0 legs trailing behind, 1 legs lowered for landing
       opts.flare  0 normal flight, 1 wings held high and braking
   KalaHeron.drawStanding(ctx, t, opts)   standing, facing right, origin at the feet,
                                          about 42 units tall.
       t            time in ms, for the slow sway and the look around
       opts.settle  1 wings still raised from landing, 0 folded away
   The caller places, scales and flips it.

   What makes it read as a grey heron and not a crane or a crow:
   - in flight the neck is folded back into a tight S, head between the shoulders
   - a long dagger bill and a thin trailing crest plume
   - broad, deeply arched wings with separate "fingers" at the tips
   - long legs trailing well past a short square tail
   - standing: hunched body on tall thin legs, neck drawn into an S
   ========================================================================== */
window.KalaHeron = (() => {
  const SHADE = {
    far: "rgba(26, 34, 76, 0.92)",      // the wing on the far side
    body: "rgba(7, 10, 28, 0.96)",      // the shadow itself
    flight: "rgba(3, 5, 16, 0.98)",     // dark flight feathers
    pale: "rgba(150, 170, 225, 0.6)",   // soft moonlight on the neck and crown
    rim: "rgba(205, 222, 255, 0.85)"    // the bright moonlit edge
  };

  function wingPoints(u, v, k) {
    const lift = y => (Math.abs(y) < 5 ? (y < 0 ? -5 : 5) : y); // never quite edge-on
    const wristY = lift(-19 * u) * k;
    const tipY = wristY + lift(-25 * v) * k;
    return {
      front: { x: 9, y: -3.2 },
      back: { x: -10.5, y: -1.4 },
      wristF: { x: 6.5 - 2.5 * Math.abs(u), y: wristY },
      wristB: { x: -9.5 - 1.5 * u, y: wristY * 0.72 },
      tip: { x: -2 - 7 * v, y: tipY },
      up: tipY < 0
    };
  }

  function leadingEdge(ctx, w) {
    ctx.moveTo(w.front.x, w.front.y);
    ctx.quadraticCurveTo(w.wristF.x + 3.5, (w.front.y + w.wristF.y) / 2, w.wristF.x, w.wristF.y);
    ctx.quadraticCurveTo(w.wristF.x - 1, (w.wristF.y + w.tip.y) / 2 - 2 * (w.up ? 1 : -1), w.tip.x, w.tip.y);
  }

  function wingOutline(ctx, w) {
    const s = w.up ? 1 : -1;
    ctx.beginPath();
    leadingEdge(ctx, w);
    /* Five primaries, fanned from the wingtip back across the hand */
    const hx = w.tip.x - w.wristF.x, hy = w.tip.y - w.wristF.y;
    const rear = { x: w.wristB.x + hx * 0.72, y: w.wristB.y + hy * 0.72 };
    const feather = i => {
      const t = (i / 4) * 0.86, len = 1 - 0.07 * i;
      const bx = w.wristF.x + (w.wristB.x - w.wristF.x) * t, by = w.wristF.y + (w.wristB.y - w.wristF.y) * t;
      const tx = w.tip.x + (rear.x - w.tip.x) * t, ty = w.tip.y + (rear.y - w.tip.y) * t;
      return { x: bx + (tx - bx) * len, y: by + (ty - by) * len, bx, by };
    };
    let prev = feather(0);
    for (let i = 1; i <= 4; i++) {
      const f = feather(i);
      const mx = (prev.x + f.x) / 2, my = (prev.y + f.y) / 2;
      const mbx = (prev.bx + f.bx) / 2, mby = (prev.by + f.by) / 2;
      ctx.lineTo(mx + (mbx - mx) * 0.3, my + (mby - my) * 0.3);
      ctx.quadraticCurveTo(f.x + 1.2, f.y + 0.6 * s, f.x, f.y);
      prev = f;
    }
    ctx.lineTo(w.wristB.x, w.wristB.y);
    const mx = (w.wristB.x + w.back.x) / 2 - 1.5, my = (w.wristB.y + w.back.y) / 2;
    ctx.quadraticCurveTo(w.wristB.x - 1.2, (w.wristB.y + my) / 2 + 1.2 * s, mx, my);
    ctx.quadraticCurveTo(mx - 1, (my + w.back.y) / 2 + 1.1 * s, w.back.x, w.back.y);
    ctx.closePath();
  }

  function drawWing(ctx, u, v, k, fill, near) {
    const w = wingPoints(u, v, k);
    wingOutline(ctx, w);
    ctx.fillStyle = fill;
    ctx.fill();
    if (!near) return;
    ctx.save();
    wingOutline(ctx, w);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(w.back.x + 6, w.back.y);
    ctx.lineTo(w.wristB.x + 6.5, w.wristB.y);
    ctx.lineTo(w.tip.x + 2.5, w.tip.y);
    ctx.lineTo(w.tip.x - 30, w.tip.y);
    ctx.lineTo(w.back.x - 30, w.back.y);
    ctx.closePath();
    ctx.fillStyle = SHADE.flight;
    ctx.fill();
    ctx.restore();
    /* Moonlight along the leading edge */
    ctx.beginPath();
    leadingEdge(ctx, w);
    ctx.strokeStyle = SHADE.rim;
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }

  function draw(ctx, phase, opts) {
    const legs = Math.max(0, Math.min(1, (opts && opts.legs) || 0));
    const flare = Math.max(0, Math.min(1, (opts && opts.flare) || 0));
    /* When braking the wings stay high and beat in short, quick strokes */
    const u = Math.sin(phase) * (1 - 0.6 * flare) + 0.62 * flare;
    const v = Math.sin(phase - 0.85) * (1 - 0.6 * flare) + 0.5 * flare;
    const bob = -1.1 * Math.cos(phase) * (1 - flare);
    ctx.save();
    ctx.translate(0, bob);
    ctx.rotate(-0.42 * flare); // nose up as he brakes
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    drawWing(ctx, u * 0.97 - 0.05, v * 0.95, 0.9, SHADE.far, false);

    /* Legs swing from trailing straight behind to reaching down for the ground */
    const a = Math.PI - legs * (Math.PI / 2 - 0.5);
    const lx = Math.cos(a), ly = Math.sin(a);
    ctx.strokeStyle = SHADE.body;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-10, 1.8); ctx.lineTo(-10 + lx * 29, 1.8 + ly * 29 + 1.2 * (1 - legs)); ctx.stroke();
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-8.5, 2.4); ctx.lineTo(-8.5 + lx * 27.5, 2.4 + ly * 27.5 + 2.2 * (1 - legs)); ctx.stroke();
    const fx = -10 + lx * 29, fy = 1.8 + ly * 29 + 1.2 * (1 - legs);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(fx, fy); ctx.lineTo(fx + lx * 4.5 - ly * 1.2, fy + ly * 4.5 + lx * 1.2);
    ctx.moveTo(fx, fy); ctx.lineTo(fx + lx * 4.6 + ly * 1.3, fy + ly * 4.6 - lx * 1.3);
    ctx.stroke();

    /* Body */
    ctx.fillStyle = SHADE.body;
    ctx.beginPath();
    ctx.moveTo(12.5, -1.2);
    ctx.bezierCurveTo(11.5, 4.2, 2, 5.6, -8, 3.4);
    ctx.lineTo(-17.5, 2.6); ctx.lineTo(-18.2, 0.2); ctx.lineTo(-16.6, -1.4);
    ctx.bezierCurveTo(-9, -4.6, 3, -5.2, 12.5, -1.2);
    ctx.closePath(); ctx.fill();

    /* Neck folded into an S */
    ctx.beginPath();
    ctx.moveTo(9.5, -3.6);
    ctx.bezierCurveTo(13, -4.2, 16.5, -1.4, 18.2, 1.6);
    ctx.bezierCurveTo(19.6, 4.2, 16.4, 5.6, 14.2, 3.6);
    ctx.bezierCurveTo(12.6, 2.2, 11, 2.6, 9.4, 3.2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(15.2, 3.2);
    ctx.bezierCurveTo(18.6, 1.4, 17.2, -3.4, 14.6, -5.4);
    ctx.bezierCurveTo(13.4, -6.6, 12.4, -5.6, 13.2, -4.2);
    ctx.bezierCurveTo(15.2, -1.6, 15.4, 0.6, 13.6, 2.2);
    ctx.closePath(); ctx.fill();

    /* Head, crest plume, bill */
    ctx.beginPath(); ctx.ellipse(15.6, -6.1, 3.1, 2.15, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18.0, -7.3); ctx.lineTo(30.6, -5.2); ctx.lineTo(18.0, -4.7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = SHADE.body; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(13.4, -7.2); ctx.quadraticCurveTo(9.5, -8.2, 5.6, -6.2 + 0.5 * u); ctx.stroke();

    /* Moonlight: the top of the head and bill, the front of the neck, the line of the back */
    ctx.strokeStyle = SHADE.rim; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(13.2, -7.6); ctx.quadraticCurveTo(15.8, -8.9, 18.4, -7.5); ctx.lineTo(29.6, -5.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, -1.6); ctx.bezierCurveTo(-8, -4.8, 2, -5.3, 9.5, -3.7); ctx.stroke();
    ctx.strokeStyle = SHADE.pale; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(17.0, -3.4); ctx.quadraticCurveTo(18.0, -0.6, 16.4, 2.0); ctx.stroke();

    drawWing(ctx, u, v, 1, SHADE.body, true);
    ctx.restore();
  }

  function drawStanding(ctx, t, opts) {
    const settle = Math.max(0, Math.min(1, (opts && opts.settle) || 0));
    const sway = Math.sin(t / 2600) * 0.5;
    /* Every so often he slowly turns his head down towards the water, then back */
    const cyc = (t % 9000) / 9000;
    const look = cyc > 0.62 && cyc < 0.9 ? Math.sin(((cyc - 0.62) / 0.28) * Math.PI) : 0;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    /* Legs: tall and thin, with the backward knee of a wading bird */
    ctx.strokeStyle = SHADE.body;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-1.5, -17); ctx.lineTo(-2.6, -8.5); ctx.lineTo(-1, 0); ctx.lineTo(2.6, 0.3); ctx.stroke();
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(1.5, -17); ctx.lineTo(0.8, -8.5); ctx.lineTo(2.4, 0); ctx.lineTo(5.6, 0.3); ctx.stroke();

    ctx.translate(sway * 0.4, 0);

    /* Wings still raised for a moment after landing, then folded away */
    if (settle > 0.02) {
      ctx.save();
      ctx.translate(-1, -23);
      ctx.rotate(-0.5);
      ctx.scale(0.92, 0.92 * settle);
      drawWing(ctx, 0.85, 0.65, 0.9, SHADE.far, false);
      drawWing(ctx, 0.9, 0.7, 1, SHADE.body, true);
      ctx.restore();
    }

    /* Body: hunched, chest high and tail low */
    ctx.fillStyle = SHADE.body;
    ctx.beginPath();
    ctx.moveTo(6.5, -27.5);
    ctx.bezierCurveTo(9, -22, 4.5, -16.5, -2, -15.5);
    ctx.bezierCurveTo(-6, -15, -10, -13.2, -13.5, -10.2);
    ctx.lineTo(-12.2, -13.6);
    ctx.bezierCurveTo(-11, -20, -5, -27, 1.5, -29.6);
    ctx.bezierCurveTo(3.6, -30.3, 5.6, -29.4, 6.5, -27.5);
    ctx.closePath(); ctx.fill();
    /* Folded wing, a shade darker, with long plumes over the tail */
    ctx.fillStyle = SHADE.flight;
    ctx.beginPath();
    ctx.moveTo(3.5, -26.5);
    ctx.bezierCurveTo(2, -20, -4, -16.5, -12.6, -11.2);
    ctx.bezierCurveTo(-9.5, -18.5, -4.5, -24.5, 0.5, -28);
    ctx.closePath(); ctx.fill();

    /* Neck drawn into an S, then the head. The head dips a little when he looks down. */
    const hx = 7.2 + look * 2.2, hy = -39.5 + look * 4.2;
    ctx.strokeStyle = SHADE.body; ctx.lineWidth = 3.1;
    ctx.beginPath(); ctx.moveTo(4.6, -27.6); ctx.bezierCurveTo(9.6, -30.2, 2.6, -34.6, hx - 1.2, hy + 1.2); ctx.stroke();
    ctx.fillStyle = SHADE.body;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(0.1 + look * 0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, 3.0, 2.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(2.2, -1.3); ctx.lineTo(14.2, 0.5); ctx.lineTo(2.2, 1.3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = SHADE.body; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(-2.2, -0.9); ctx.quadraticCurveTo(-6, -0.6, -8.6, 2.2); ctx.stroke(); // crest plume
    ctx.strokeStyle = SHADE.rim; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-2.4, -1.5); ctx.quadraticCurveTo(0.4, -2.8, 2.8, -1.4); ctx.lineTo(13.2, 0.2); ctx.stroke();
    ctx.restore();

    /* Moonlight on the upper edges: the back of the neck, the shoulder, the line of the back */
    ctx.strokeStyle = SHADE.rim; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(5.8, -29.2); ctx.bezierCurveTo(3.4, -30.6, -5, -27, -11.6, -14.5); ctx.stroke();
    ctx.strokeStyle = SHADE.pale; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(6.6, -28.6); ctx.bezierCurveTo(10.4, -30.6, 4.6, -34.2, hx + 0.6, hy + 2.2); ctx.stroke();
    ctx.restore();
  }

  return { draw, drawStanding };
})();
