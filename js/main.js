import * as THREE from 'three';

// WebGL detection
const Detector = {
    canvas: !!window.CanvasRenderingContext2D,
    webgl: (function () {
        try {
            var canvas = document.createElement('canvas');
            return !!window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
        } catch (e) {
            return false;
        }
    })(),
    workers: !!window.Worker,
    fileapi: window.File && window.FileReader && window.FileList && window.Blob,

    getWebGLErrorMessage: function () {
        var element = document.createElement('div');
        element.id = 'webgl-error-message';
        element.style.fontFamily = 'monospace';
        element.style.fontSize = '13px';
        element.style.fontWeight = 'normal';
        element.style.textAlign = 'center';
        element.style.background = '#fff';
        element.style.color = '#000';
        element.style.padding = '1.5em';
        element.style.width = '400px';
        element.style.margin = '5em auto 0';

        if (!this.webgl) {
            element.innerHTML = window.WebGLRenderingContext ? [
                'Your graphics card does not seem to support <a href="http://khronos.org/webgl/wiki/Getting_a_WebGL_Implementation" style="color:#000">WebGL</a>.<br />',
                'Find out how to get it <a href="http://get.webgl.org/" style="color:#000">here</a>.'
            ].join('\n') : [
                'Your browser does not seem to support <a href="http://khronos.org/webgl/wiki/Getting_a_WebGL_Implementation" style="color:#000">WebGL</a>.<br/>',
                'Find out how to get it <a href="http://get.webgl.org/" style="color:#000">here</a>.'
            ].join('\n');
        }

        return element;
    },

    addGetWebGLMessage: function (parameters) {
        var parent, id, element;

        parameters = parameters || {};

        parent = parameters.parent !== undefined ? parameters.parent : document.body;
        id = parameters.id !== undefined ? parameters.id : 'oldie';

        element = Detector.getWebGLErrorMessage();
        element.id = id;

        parent.appendChild(element);
    }
};

var GP = GP || {};

(function () {
    'use strict';

    if (!Detector.webgl) Detector.addGetWebGLMessage();

    GP.Universe = function (container, config) {
        config = config || {};
        this.config.antialias = config.antialias || false;

        this.container = container;

        var init = function (container) {
            var scene, camera, cameraAnchor, renderer;

            var lights, wall, balls;

            var wallSize = 100,
                wallSize2 = wallSize / 2;

            // scene
            scene = new THREE.Scene();

            // camera
            camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 500);
            camera.position.set(0, 0, 100);

            cameraAnchor = new THREE.Object3D();
            cameraAnchor.add(camera);

            scene.add(cameraAnchor);

            // lights
            lights = [];

            {
                var l;

                l = new THREE.AmbientLight(0xBBBBBB);
                lights.push(l);
                scene.add(l);

                l = new THREE.HemisphereLight(0x777777, 0, 0.1);
                l.position.set(0, 0, 500);
                lights.push(l);
                scene.add(l);

                l = new THREE.PointLight(0xEEEEEE, 0.8, wallSize * 3);
                l.position.set(wallSize, wallSize, 0);
                lights.push(l);
                scene.add(l);
            }

            // wall
            {
                var g = new THREE.PlaneGeometry(wallSize, wallSize);

                var m = new THREE.MeshPhongMaterial({
                    color: 0xffffff
                });

                wall = new THREE.Mesh(g, m);
                scene.add(wall);
            }

            // balls
            balls = [];

            // Texture loader for modern Three.js
            const textureLoader = new THREE.TextureLoader();

            var initBalls = function () {
                var radiusMin = wallSize * 0.05,
                    radiusMax = wallSize * 0.20,
                    posMax,
                    segW = 30,
                    segH = ~~(segW * 0.7);

                var r = function (max) {
                    return (~~(Math.random() * max));
                },
                    c = [0x0099CC, 0xAA66CC, 0x99CC00, 0xFFBB33, 0xFF4444], // colors
                    cl = c.length,
                    cli = 0, // color cursor
                    g, // temp geometry
                    m, // temp material
                    ball, // temp mesh
                    radius, // temp radius
                    pos; // temp pos

                var newPos = function (radius) {
                    var pos = new THREE.Vector2(),
                        tries = 5;

                    do {
                        pos = new THREE.Vector2(
                            r(posMax.x) - posMax.x / 2,
                            r(posMax.y) - posMax.y / 2
                        );
                    }
                    while (!validatePosition(radius, pos) && tries-- > 0)

                    return tries > 0 ? pos : null;
                };

                // avoid too much overlapping balls
                var validatePosition = function (radius, pos) {
                    var other,
                        d,
                        a, b;

                    for (var i = 0; i < balls.length; i++) {
                        other = balls[i];
                        if (other != undefined) {
                            a = Math.pow(other.position.x - pos.x, 2);
                            b = Math.pow(other.position.y - pos.y, 2);
                            d = Math.sqrt(a + b);

                            if (d < (other.radius + radius) * 0.75) return false;
                        }
                    }

                    return true;
                };

                for (var i = 0; i < 30; i++) {
                    radius = r(radiusMax - radiusMin) + radiusMin;
                    posMax = new THREE.Vector2(wallSize2 - radius, wallSize2 - radius);
                    pos = newPos(radius);

                    if (pos !== null) {
                        g = new THREE.SphereGeometry(radius, segW, segH, 0, Math.PI);

                        // Modern Three.js - removed deprecated 'ambient' property
                        m = new THREE.MeshPhongMaterial({
                            color: c[cli++],
                            specular: 0xbbbbbb,
                            shininess: 120,
                            specularMap: textureLoader.load("/brushedmetal.png")
                        });

                        ball = new THREE.Mesh(g, m);
                        ball.radius = radius;
                        ball.position.set(pos.x, pos.y, 0);
                        ball.name = "ball" + i;

                        balls.push(ball);
                        scene.add(ball);
                    }
                }

                console.log(balls.length + " balls created.");

            }.bind(this);
            window.setTimeout(initBalls, 1);

            // renderer
            renderer = (function initRenderer(scene) {
                var renderer = new THREE.WebGLRenderer({
                    antialias: config.antialias,
                    alpha: true
                });

                renderer.setSize(container.clientWidth, container.clientHeight);

                return renderer;

            })(scene);

            this.scene = scene;
            this.camera = camera;
            this.cameraAnchor = cameraAnchor;
            this.lights = lights;
            this.wall = wall;
            this.balls = balls;
            this.renderer = renderer;

            container.appendChild(this.canvas = renderer.domElement);

            onCanvasResize.call(this, this.canvas.clientWidth, this.canvas.clientHeight);

        };

        var onCanvasResize = function (w, h) {
            this.canvas.width = w;
            this.canvas.height = h;

            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();

            this.renderer.setSize(w, h);
        };

        this.startDate = Date.now();

        this.animate = function (time, delta) {

        };

        var lastTime = 0;

        this.render = (function () {
            var time = Date.now() - this.startDate,
                w = this.canvas.clientWidth,
                h = this.canvas.clientHeight;

            if (this.canvas.width != w || this.canvas.height != h) {
                onCanvasResize.call(this, w, h);
            }

            this.renderer.render(this.scene, this.camera);

            this.animate(time, time - lastTime);

            lastTime = time;

            requestAnimationFrame(this.render);

        }).bind(this);

        init.call(this, container);

        return this;
    };

    GP.Universe.prototype = {
        constructor: GP.Universe,

        config: {},

        container: null,
        canvas: null,

        camera: null,
        cameraAnchor: null,
        scene: null,
        renderer: null,

        floor: null,
        lights: null,

        startDate: null,
        render: null
    };

})();

var uni = new GP.Universe(document.getElementById('container'));
uni.render();
