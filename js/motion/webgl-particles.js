/**
 * Shared Three.js atmospheric particle layer — a thin additive-blend
 * point-cloud canvas meant to sit behind hero overlay text, not replace a
 * photographic background. Used by hero-scene.js (home) and
 * vehicle-showcase.js (bikes/cars). Exposes window.MOTION.createParticleLayer.
 */
(function () {
    "use strict";
    if (!window.MOTION) window.MOTION = {};

    /**
     * @param {HTMLElement} container - positioned ancestor the canvas absolutely fills.
     * @param {HTMLElement} insertBefore - canvas is inserted just before this child.
     * @param {Array<{count:number,spread:{x,y,z},color:number,size:number,opacity:number}>} layers
     * @returns {{destroy: Function}|null}
     */
    window.MOTION.createParticleLayer = function (container, insertBefore, layers) {
        if (typeof THREE === "undefined" || !container) return null;

        var canvas = document.createElement("canvas");
        canvas.className = "heroScene";
        canvas.setAttribute("aria-hidden", "true");
        if (insertBefore) {
            container.insertBefore(canvas, insertBefore);
        } else {
            container.appendChild(canvas);
        }

        var width = container.clientWidth;
        var height = container.clientHeight;

        var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);

        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
        camera.position.z = 60;

        function makePoints(opts) {
            var positions = new Float32Array(opts.count * 3);
            for (var i = 0; i < opts.count; i++) {
                positions[i * 3] = (Math.random() - 0.5) * opts.spread.x;
                positions[i * 3 + 1] = (Math.random() - 0.5) * opts.spread.y;
                positions[i * 3 + 2] = (Math.random() - 0.5) * opts.spread.z;
            }
            var geometry = new THREE.BufferGeometry();
            geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
            var material = new THREE.PointsMaterial({
                color: opts.color, size: opts.size, transparent: true, opacity: opts.opacity,
                blending: THREE.AdditiveBlending, depthWrite: false
            });
            return new THREE.Points(geometry, material);
        }

        var points = layers.map(makePoints);
        points.forEach(function (p) { scene.add(p); });

        var mouseX = 0, mouseY = 0;
        function onMouseMove(e) {
            var rect = container.getBoundingClientRect();
            mouseX = (e.clientX - rect.left) / rect.width - 0.5;
            mouseY = (e.clientY - rect.top) / rect.height - 0.5;
        }
        container.addEventListener("mousemove", onMouseMove);

        var clock = new THREE.Clock();
        var visible = true;
        var destroyed = false;

        function animate() {
            if (destroyed) return;
            requestAnimationFrame(animate);
            if (!visible) return;
            var t = clock.getElapsedTime();
            points.forEach(function (p, i) {
                var dir = i % 2 === 0 ? 1 : -1;
                p.rotation.y = dir * t * (0.02 - i * 0.003) + mouseX * (0.25 - i * 0.05);
                p.rotation.x = mouseY * (0.15 - i * 0.03);
            });
            camera.position.x += (mouseX * 6 - camera.position.x) * 0.04;
            camera.position.y += (-mouseY * 4 - camera.position.y) * 0.04;
            camera.lookAt(0, 0, 0);
            renderer.render(scene, camera);
        }
        animate();

        var observer = new IntersectionObserver(function (entries) {
            visible = entries[0].isIntersecting;
        }, { threshold: 0 });
        observer.observe(container);

        function onResize() {
            width = container.clientWidth;
            height = container.clientHeight;
            renderer.setSize(width, height);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        }
        window.addEventListener("resize", onResize);

        return {
            destroy: function () {
                destroyed = true;
                observer.disconnect();
                window.removeEventListener("resize", onResize);
                container.removeEventListener("mousemove", onMouseMove);
                renderer.dispose();
                canvas.remove();
            }
        };
    };
})();
