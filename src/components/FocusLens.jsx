import { useEffect, useRef, useState } from 'react';

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D photo;
uniform vec2 center;
uniform vec2 rangeUV;
uniform float bend;
uniform float split;
out vec4 color;
uniform float diameter;
void main(){
 vec2 d = gl_FragCoord.xy / diameter * 2.0 - 1.0;
 d.y *= -1.0;
 float r=length(d);
 float fringe=smoothstep(0.52,1.0,r);
 float lip=smoothstep(0.86,1.0,r);
 vec2 delta=d*rangeUV;
 vec2 p=center+delta*(1.0+bend*(0.14*fringe+0.38*lip*lip));
 vec2 chroma=delta*split*(0.022*fringe+0.091*lip);
 vec3 tex=vec3(texture(photo,p+chroma).r,texture(photo,p).g,texture(photo,p-chroma).b);
 float azimuth=dot(d,vec2(-0.49,-0.87));
 float light=pow(abs(azimuth),6.0);
 float crescent=exp(-abs(r-0.978)*100.0);
 float fleck=smoothstep(0.68,0.98,azimuth)*(1.0-smoothstep(0.0,1.0,abs(r-0.905)*16.0));
 tex*=1.0-0.21*lip;
 tex=mix(tex,vec3(0.955,0.945,0.92),min(1.0,crescent*(0.42+light)+0.34*fleck+fringe*max(0.0,azimuth)*0.065));
 color=vec4(tex,1.0);
}`;

const VERTEX = `#version 300 es
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

function createProgram(gl) {
  const program = gl.createProgram();
  if (!program) return null;
  const attach = (type, source) => {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  };
  attach(gl.VERTEX_SHADER, VERTEX);
  attach(gl.FRAGMENT_SHADER, FRAGMENT);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  return program;
}

const clamp = (v, a, b) => Math.max(a, Math.min(v, b));

function magnifier(el, img) {
  const gl = el.getContext('webgl2', { antialias: false, depth: false, alpha: false });
  if (!gl) return null;
  const program = createProgram(gl);
  if (!program) return null;
  const texture = gl.createTexture();
  const dispose = () => {
    gl.deleteTexture(texture);
    gl.useProgram(null);
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  } catch {
    dispose();
    return null;
  }
  if (gl.getError() !== gl.NO_ERROR) {
    dispose();
    return null;
  }
  const get = (name) => gl.getUniformLocation(program, name);
  const center = get('center');
  const extent = get('rangeUV');
  const width = get('diameter');
  const bend = get('bend');
  const split = get('split');
  return {
    dispose,
    draw(x, y, w, h, size, curve, fringe) {
      const px = Math.ceil(size * Math.min(2, window.devicePixelRatio || 1));
      if (el.width !== px || el.height !== px) {
        el.width = el.height = px;
        gl.viewport(0, 0, px, px);
      }
      gl.uniform2f(center, x, y);
      gl.uniform2f(extent, w, h);
      gl.uniform1f(width, px);
      gl.uniform1f(bend, curve);
      gl.uniform1f(split, fringe);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/**
 * Official React Bits FocusLens WebGL2 magnifier, tuned for KORA ALIBAUG:
 * - Zero idle GPU allocations on initial page load (initializes WebGL texture cleanly on first pointer/focus entry).
 * - Automatically degrades to a plain architectural <img> on mobile viewports, touch devices, and reduced motion.
 * - Unobtrusive restrained circular glass rim (`showBadge={false}`), paired seamlessly with the custom drafting reticle.
 */
export default function FocusLens({
  src,
  alt = 'Image',
  zoom = 1.88,
  diameter = 180,
  refraction = 0.42,
  dispersion = 0.2,
  softness = 0.15,
  width = '100%',
  aspectRatio,
  radius = 0,
  showBadge = false,
  fillParent = true,
  imgWidth,
  imgHeight,
  loading = 'lazy',
  decoding = 'async',
  imgClassName = '',
  onImageLoad,
  onPinChange,
  className = '',
}) {
  const button = useRef(null);
  const picture = useRef(null);
  const disk = useRef(null);
  const canvas = useRef(null);
  const pointer = useRef({ x: 0.5, y: 0.5 });
  const clientPos = useRef({ x: -9999, y: -9999, hasSample: false });

  const [active, setActive] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [lensEnabled, setLensEnabled] = useState(false);

  const wake = useRef(() => {});
  const params = useRef({ zoom, diameter, refraction, dispersion, softness, visible: false });
  const visible = lensEnabled && (pinned || active);

  // Enable WebGL Focus Lens only on desktop fine-pointer devices with motion enabled
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mq = window.matchMedia(
      '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );

    const syncCapability = () => {
      const supported = Boolean(mq.matches);
      setLensEnabled(supported);
      if (!supported) {
        setActive(false);
        setPinned(false);
      }
    };

    syncCapability();
    mq.addEventListener('change', syncCapability);
    return () => mq.removeEventListener('change', syncCapability);
  }, []);

  useEffect(() => {
    params.current = { zoom, diameter, refraction, dispersion, softness, visible };
    wake.current();
  }, [zoom, diameter, refraction, dispersion, softness, visible]);

  useEffect(() => {
    if (!lensEnabled) return undefined;

    const host = button.current;
    const img = picture.current;
    const lens = disk.current;
    const surface = canvas.current;
    if (!host || !img || !lens || !surface) return undefined;

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let last = 0;
    let glass = null;
    let disposed = false;
    let x = 0.5;
    let y = 0.5;
    let w = host.clientWidth;
    let h = host.clientHeight;

    const ensureGlass = () => {
      if (glass || disposed || !img.complete || !img.naturalWidth) return glass;
      glass = magnifier(surface, img);
      surface.hidden = !glass;
      lens.style.backgroundImage = glass ? 'none' : `url(${JSON.stringify(img.currentSrc || img.src)})`;
      return glass;
    };

    const paint = (now) => {
      raf = 0;
      const opts = params.current;
      if (!opts.visible || !w || !h || !img.naturalWidth) {
        last = 0;
        return;
      }

      if (!glass) {
        ensureGlass();
      }

      const dt = last ? Math.min(64, now - last) : 0;
      const k =
        !last || mqReduced.matches || opts.softness <= 0
          ? 1
          : 1 - Math.exp(-dt / (225 * opts.softness));
      last = now;
      x += (pointer.current.x - x) * k;
      y += (pointer.current.y - y) * k;
      const m = Math.max(1, opts.zoom);
      const fit = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const iw = fit * img.naturalWidth;
      const ih = fit * img.naturalHeight;
      const size = Math.max(1, Math.min(opts.diameter, Math.min(w, h) * 0.9));
      const half = size * 0.5;
      const cx = clamp(x * w, half + 2, w - half - 2);
      const cy = clamp(y * h, half + 2, h - half - 2);
      const u = clamp(0.5 + ((x - 0.5) * w) / iw, half / (iw * m), 1 - half / (iw * m));
      const v = clamp(0.5 + ((y - 0.5) * h) / ih, half / (ih * m), 1 - half / (ih * m));
      lens.style.width = `${size}px`;
      lens.style.translate = `${cx - half}px ${cy - half}px`;
      if (glass) {
        glass.draw(u, v, half / (iw * m), half / (ih * m), size, opts.refraction, opts.dispersion);
      } else {
        lens.style.backgroundSize = `${iw * m}px ${ih * m}px`;
        lens.style.backgroundPosition = `${half - u * iw * m}px ${half - v * ih * m}px`;
      }
      if (Math.abs(x - pointer.current.x) * w + Math.abs(y - pointer.current.y) * h > 0.05) {
        raf = requestAnimationFrame(paint);
      }
    };

    const sync = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const load = () => {
      glass?.dispose();
      glass = null;
      if (params.current.visible) {
        ensureGlass();
        sync();
      }
    };

    const lost = (e) => {
      e.preventDefault();
      glass = null;
      surface.hidden = true;
      lens.style.backgroundImage = `url(${JSON.stringify(img.currentSrc || img.src)})`;
      sync();
    };

    const handleScrollSync = () => {
      if (!params.current.visible) return;
      const rect = host.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        setActive(false);
        setPinned(false);
        return;
      }
      if (clientPos.current.hasSample && !pinned) {
        const inside =
          clientPos.current.x >= rect.left &&
          clientPos.current.x <= rect.right &&
          clientPos.current.y >= rect.top &&
          clientPos.current.y <= rect.bottom;
        if (!inside) {
          setActive(false);
        }
      }
    };

    const observer =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => {
            w = host.clientWidth;
            h = host.clientHeight;
            if (params.current.visible) sync();
          })
        : null;
    observer?.observe(host);
    img.addEventListener('load', load);
    surface.addEventListener('webglcontextlost', lost);
    surface.addEventListener('webglcontextrestored', load);
    window.addEventListener('scroll', handleScrollSync, { passive: true });
    wake.current = sync;

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer?.disconnect();
      img.removeEventListener('load', load);
      surface.removeEventListener('webglcontextlost', lost);
      surface.removeEventListener('webglcontextrestored', load);
      window.removeEventListener('scroll', handleScrollSync);
      glass?.dispose();
      wake.current = () => {};
    };
  }, [src, lensEnabled, pinned]);

  const track = (e) => {
    if (!lensEnabled || pinned) return;
    const rect = e.currentTarget.getBoundingClientRect();
    clientPos.current = { x: e.clientX, y: e.clientY, hasSample: true };
    pointer.current = {
      x: clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1),
      y: clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1),
    };
    setActive(true);
    wake.current();
  };

  const pin = (next) => {
    if (!lensEnabled) return;
    setPinned(next);
    onPinChange?.(next ? { ...pointer.current } : null);
  };

  const imgEl = (
    <img
      ref={picture}
      src={src}
      alt={alt}
      width={imgWidth}
      height={imgHeight}
      loading={loading}
      decoding={decoding}
      draggable={false}
      onLoad={onImageLoad}
      className={`h-full w-full object-cover object-center select-none pointer-events-none ${imgClassName}`}
    />
  );

  // Mobile, coarse touch, and reduced motion render pure static architectural photography without WebGL
  if (!lensEnabled) {
    return (
      <div
        className={`relative block overflow-hidden ${fillParent ? 'h-full w-full' : 'max-w-full'} ${className}`}
        style={aspectRatio && !fillParent ? { width, aspectRatio, borderRadius: radius } : { borderRadius: radius }}
      >
        {imgEl}
      </div>
    );
  }

  return (
    <button
      ref={button}
      data-cursor-focus-lens="true"
      className={`group relative block isolate overflow-hidden border-0 bg-transparent p-0 text-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#9A7B56] ${
        fillParent ? 'h-full w-full' : 'max-w-full'
      } ${className}`}
      style={{
        ...(fillParent ? {} : { width, aspectRatio }),
        borderRadius: radius,
        '--fl-scale': visible ? 1 : 0.72,
      }}
      type="button"
      aria-pressed={pinned}
      aria-label={`${alt}. Pin magnifier`}
      data-visible={visible}
      onPointerEnter={track}
      onPointerMove={track}
      onPointerDown={track}
      onPointerLeave={() => {
        clientPos.current.hasSample = false;
        setActive(false);
      }}
      onPointerCancel={() => {
        clientPos.current.hasSample = false;
        setActive(false);
      }}
      onClick={() => {
        if (pinned) setActive(false);
        pin(!pinned);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) {
          setActive(true);
          wake.current();
        }
      }}
      onBlur={() => setActive(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          if (pinned) pin(false);
          setActive(false);
          return;
        }
        const step = e.shiftKey ? 0.15 : 0.04;
        const delta = {
          ArrowLeft: [-step, 0],
          ArrowRight: [step, 0],
          ArrowUp: [0, -step],
          ArrowDown: [0, step],
        };
        if (!delta[e.key]) return;
        e.preventDefault();
        const [dx, dy] = delta[e.key];
        pointer.current = {
          x: clamp(pointer.current.x + dx, 0, 1),
          y: clamp(pointer.current.y + dy, 0, 1),
        };
        if (pinned) onPinChange?.({ ...pointer.current });
        setActive(true);
        wake.current();
      }}
    >
      {imgEl}

      <span
        ref={disk}
        data-focus-lens-disk="true"
        className="pointer-events-none absolute left-0 top-0 block aspect-square overflow-hidden rounded-full opacity-0 shadow-[0_12px_30px_rgba(20,21,20,0.45),0_2px_6px_rgba(20,21,20,0.28),0_0_0_1px_rgba(244,241,234,0.68)] [scale:var(--fl-scale)] group-data-[visible=true]:opacity-100 motion-safe:[transition:scale_.32s_cubic-bezier(.2,.8,.2,1.1),opacity_.18s_ease]"
        aria-hidden="true"
      >
        <canvas ref={canvas} className="size-full align-top" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-[#141514]/25"
        />
      </span>

      {showBadge && (
        <span
          className="pointer-events-none absolute bottom-[10px] right-[10px] flex items-center gap-[6px] rounded-[10px] bg-[#121214b3] px-[9px] py-[6px] text-[12px] font-medium leading-[16px]"
          aria-hidden="true"
        >
          {Math.max(1, zoom)}×
        </span>
      )}
    </button>
  );
}
