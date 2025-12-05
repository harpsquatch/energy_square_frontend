// Gradient Columns component with WebGL shader effects and mouse interaction

import React, { useEffect, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

interface GradientColumnsProps {
    gradientColors: string[]
    angle: number
    noise: number
    columnCount: number
    columnMinWidth: number
    mouseDampening: number
    mirrorGradient: boolean
    spotlightRadius: number
    spotlightSoftness: number
    spotlightOpacity: number
    distortAmount: number
    shineDirection: "left" | "right" | "top" | "bottom"
    mixBlendMode: string
    zIndex: number
    animationDuration: number
    enableClickThrough: boolean
    followCursor: boolean
    style?: CSSProperties
}

const MAX_COLORS = 8

function hexToRgb(hex: string) {
    const parsed = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return parsed
        ? {
              r: parseInt(parsed[1] || "0", 16),
              g: parseInt(parsed[2] || "0", 16),
              b: parseInt(parsed[3] || "0", 16),
          }
        : { r: 0, g: 0, b: 0 }
}

// Optimized color parsing with caching
const colorCache = new Map<string, { r: number; g: number; b: number }>()

function parseColor(str: string): { r: number; g: number; b: number } {
    if (!str) return { r: 0, g: 0, b: 0 }

    // Check cache first
    const cached = colorCache.get(str)
    if (cached) return cached

    let result: { r: number; g: number; b: number }

    // If already rgba(...)
    if (str.startsWith("rgb")) {
        const matches = str.match(/\d+/g)
        if (matches && matches.length >= 3) {
            result = {
                r: Number(matches[0]),
                g: Number(matches[1]),
                b: Number(matches[2]),
            }
        } else {
            result = { r: 0, g: 0, b: 0 }
        }
    } else {
        // Hex fallback - optimized regex
        const parsed = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(str)
        result = parsed && parsed[1] && parsed[2] && parsed[3]
            ? {
                  r: parseInt(parsed[1], 16),
                  g: parseInt(parsed[2], 16),
                  b: parseInt(parsed[3], 16),
              }
            : { r: 0, g: 0, b: 0 }
    }

    // Cache result (limit cache size to prevent memory leaks)
    if (colorCache.size > 100) {
        const firstKey = colorCache.keys().next().value
        if (firstKey !== undefined) {
            colorCache.delete(firstKey)
        }
    }
    colorCache.set(str, result)
    return result
}

// Function to interpolate between colors in the gradient array
const preStop = (offset: number, colors: string[]): string => {
    if (colors.length === 0) return "#000000"
    if (colors.length === 1) return colors[0]!

    const clampedOffset = Math.max(0, Math.min(1, offset))
    const scaledPosition = clampedOffset * (colors.length - 1)
    const lowerIndex = Math.floor(scaledPosition)
    const upperIndex = Math.min(lowerIndex + 1, colors.length - 1)
    const localOffset = scaledPosition - lowerIndex

    if (lowerIndex === upperIndex) return colors[lowerIndex]!

    const color1 = parseColor(colors[lowerIndex]!)
    const color2 = parseColor(colors[upperIndex]!)

    const r = Math.round(color1.r + (color2.r - color1.r) * localOffset)
    const g = Math.round(color1.g + (color2.g - color1.g) * localOffset)
    const b = Math.round(color1.b + (color2.b - color1.b) * localOffset)

    return `rgb(${r}, ${g}, ${b})`
}

// Helper function to generate gradient stops
const generateGradientStops = (
    gradientColors: string[],
    stopCount: number = 10
) => {
    return Array.from({ length: stopCount }, (_, i) => {
        const offset = i / (stopCount - 1) // 0 → 1
        return {
            offset: `${offset * 100}%`,
            stopColor: preStop(offset, gradientColors),
        }
    })
}

// Optimized prepStops with caching
const stopsCache = new Map<string, { arr: [number, number, number][]; count: number }>()

const prepStops = (stops?: string[]): { arr: [number, number, number][]; count: number } => {
    const cacheKey = stops?.join(",") || "default"
    const cached = stopsCache.get(cacheKey)
    if (cached) return cached

    const base = (stops && stops.length ? stops : ["#FF9FFC", "#5227FF"]).slice(
        0,
        MAX_COLORS
    ) as string[]
    if (base.length === 1) base.push(base[0]!)
    while (base.length < MAX_COLORS) base.push(base[base.length - 1]!)
    
    const arr: [number, number, number][] = new Array(MAX_COLORS)
    const inv255 = 1 / 255 // Pre-calculate division
    
    for (let i = 0; i < MAX_COLORS; i++) {
        const rgb = parseColor(base[i]!)
        arr[i] = [rgb.r * inv255, rgb.g * inv255, rgb.b * inv255]
    }
    const count = Math.max(2, Math.min(MAX_COLORS, stops?.length ?? 2))
    
    const result = { arr, count }
    
    // Cache result (limit cache size)
    if (stopsCache.size > 50) {
        const firstKey = stopsCache.keys().next().value
        if (firstKey !== undefined) {
            stopsCache.delete(firstKey)
        }
    }
    stopsCache.set(cacheKey, result)
    return result
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
function GradientColumns(props: GradientColumnsProps) {
    const {
        gradientColors = ["#FF9FFC", "#5227FF"],
        angle = 0,
        noise = 0.3,
        columnCount = 16,
        columnMinWidth = 60,
        mouseDampening = 0.15,
        mirrorGradient = false,
        spotlightRadius = 0.5,
        spotlightSoftness = 1,
        spotlightOpacity = 1,
        distortAmount = 0,
        shineDirection = "left",
        mixBlendMode = "normal",
        zIndex = 0,
        animationDuration = 4000,
        enableClickThrough = true,
        followCursor = true,
    } = props

    const containerRef = useRef<HTMLDivElement | null>(null)
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const rafRef = useRef<number | null>(null)
    const glRef = useRef<WebGLRenderingContext | null>(null)
    const programRef = useRef<WebGLProgram | null>(null)
    const mouseTargetRef = useRef<[number, number]>([0, 0])
    const mouseCurrentRef = useRef<[number, number]>([0, 0])
    const lastTimeRef = useRef<number>(0)
    const uniformsRef = useRef<{ [key: string]: WebGLUniformLocation | null }>(
        {}
    )
    const isStatic = useIsStaticRenderer()

    // Mobile detection and auto-animation state
    const isMobileRef = useRef<boolean>(false)
    const autoAnimationStartTimeRef = useRef<number>(0)
    const [isMobile, setIsMobile] = React.useState<boolean>(false)

    // Cache previous prop values to avoid redundant uniform updates
    const prevPropsRef = useRef<{
        gradientColors?: string[]
        angle?: number
        noise?: number
        spotlightRadius?: number
        spotlightSoftness?: number
        spotlightOpacity?: number
        mirrorGradient?: boolean
        distortAmount?: number
        shineDirection?: "left" | "right" | "top" | "bottom"
    }>({})

    // Cache device pixel ratio
    const dprRef = useRef<number>(
        typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1
    )

    // Detect if device is mobile (not tablet)
    useEffect(() => {
        if (typeof window !== "undefined") {
            const mobile =
                /iPhone|iPod|Android/i.test(navigator.userAgent) &&
                !/iPad/i.test(navigator.userAgent)
            isMobileRef.current = mobile
            setIsMobile(mobile)
        }
    }, [])

    useEffect(() => {
        if (isStatic) return

        const container = containerRef.current
        if (!container) return

        // Create canvas
        const canvas = document.createElement("canvas")
        canvasRef.current = canvas
        canvas.style.width = "100%"
        canvas.style.height = "100%"
        canvas.style.display = "block"
        canvas.style.pointerEvents = "none"
        container.appendChild(canvas)

        // Try WebGL2 first, fallback to WebGL1
        let gl = canvas.getContext("webgl2", {
            alpha: true,
            antialias: true,
            preserveDrawingBuffer: false,
            powerPreference: "high-performance",
        }) as WebGLRenderingContext | null

        if (!gl) {
            gl = canvas.getContext("webgl", {
                alpha: true,
                antialias: true,
                preserveDrawingBuffer: false,
                powerPreference: "high-performance",
            }) as WebGLRenderingContext | null
        }

        if (!gl) {
            console.error("WebGL not supported")
            return
        }
        glRef.current = gl

        // Enable blending for transparency
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

        // Vertex shader
        const vertexShaderSource = `
      attribute vec2 a_position;
      varying vec2 vUv;
      
      void main() {
        vUv = a_position * 0.5 + 0.5;
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `

        // Optimized fragment shader with better precision and performance
        const fragmentShaderSource = `
      #ifdef GL_ES
      precision highp float;
      #endif
      
      uniform vec3 iResolution;
      uniform vec2 iMouse;
      uniform float iTime;
      uniform float uAngle;
      uniform float uNoise;
      uniform float uColumnCount;
      uniform float uSpotlightRadius;
      uniform float uSpotlightSoftness;
      uniform float uSpotlightOpacity;
      uniform float uMirror;
      uniform float uDistort;
      uniform float uShineFlip;
      uniform float uShineHorizontal;
      uniform vec3 uColor0;
      uniform vec3 uColor1;
      uniform vec3 uColor2;
      uniform vec3 uColor3;
      uniform vec3 uColor4;
      uniform vec3 uColor5;
      uniform vec3 uColor6;
      uniform vec3 uColor7;
      uniform int uColorCount;
      
      varying vec2 vUv;
      
      // Optimized random function
      float rand(vec2 co) {
        return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
      }
      
      // Pre-compute rotation matrix components
      vec2 rotate2D(vec2 p, float a) {
        float c = cos(a);
        float s = sin(a);
        return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
      }
      
      // Optimized gradient color lookup - simplified branching
      vec3 getGradientColor(float t) {
        float tt = clamp(t, 0.0, 1.0);
        int count = uColorCount;
        if (count < 2) count = 2;
        float scaled = tt * float(count - 1);
        float seg = floor(scaled);
        float f = fract(scaled);
        
        // Optimized with early returns using conditional expressions
        if (seg < 1.0) return mix(uColor0, uColor1, f);
        if (seg < 2.0 && count > 2) return mix(uColor1, uColor2, f);
        if (seg < 3.0 && count > 3) return mix(uColor2, uColor3, f);
        if (seg < 4.0 && count > 4) return mix(uColor3, uColor4, f);
        if (seg < 5.0 && count > 5) return mix(uColor4, uColor5, f);
        if (seg < 6.0 && count > 6) return mix(uColor5, uColor6, f);
        if (seg < 7.0 && count > 7) return mix(uColor6, uColor7, f);
        if (count > 7) return uColor7;
        if (count > 6) return uColor6;
        if (count > 5) return uColor5;
        if (count > 4) return uColor4;
        if (count > 3) return uColor3;
        if (count > 2) return uColor2;
        return uColor1;
      }
      
      void main() {
        vec2 uv0 = vUv;
        float aspect = iResolution.x / iResolution.y;
        vec2 p = (uv0 * 2.0 - 1.0) * vec2(aspect, 1.0);
        vec2 pr = rotate2D(p, uAngle);
        pr.x /= aspect;
        vec2 uv = pr * 0.5 + 0.5;
        
        // Optimize distortion calculation
        vec2 uvMod = uv;
        float distort = uDistort * 0.01;
        uvMod += vec2(sin(uvMod.y * 6.0), cos(uvMod.x * 6.0)) * distort;
        
        // Optimize mirror calculation
        float t = mix(uvMod.x, 1.0 - abs(1.0 - 2.0 * fract(uvMod.x)), step(0.5, uMirror));
        vec3 base = getGradientColor(t);
        
        // Optimize spotlight calculation
        vec2 mouseNorm = iMouse.xy / iResolution.xy;
        vec2 diff = uv0 - mouseNorm;
        float d = length(diff);
        float r = max(uSpotlightRadius, 1e-4);
        float spot = (1.0 - 2.0 * pow(d / r, uSpotlightSoftness)) * uSpotlightOpacity;
        
        // Optimize stripe calculation
        float stripeCoord = mix(uvMod.x, uvMod.y, step(0.5, uShineHorizontal));
        float stripe = fract(stripeCoord * max(uColumnCount, 1.0));
        stripe = mix(stripe, 1.0 - stripe, step(0.5, uShineFlip));
        
        // Combine effects
        vec3 col = vec3(spot) + base - vec3(stripe);
        col += (rand(uv0 * iResolution.xy + iTime) - 0.5) * uNoise;
        
        // Optimize vignette
        col *= smoothstep(0.0, 0.5, uv0.y);
        
        gl_FragColor = vec4(col, 1.0);
      }
    `

        // Create shaders with better error handling
        const createShader = (
            type: number,
            source: string
        ): WebGLShader | null => {
            const shader = gl.createShader(type)
            if (!shader) {
                console.error("Failed to create shader")
                return null
            }
            gl.shaderSource(shader, source)
            gl.compileShader(shader)
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                const error = gl.getShaderInfoLog(shader)
                console.error("Shader compile error:", error)
                gl.deleteShader(shader)
                return null
            }
            return shader
        }

        const vertexShader = createShader(gl.VERTEX_SHADER, vertexShaderSource)
        const fragmentShader = createShader(
            gl.FRAGMENT_SHADER,
            fragmentShaderSource
        )

        if (!vertexShader || !fragmentShader) {
            console.error("Failed to create shaders")
            return
        }

        // Create and link program
        const program = gl.createProgram()
        if (!program) {
            console.error("Failed to create program")
            return
        }
        programRef.current = program

        gl.attachShader(program, vertexShader)
        gl.attachShader(program, fragmentShader)
        gl.linkProgram(program)

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            const error = gl.getProgramInfoLog(program)
            console.error("Program link error:", error)
            gl.deleteProgram(program)
            return
        }

        gl.useProgram(program)

        // Clean up shaders after linking
        gl.deleteShader(vertexShader)
        gl.deleteShader(fragmentShader)

        // Get uniform locations
        const uniforms = {
            iResolution: gl.getUniformLocation(program, "iResolution"),
            iMouse: gl.getUniformLocation(program, "iMouse"),
            iTime: gl.getUniformLocation(program, "iTime"),
            uAngle: gl.getUniformLocation(program, "uAngle"),
            uNoise: gl.getUniformLocation(program, "uNoise"),
            uColumnCount: gl.getUniformLocation(program, "uColumnCount"),
            uSpotlightRadius: gl.getUniformLocation(
                program,
                "uSpotlightRadius"
            ),
            uSpotlightSoftness: gl.getUniformLocation(
                program,
                "uSpotlightSoftness"
            ),
            uSpotlightOpacity: gl.getUniformLocation(
                program,
                "uSpotlightOpacity"
            ),
            uMirror: gl.getUniformLocation(program, "uMirror"),
            uDistort: gl.getUniformLocation(program, "uDistort"),
            uShineFlip: gl.getUniformLocation(program, "uShineFlip"),
            uShineHorizontal: gl.getUniformLocation(
                program,
                "uShineHorizontal"
            ),
            uColor0: gl.getUniformLocation(program, "uColor0"),
            uColor1: gl.getUniformLocation(program, "uColor1"),
            uColor2: gl.getUniformLocation(program, "uColor2"),
            uColor3: gl.getUniformLocation(program, "uColor3"),
            uColor4: gl.getUniformLocation(program, "uColor4"),
            uColor5: gl.getUniformLocation(program, "uColor5"),
            uColor6: gl.getUniformLocation(program, "uColor6"),
            uColor7: gl.getUniformLocation(program, "uColor7"),
            uColorCount: gl.getUniformLocation(program, "uColorCount"),
        }
        uniformsRef.current = uniforms

        // Create geometry - full screen quad
        const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])
        const buffer = gl.createBuffer()
        if (!buffer) {
            console.error("Failed to create buffer")
            return
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)

        const positionLocation = gl.getAttribLocation(program, "a_position")
        if (positionLocation === -1) {
            console.error("Failed to get position attribute location")
            return
        }
        gl.enableVertexAttribArray(positionLocation)
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)

        // Optimized uniform update function - only updates changed uniforms
        const updateUniforms = (force = false) => {
            try {
                const prev = prevPropsRef.current
                const { arr: colorArr, count: colorCount } = prepStops(gradientColors)

                // Ensure program is active before setting uniforms
                gl.useProgram(program)

                // Cache angle conversion
                const angleRad = (angle * Math.PI) / 180
                if (force || prev.angle !== angle) {
                    if (uniforms.uAngle) gl.uniform1f(uniforms.uAngle, angleRad)
                }

                if (force || prev.noise !== noise) {
                    if (uniforms.uNoise) gl.uniform1f(uniforms.uNoise, noise)
                }

                if (force || prev.spotlightRadius !== spotlightRadius) {
                    if (uniforms.uSpotlightRadius)
                        gl.uniform1f(uniforms.uSpotlightRadius, spotlightRadius)
                }

                if (force || prev.spotlightSoftness !== spotlightSoftness) {
                    if (uniforms.uSpotlightSoftness)
                        gl.uniform1f(uniforms.uSpotlightSoftness, spotlightSoftness)
                }

                if (force || prev.spotlightOpacity !== spotlightOpacity) {
                    if (uniforms.uSpotlightOpacity)
                        gl.uniform1f(uniforms.uSpotlightOpacity, spotlightOpacity)
                }

                if (force || prev.mirrorGradient !== mirrorGradient) {
                    if (uniforms.uMirror)
                        gl.uniform1f(uniforms.uMirror, mirrorGradient ? 1 : 0)
                }

                if (force || prev.distortAmount !== distortAmount) {
                    if (uniforms.uDistort) gl.uniform1f(uniforms.uDistort, distortAmount)
                }

                // Cache shine direction calculations
                const shineFlip = shineDirection === "right" || shineDirection === "bottom" ? 1 : 0
                const shineHorizontal = shineDirection === "top" || shineDirection === "bottom" ? 1 : 0

                if (force || prev.shineDirection !== shineDirection) {
                    if (uniforms.uShineFlip) gl.uniform1f(uniforms.uShineFlip, shineFlip)
                    if (uniforms.uShineHorizontal)
                        gl.uniform1f(uniforms.uShineHorizontal, shineHorizontal)
                }

                // Only update colors if gradient changed
                const colorsChanged = force || 
                    !prev.gradientColors || 
                    prev.gradientColors.length !== gradientColors.length ||
                    prev.gradientColors.some((c, i) => c !== gradientColors[i])

                if (colorsChanged) {
                    if (uniforms.uColorCount) gl.uniform1i(uniforms.uColorCount, colorCount)
                    // Batch color updates
                    if (uniforms.uColor0 && colorArr[0]) gl.uniform3fv(uniforms.uColor0, colorArr[0])
                    if (uniforms.uColor1 && colorArr[1]) gl.uniform3fv(uniforms.uColor1, colorArr[1])
                    if (uniforms.uColor2 && colorArr[2]) gl.uniform3fv(uniforms.uColor2, colorArr[2])
                    if (uniforms.uColor3 && colorArr[3]) gl.uniform3fv(uniforms.uColor3, colorArr[3])
                    if (uniforms.uColor4 && colorArr[4]) gl.uniform3fv(uniforms.uColor4, colorArr[4])
                    if (uniforms.uColor5 && colorArr[5]) gl.uniform3fv(uniforms.uColor5, colorArr[5])
                    if (uniforms.uColor6 && colorArr[6]) gl.uniform3fv(uniforms.uColor6, colorArr[6])
                    if (uniforms.uColor7 && colorArr[7]) gl.uniform3fv(uniforms.uColor7, colorArr[7])
                }

                // Update cache
                prevPropsRef.current = {
                    gradientColors: [...gradientColors],
                    angle,
                    noise,
                    spotlightRadius,
                    spotlightSoftness,
                    spotlightOpacity,
                    mirrorGradient,
                    distortAmount,
                    shineDirection,
                }
            } catch (error) {
                console.error("Error updating uniforms:", error)
            }
        }

        // Optimized resize function with cached DPR
        const resize = () => {
            try {
                const rect = container.getBoundingClientRect()
                // Update DPR cache if window is available
                if (typeof window !== "undefined") {
                    dprRef.current = window.devicePixelRatio || 1
                }
                const dpr = dprRef.current

                const width = rect.width * dpr
                const height = rect.height * dpr

                // Only resize if dimensions changed
                if (canvas.width !== width || canvas.height !== height) {
                    canvas.width = width
                    canvas.height = height
                    gl.viewport(0, 0, width, height)

                    if (uniforms.iResolution) {
                        gl.uniform3f(uniforms.iResolution, width, height, 1)
                    }
                }

                // Update column count based on min width
                const effectiveColumnCount = columnMinWidth && columnMinWidth > 0
                    ? Math.max(1, Math.min(columnCount || Infinity, Math.floor(rect.width / columnMinWidth)))
                    : Math.max(1, columnCount)

                if (uniforms.uColumnCount) {
                    gl.uniform1f(uniforms.uColumnCount, effectiveColumnCount)
                }

                // Initialize mouse position
                const cx = width * 0.5
                const cy = height * 0.5
                mouseTargetRef.current = [cx, cy]
                mouseCurrentRef.current = [cx, cy]
                if (uniforms.iMouse) {
                    gl.uniform2f(uniforms.iMouse, cx, cy)
                }
            } catch (error) {
                console.error("Error in resize:", error)
            }
        }

        resize()

        // Optimized mouse handling with throttling
        let rafScheduled = false
        const onPointerMove = (e: PointerEvent) => {
            try {
                if (!rafScheduled && followCursor && !isMobileRef.current) {
                    rafScheduled = true
                    requestAnimationFrame(() => {
                        rafScheduled = false
                        const rect = canvas.getBoundingClientRect()
                        const dpr = dprRef.current
                        const x = Math.max(0, Math.min(canvas.width, (e.clientX - rect.left) * dpr))
                        const y = Math.max(0, Math.min(canvas.height, (rect.height - (e.clientY - rect.top)) * dpr))
                        mouseTargetRef.current = [x, y]
                        if (mouseDampening <= 0 && uniforms.iMouse) {
                            gl.uniform2f(uniforms.iMouse, x, y)
                            mouseCurrentRef.current = [x, y]
                        }
                    })
                }
            } catch (error) {
                console.error("Error in pointer move:", error)
            }
        }
        window.addEventListener("pointermove", onPointerMove, { passive: true })

        // Set initial uniforms
        updateUniforms(true)

        // Resize observer with debouncing
        let resizeTimeout: number | null = null
        const resizeObserver = new ResizeObserver(() => {
            if (resizeTimeout) cancelAnimationFrame(resizeTimeout)
            resizeTimeout = requestAnimationFrame(resize)
        })
        resizeObserver.observe(container)

        // Optimized animation loop
        const loop = (t: number) => {
            rafRef.current = requestAnimationFrame(loop)

            try {
                // Cache time uniform update
                if (uniforms.iTime) {
                    gl.uniform1f(uniforms.iTime, t * 0.001)
                }

                // Check if we should follow cursor or use periodic animation
                const shouldAnimate = !followCursor || isMobileRef.current

                if (shouldAnimate) {
                    // Periodic left-to-right animation - optimized
                    if (autoAnimationStartTimeRef.current === 0) {
                        autoAnimationStartTimeRef.current = t
                    }

                    const elapsed = t - autoAnimationStartTimeRef.current
                    const duration = animationDuration * 1000
                    let progress = (elapsed % duration) / duration

                    // Reset start time when animation completes
                    if (elapsed >= duration) {
                        autoAnimationStartTimeRef.current = t
                        progress = 0
                    }

                    // Optimized position calculation
                    const canvasX = progress * canvas.width
                    const canvasY = canvas.height * 0.5

                    mouseTargetRef.current = [canvasX, canvasY]
                    mouseCurrentRef.current = [canvasX, canvasY]

                    if (uniforms.iMouse) {
                        gl.uniform2f(uniforms.iMouse, canvasX, canvasY)
                    }
                } else {
                    // Mouse dampening for cursor-following mode - optimized
                    if (mouseDampening > 0) {
                        if (!lastTimeRef.current) lastTimeRef.current = t
                        const dt = (t - lastTimeRef.current) * 0.001 // Convert to seconds
                        lastTimeRef.current = t
                        
                        // Optimized exponential interpolation
                        const tau = Math.max(1e-4, mouseDampening)
                        const factor = 1.0 - Math.exp(-dt / tau)
                        const target = mouseTargetRef.current
                        const cur = mouseCurrentRef.current
                        
                        cur[0] += (target[0] - cur[0]) * factor
                        cur[1] += (target[1] - cur[1]) * factor
                        
                        if (uniforms.iMouse) {
                            gl.uniform2f(uniforms.iMouse, cur[0], cur[1])
                        }
                    } else {
                        lastTimeRef.current = t
                    }
                }

                // Optimized clear and draw
                gl.clear(gl.COLOR_BUFFER_BIT)
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
            } catch (error) {
                console.error("Error in animation loop:", error)
            }
        }

        rafRef.current = requestAnimationFrame(loop)

        return () => {
            try {
                if (rafRef.current) cancelAnimationFrame(rafRef.current)
                window.removeEventListener("pointermove", onPointerMove)
                resizeObserver.disconnect()
                if (resizeTimeout) cancelAnimationFrame(resizeTimeout)
                if (canvas.parentElement === container) {
                    container.removeChild(canvas)
                }
                if (program) {
                    gl.deleteProgram(program)
                }
                if (buffer) {
                    gl.deleteBuffer(buffer)
                }
            } catch (error) {
                console.error("Error in cleanup:", error)
            }
        }
    }, [
        gradientColors,
        angle,
        noise,
        columnCount,
        columnMinWidth,
        mouseDampening,
        mirrorGradient,
        spotlightRadius,
        spotlightSoftness,
        spotlightOpacity,
        distortAmount,
        shineDirection,
        followCursor,
        animationDuration,
        isStatic,
    ])

    // Optimized uniform updates - only when props actually change
    // This effect is now handled by the main useEffect's updateUniforms function
    // which uses caching to avoid redundant updates

    if (isStatic) {
        // Static preview with CSS gradient
        const gradientString = `linear-gradient(${angle}deg, ${gradientColors.join(", ")})`
        return (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    background: gradientString,
                    mixBlendMode: "normal" as any,
                    zIndex,
                    ...props.style,
                }}
            />
        )
    }

    return (
        <div
            ref={containerRef}
            style={{
                width: "100%",
                height: "100%",
                overflow: "hidden",
                position: "relative",
                mixBlendMode: "normal" as any,
                zIndex,
                pointerEvents: enableClickThrough ? "none" : "auto",
                ...props.style,
            }}
        />
    )
}

GradientColumns.displayName = "Gradient Columns"

addPropertyControls(GradientColumns, {
    gradientColors: {
        type: ControlType.Array,
        title: "Gradient Colors",
        control: {
            type: ControlType.Color,
        },
        defaultValue: ["#FF9FFC", "#5227FF"],
        maxCount: 8,
    },
    mirrorGradient: {
        type: ControlType.Boolean,
        title: "Mirror Gradient",
        defaultValue: false,
        enabledTitle: "On",
        disabledTitle: "Off",
    },
    followCursor: {
        type: ControlType.Boolean,
        title: "Follow Cursor",
        defaultValue: true,
        enabledTitle: "On",
        disabledTitle: "Off",
    },
    shineDirection: {
        type: ControlType.Enum,
        title: "Shine Direction",
        options: ["left", "right", "top", "bottom"],
        optionTitles: ["Left", "Right", "Top", "Bottom"],
        defaultValue: "left",
        displaySegmentedControl: true,
    },
    angle: {
        type: ControlType.Number,
        title: "Angle",
        defaultValue: 0,
        min: -180,
        max: 180,
        step: 1,
        unit: "deg",
        displayStepper: true,
    },
    columnCount: {
        type: ControlType.Number,
        title: "Column Count",
        defaultValue: 16,
        min: 1,
        max: 100,
        step: 1,
        displayStepper: true,
    },
    columnMinWidth: {
        type: ControlType.Number,
        title: "Min Column Width",
        defaultValue: 60,
        min: 10,
        max: 200,
        step: 1,
        unit: "px",
        displayStepper: true,
    },
    noise: {
        type: ControlType.Number,
        title: "Noise",
        defaultValue: 0.3,
        min: 0,
        max: 1,
        step: 0.01,
    },

    spotlightRadius: {
        type: ControlType.Number,
        title: "Spotlight Radius",
        defaultValue: 0.5,
        min: 0.1,
        max: 2,
        step: 0.01,
    },
    spotlightSoftness: {
        type: ControlType.Number,
        title: "Spotlight Softness",
        defaultValue: 1,
        min: 0.1,
        max: 5,
        step: 0.1,
    },
    spotlightOpacity: {
        type: ControlType.Number,
        title: "Spotlight Opacity",
        defaultValue: 1,
        min: 0,
        max: 2,
        step: 0.01,
    },
    distortAmount: {
        type: ControlType.Number,
        title: "Distort Amount",
        defaultValue: 0,
        min: 0,
        max: 5,
        step: 0.1,
    },
    mouseDampening: {
        type: ControlType.Number,
        title: "Mouse Dampening",
        defaultValue: 0.15,
        min: 0,
        max: 1,
        step: 0.01,
    },
    animationDuration: {
        type: ControlType.Number,
        title: "Animation Duration",
        defaultValue: 4,
        min: 1,
        max: 10,
        step: 0.1,
        unit: "s",
        hidden: ({ followCursor }: { followCursor: boolean }) => followCursor,
    },
    enableClickThrough: {
        type: ControlType.Boolean,
        title: "Click Through",
        defaultValue: true,
        enabledTitle: "On",
        disabledTitle: "Off",
    },
    zIndex: {
        type: ControlType.Number,
        title: "Z-Index",
        defaultValue: 0,
        min: -100,
        max: 100,
        step: 1,
        displayStepper: true,
    },
})

export default GradientColumns
