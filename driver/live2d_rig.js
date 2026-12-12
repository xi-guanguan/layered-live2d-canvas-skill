/* Classic script for Canvas 2D. The host controls the animation clock. */
window.LayeredRig = (() => {
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  function smooth(value) {
    const p = clamp(value);
    return p * p * (3 - 2 * p);
  }
  const blinkCurve = age => smooth(age / .075) * (1 - smooth((age - .11) / .125));

  function mount(root, manifest, sources = {}) {
    const {size, order, layers, rig} = manifest;
    const canvas = root.querySelector('canvas');
    const effect = root.querySelector('.rig-effect');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = maskCanvas.height = size;
    const mask = maskCanvas.getContext('2d');
    const images = new Map();
    const ready = Promise.all(order.map(async key => {
      let image = sources[key];
      if (!image) {
        image = new Image();
        image.src = layers[key];
      }
      if (typeof image.decode === 'function') await image.decode();
      images.set(key, image);
    }));

    function rotate(x, y, angle) {
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.translate(-x, -y);
    }

    function scaleY(y, amount) {
      ctx.translate(0, y);
      ctx.scale(1, amount);
      ctx.translate(0, -y);
    }

    function frame(t, name, {
      speaking = false, mouth, blink = false, blinkAmount,
      gazeX = 0, gazeY = 0, hidden = new Set(), solo = ''
    } = {}) {
      const pose = manifest.presets[own(manifest.presets, name) ? name : manifest.default];
      const eyes = manifest.eyes[pose.eyes];
      gazeX = clamp(gazeX, -1, 1);
      gazeY = clamp(gazeY, -1, 1);
      const lid = pose.eyes === rig.closedEyes ? 0 : blink ? 1 :
        clamp(blinkAmount ?? blinkCurve(t % 3.8 - 3.445));
      const closedBlend = smooth((lid - .72) / .28);
      const wave = speaking ? Math.max(0, Math.sin(t * 11.5) * .55 +
        Math.sin(t * 17.3) * .35 + Math.sin(t * 5.2) * .25) : 0;
      const mouthKey = own(manifest.mouths, mouth) ? mouth :
        wave > .22 && pose.mouth !== 'o' ? 'open' : pose.mouth;
      const visible = new Set([
        ...manifest.base, ...manifest.arms[pose.arm], ...pose.props, manifest.mouths[mouthKey]
      ]);
      if (lid < 1) for (const key of eyes) visible.add(key);
      const closing = manifest.eyes[rig.closedEyes];
      if (closedBlend) for (const key of closing) visible.add(key);
      const drawn = order.filter(key => solo ? key === solo : visible.has(key) && !hidden.has(key));
      if (effect) {
        effect.textContent = solo ? '' : manifest.effects[pose.fx] ?? '';
        effect.hidden = !effect.textContent;
        effect.dataset.fx = pose.fx;
      }

      const unit = size / 768;
      const body = Math.sin(t * 2.1) * 2.46 * unit;
      const headX = gazeX * 5 * unit;
      const headY = body + (Math.sin(t * 1.4) * 1.3 + gazeY * 3.5) * unit;
      const headRotation = Math.sin(t * 1.45) * .015 + gazeX * .032;
      const followsPupil = eyes.includes(rig.iris) && eyes.includes(rig.sclera);
      ctx.clearRect(0, 0, size, size);

      for (const key of drawn) {
        const image = images.get(key);
        if (!image) continue;
        if (solo) {
          ctx.drawImage(image, 0, 0, size, size);
          continue;
        }
        ctx.save();
        const joint = rig.joints[key];
        if (rig.bodyLayers.includes(key)) {
          ctx.translate(0, body);
        } else {
          ctx.translate(headX, headY);
          rotate(...rig.headPivot, headRotation);
        }
        if (joint) rotate(...joint.pivot, Math.sin(t * joint.speed) * joint.swing);
        if (eyes.includes(key) && pose.eyes !== rig.closedEyes) {
          scaleY(rig.eyeLine, 1 - .87 * lid);
          ctx.globalAlpha = 1 - closedBlend;
        } else if (closing.includes(key) && closedBlend) {
          ctx.globalAlpha = closedBlend;
        }
        if (key === rig.iris && followsPupil) {
          mask.clearRect(0, 0, size, size);
          mask.save();
          mask.drawImage(image, gazeX * rig.gaze[0], gazeY * rig.gaze[1], size, size);
          // Keep the same aperture even when the inspector hides the sclera layer.
          mask.globalCompositeOperation = 'destination-in';
          mask.drawImage(images.get(rig.sclera), 0, 0, size, size);
          mask.restore();
          ctx.drawImage(maskCanvas, 0, 0);
        } else {
          if (key === manifest.mouths[mouthKey] && wave > .22 && mouth === undefined) {
            scaleY(rig.mouthLine, .70 + .30 * clamp(wave));
          }
          ctx.drawImage(image, 0, 0, size, size);
        }
        ctx.restore();
      }
      return drawn;
    }

    return {ready, frame};
  }
  return {mount, blinkCurve};
})();
