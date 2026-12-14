export function easeBetween(progress, start, end) {
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function paintPress(scene, progress) {
  const intake = easeBetween(progress, .04, .26);
  const compose = easeBetween(progress, .31, .55);
  const dock = easeBetween(progress, .55, .7);
  const center = easeBetween(progress, .64, .75);
  const sign = easeBetween(progress, .7, .83);
  const stamp = easeBetween(progress, .85, .96);
  const rebound = easeBetween(progress, .88, .99);
  const impact = easeBetween(progress, .85, .91) - rebound;

  const values = {
    "--stack-x": `${intake * 8 + compose * 27 + dock * 83}%`,
    "--stack-y": `${compose * -12 + dock * 2}%`,
    "--stack-scale": 1 - compose * .22 - dock * .66,
    "--stack-opacity": 1 - easeBetween(progress, .6, .7),
    "--arrow-opacity": 1 - compose,
    "--disk-opacity": .55 + compose * .45,
    "--disk-x": `-${center * 68}%`,
    "--seal-x": `-${center * 225}%`,
    "--disk-scale": 1 + .045 * impact,
    "--sign-x": `${sign * 100}%`,
    "--sign-opacity": Math.sin(sign * Math.PI) * .85,
    "--seal-opacity": stamp,
    "--seal-scale": 1.65 - stamp * .65 - impact * .14,
    "--seal-rotation": `${(1 - stamp) * -19}deg`,
    "--press-progress": progress
  };
  for (const [property, value] of Object.entries(values)) {
    scene.style.setProperty(property, value);
  }

  return progress < .31 ? 0 : progress < .7 ? 1 : progress < .85 ? 2 : 3;
}
