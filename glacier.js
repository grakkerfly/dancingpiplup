(() => {
  const canvas = document.querySelector('#glacier');
  const ctx = canvas.getContext('2d');
  const width = 960;
  const height = Math.max(420, Math.ceil(width * window.innerHeight / window.innerWidth));
  canvas.width = width;
  canvas.height = height;
  const landscape = document.createElement('canvas');
  landscape.width = width;
  landscape.height = height;
  const g = landscape.getContext('2d');
  let seed = 407;
  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function polygon(points, color) {
    g.fillStyle = color;
    g.beginPath();
    points.forEach(([x, y], index) => {
      if (index) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.closePath();
    g.fill();
  }
  g.fillStyle = '#88c5e5';
  g.fillRect(0, 0, width, height);
  for (let i = 0; i < 22; i++) {
    const x = Math.floor(random() * width);
    const y = Math.floor(18 + random() * 110);
    g.fillStyle = '#d9eef7';
    for (let j = 0; j < 6; j++) {
      g.fillRect(x + j * 9, y - Math.floor(Math.sin(j / 5 * Math.PI) * 4), 22, 3);
    }
  }
  polygon([[0,180],[75,145],[120,171],[192,140],[264,173],[320,157],[377,188],[420,179],[470,193],[522,183],[573,190],[631,165],[685,180],[746,147],[807,160],[876,127],[960,169],[960,260],[0,260]], '#b6dae9');
  polygon([[0,249],[190,230],[361,221],[480,207],[594,220],[772,232],[960,255],[960,420],[0,420]], '#e5f4f8');
  polygon([[430,214],[502,214],[548,259],[526,286],[591,331],[627,420],[311,420],[378,337],[412,298],[399,269]], '#b9deee');
  polygon([[466,217],[490,217],[500,264],[466,292],[480,318],[424,376],[414,420],[362,420],[403,355],[445,304],[438,273]], '#cfeaf5');
  function mountain(points, colors, floor, mirror) {
    const image = g.getImageData(0, 0, width, height);
    for (let x = 0; x < 410; x++) {
      let index = 1;
      while (index < points.length - 1 && points[index][0] < x) index++;
      const [ax, ay] = points[index - 1];
      const [bx, by] = points[index];
      const slope = (by - ay) / (bx - ax);
      const top = Math.round(ay + slope * (x - ax) + Math.sin(x * .53) * 2);
      const bottom = Math.round(floor - x * .26);
      for (let y = top; y < bottom; y++) {
        const depth = y - top;
        const vein = Math.sin(x * .12 + depth * .15) + Math.sin(x * .037 - y * .055);
        let tone = depth < 7 + slope * 8 + vein * 6 ? 0 : slope > .5 ? 1 : 2;
        if (vein > 1.35 && depth < 90) tone = 0;
        if (vein < -1.15) tone = 3;
        if ((x + y) % 2 === 0 && random() < .2) tone = Math.max(0, tone - 1);
        const targetX = mirror ? width - x - 1 : x;
        const offset = (y * width + targetX) * 4;
        image.data.set([...colors[tone], 255], offset);
      }
    }
    g.putImageData(image, 0, 0);
  }
  mountain([[0,117],[49,94],[85,131],[133,72],[180,121],[213,102],[270,159],[312,150],[366,200],[410,215]], [[240,250,253],[137,196,222],[86,155,194],[57,121,164]], 347, false);
  mountain([[0,105],[43,134],[101,77],[143,112],[191,104],[245,157],[280,148],[342,194],[410,217]], [[239,249,253],[147,207,231],[83,155,193],[46,109,155]], 344, true);
  mountain([[0,174],[39,143],[89,180],[126,160],[180,224],[217,214],[278,258],[333,262],[410,285]], [[225,246,252],[114,183,215],[50,121,166],[28,84,136]], 420, false);
  mountain([[0,164],[49,181],[92,150],[140,199],[177,186],[239,240],[285,234],[347,280],[410,290]], [[233,249,253],[124,190,218],[59,131,173],[31,87,138]], 420, true);
  for (let i = 0; i < 220; i++) {
    const x = Math.floor(320 + random() * 320);
    const y = Math.floor(246 + random() * 174);
    if (Math.abs(x - 480) > (y - 210) * .58) continue;
    g.fillStyle = i % 3 ? '#d7edf7' : '#a4d0e5';
    g.fillRect(x, y, 2 + Math.floor(random() * 9), 1);
  }
  if (height > 420) {
    g.fillStyle = '#dceff6';
    g.fillRect(0, 420, width, height - 420);
    polygon([[362,420],[414,420],[width * .36,height],[width * .19,height]], '#b9deee');
    polygon([[627,420],[480,420],[width * .51,height],[width * .8,height]], '#cfeaf5');
    for (let i = 0; i < Math.ceil((height - 420) * .7); i++) {
      const x = Math.floor(random() * width);
      const y = Math.floor(420 + random() * (height - 420));
      g.fillStyle = i % 3 ? '#edf9fc' : '#b7dbea';
      g.fillRect(x, y, 3 + Math.floor(random() * 12), 1);
    }
  }
  const snow = Array.from({ length: 85 }, () => ({
    x: random() * width,
    y: random() * height,
    speed: .4 + random() * .7
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function draw(time) {
    ctx.drawImage(landscape, 0, 0);
    ctx.fillStyle = '#f4fcff';
    for (const flake of snow) {
      const x = Math.floor((flake.x + time * flake.speed * 3) % width);
      const y = Math.floor((flake.y + time * flake.speed * 5) % height);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  draw(0);
  setInterval(() => {
    if (!document.hidden && !reduced.matches) draw(performance.now() / 1000);
  }, 120);
})();
