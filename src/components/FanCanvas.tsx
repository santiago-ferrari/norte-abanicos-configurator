import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import Konva from 'konva'
import {
  Stage,
  Layer,
  Group,
  Shape,
  Line,
  Circle,
  Ellipse,
  Text,
  Image as KonvaImage,
  Transformer,
  Rect,
} from 'react-konva'
import type { Product, RibColor } from '../types/product'
import type { DesignState, DesignTransform, EngravingState } from '../types/configurator'
import {
  computeLayout,
  canvasAngle,
  polar,
  toRad,
  innerRibAngles,
  foldAngles,
  defaultDesignTransform,
} from '../utils/fanGeometry'

export interface FanCanvasHandle {
  exportPNG: (pixelRatio?: number) => string | null
  centerDesign: () => void
}

interface FanCanvasProps {
  width: number
  height: number
  product: Product
  ribColor: RibColor
  design: DesignState
  engraving: EngravingState
  showPrintableGuide: boolean
  /** Permite seleccionar/transformar el diseño (tabs Vista completa y Tela) */
  allowSelection: boolean
  onTransformChange: (t: DesignTransform) => void
}

function useHtmlImage(src: string | null): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  useEffect(() => {
    if (!src) {
      setImg(null)
      return
    }
    let cancelled = false
    const image = new window.Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      if (!cancelled) setImg(image)
    }
    image.src = src
    return () => {
      cancelled = true
    }
  }, [src])
  return img
}

/** Polígono de una varilla: trapecio desde r0 hasta r1 sobre el ángulo theta. */
function ribPoints(
  cx: number,
  cy: number,
  thetaDeg: number,
  r0: number,
  r1: number,
  w0: number,
  w1: number,
): number[] {
  const a = (thetaDeg * Math.PI) / 180
  const px = Math.cos(a)
  const py = Math.sin(a)
  const base = polar(cx, cy, r0, thetaDeg)
  const tip = polar(cx, cy, r1, thetaDeg)
  return [
    base.x + px * w0, base.y + py * w0,
    tip.x + px * w1, tip.y + py * w1,
    tip.x - px * w1, tip.y - py * w1,
    base.x - px * w0, base.y - py * w0,
  ]
}

const FABRIC_BASE = '#f7f3ec'

const FanCanvas = forwardRef<FanCanvasHandle, FanCanvasProps>(function FanCanvas(
  {
    width,
    height,
    product,
    ribColor,
    design,
    engraving,
    showPrintableGuide,
    allowSelection,
    onTransformChange,
  },
  ref,
) {
  const stageRef = useRef<Konva.Stage>(null)
  const imageRef = useRef<Konva.Image>(null)
  const trRef = useRef<Konva.Transformer>(null)
  const [selected, setSelected] = useState(false)

  const layout = useMemo(() => computeLayout(width, height), [width, height])
  const { cx, cy, outerR, innerR, startTheta, endTheta } = layout

  const designImg = useHtmlImage(design.src)

  const ribs = useMemo(
    () => innerRibAngles(layout, product.ribCount),
    [layout, product.ribCount],
  )
  const folds = useMemo(
    () => foldAngles(layout, product.ribCount),
    [layout, product.ribCount],
  )

  // Auto-ajuste al cargar una imagen nueva (widthRel === 0 → pendiente).
  // Solo se auto-selecciona en el tab Tela, para no ensuciar la vista inicial.
  useEffect(() => {
    if (designImg && design.src && design.transform.widthRel === 0) {
      onTransformChange(defaultDesignTransform(designImg.width, designImg.height))
      if (showPrintableGuide) setSelected(true)
    }
  }, [designImg, design.src, design.transform.widthRel, onTransformChange, showPrintableGuide])

  // Al salir de los tabs de edición se oculta la selección
  useEffect(() => {
    if (!allowSelection) setSelected(false)
  }, [allowSelection])

  // Conectar/desconectar el Transformer
  useEffect(() => {
    const tr = trRef.current
    if (!tr) return
    if (selected && designImg && imageRef.current) {
      tr.nodes([imageRef.current])
    } else {
      tr.nodes([])
    }
    tr.getLayer()?.batchDraw()
  }, [selected, designImg, layout, design.transform])

  useImperativeHandle(
    ref,
    () => ({
      exportPNG(pixelRatio = 2) {
        const stage = stageRef.current
        if (!stage) return null
        const tr = trRef.current
        const wasVisible = tr?.visible() ?? false
        tr?.visible(false)
        stage.batchDraw()
        const url = stage.toDataURL({ pixelRatio, mimeType: 'image/png' })
        tr?.visible(wasVisible)
        stage.batchDraw()
        return url
      },
      centerDesign() {
        if (designImg) {
          onTransformChange(defaultDesignTransform(designImg.width, designImg.height))
        }
      },
    }),
    [designImg, onTransformChange],
  )

  // Path del sector de tela (anillo entre innerR y outerR)
  const drawFabricPath = (ctx: Konva.Context) => {
    ctx.beginPath()
    ctx.arc(cx, cy, outerR, canvasAngle(startTheta), canvasAngle(endTheta), false)
    ctx.arc(cx, cy, innerR, canvasAngle(endTheta), canvasAngle(startTheta), true)
    ctx.closePath()
  }

  const designScale = designImg ? (design.transform.widthRel * outerR) / designImg.width : 1

  const syncTransformFromNode = () => {
    const node = imageRef.current
    if (!node || !designImg) return
    onTransformChange({
      offsetU: (node.x() - cx) / outerR,
      offsetV: (node.y() - cy) / outerR,
      widthRel: (designImg.width * node.scaleX()) / outerR,
      rotation: node.rotation(),
    })
  }

  // Palas internas: anchas, casi tocándose en el borde de la tela (foto hero)
  const stepDeg = layout.spreadDeg / (product.ribCount + 1)
  const ribTipR = innerR * 1.06
  const bladeTipW = ribTipR * Math.tan(toRad(stepDeg * 0.3))
  const bladeBaseW = outerR * 0.02
  const bladeBaseR = -outerR * 0.1
  const guardW = outerR * 0.021

  return (
    <Stage
      ref={stageRef}
      width={width}
      height={height}
      onMouseDown={(e) => {
        const clickedImage = e.target === imageRef.current
        const clickedTransformer = e.target.getParent()?.className === 'Transformer'
        if (!clickedImage && !clickedTransformer) setSelected(false)
      }}
      onTouchStart={(e) => {
        const clickedImage = e.target === imageRef.current
        const clickedTransformer = e.target.getParent()?.className === 'Transformer'
        if (!clickedImage && !clickedTransformer) setSelected(false)
      }}
    >
      <Layer>
        {/* Fondo del escenario */}
        <Rect x={0} y={0} width={width} height={height} fill="#fafaf7" listening={false} />

        {/* 1. Sombra de apoyo en el piso */}
        <Circle
          x={cx}
          y={cy + outerR * 0.11}
          radius={outerR * 0.85}
          scaleY={0.10}
          listening={false}
          fillRadialGradientStartPoint={{ x: 0, y: 0 }}
          fillRadialGradientEndPoint={{ x: 0, y: 0 }}
          fillRadialGradientStartRadius={0}
          fillRadialGradientEndRadius={outerR * 0.85}
          fillRadialGradientColorStops={[0, 'rgba(30,25,18,0.22)', 0.7, 'rgba(30,25,18,0.08)', 1, 'rgba(30,25,18,0)']}
        />

        {/* 7. Pulsera de agarre (detrás del armazón) */}
        {product.hasWristStrap && (
          <Ellipse
            x={cx}
            y={cy + outerR * 0.13}
            radiusX={outerR * 0.05}
            radiusY={outerR * 0.095}
            stroke="#ebe3d2"
            strokeWidth={outerR * 0.02}
            listening={false}
            shadowColor="rgba(0,0,0,0.25)"
            shadowBlur={outerR * 0.02}
            shadowOffsetY={outerR * 0.012}
          />
        )}

        {/* 2. Varillas internas: palas anchas con roseta en la base */}
        {ribs.map((theta) => {
          const cap = polar(cx, cy, bladeBaseR, theta)
          return (
            <Group key={`rib-${theta}`} listening={false}>
              <Line
                points={ribPoints(cx, cy, theta, bladeBaseR, ribTipR, bladeBaseW, bladeTipW)}
                closed
                fill={ribColor.hex}
                stroke={ribColor.darkHex}
                strokeWidth={1}
                shadowColor="rgba(0,0,0,0.30)"
                shadowBlur={4}
                shadowOffsetX={1.5}
                shadowOffsetY={2.5}
              />
              <Circle
                x={cap.x}
                y={cap.y}
                radius={bladeBaseW}
                fill={ribColor.hex}
                stroke={ribColor.darkHex}
                strokeWidth={1}
              />
            </Group>
          )
        })}

        {/* 5a. Guía izquierda: por debajo de la tela, como en el producto real */}
        <Group listening={false}>
          <Line
            points={ribPoints(cx, cy, startTheta, -outerR * 0.105, outerR * 0.995, guardW, guardW * 1.1)}
            closed
            fill={ribColor.hex}
            stroke={ribColor.darkHex}
            strokeWidth={1.2}
            shadowColor="rgba(0,0,0,0.30)"
            shadowBlur={4}
            shadowOffsetX={-2}
            shadowOffsetY={2}
          />
          <Circle
            x={polar(cx, cy, -outerR * 0.105, startTheta).x}
            y={polar(cx, cy, -outerR * 0.105, startTheta).y}
            radius={guardW}
            fill={ribColor.hex}
            stroke={ribColor.darkHex}
            strokeWidth={1}
          />
        </Group>

        {/* 3+4. Tela: respaldo con sombra proyectada + diseño recortado por máscara */}
        <Shape
          listening={false}
          sceneFunc={(ctx, shape) => {
            drawFabricPath(ctx)
            ctx.fillStrokeShape(shape)
          }}
          fill={FABRIC_BASE}
          shadowColor="rgba(25,20,12,0.30)"
          shadowBlur={outerR * 0.07}
          shadowOffsetY={outerR * 0.035}
        />

        <Group clipFunc={drawFabricPath}>
          {/* Diseño del usuario (o estado vacío si no hay diseño elegido) */}
          {!designImg && design.src ? null : designImg ? (
            <KonvaImage
              ref={imageRef}
              image={designImg}
              x={cx + design.transform.offsetU * outerR}
              y={cy + design.transform.offsetV * outerR}
              offsetX={designImg.width / 2}
              offsetY={designImg.height / 2}
              scaleX={designScale}
              scaleY={designScale}
              rotation={design.transform.rotation}
              draggable={allowSelection}
              listening={allowSelection}
              onClick={() => setSelected(true)}
              onTap={() => setSelected(true)}
              onDragEnd={syncTransformFromNode}
              onTransformEnd={syncTransformFromNode}
              onMouseEnter={(e) => {
                const container = e.target.getStage()?.container()
                if (container) container.style.cursor = 'grab'
              }}
              onMouseLeave={(e) => {
                const container = e.target.getStage()?.container()
                if (container) container.style.cursor = 'default'
              }}
            />
          ) : (
            <Text
              x={cx - outerR * 0.5}
              y={cy - outerR * 0.78}
              width={outerR}
              align="center"
              text={'Arrastrá tu diseño aquí\nPNG · JPG · SVG'}
              fontSize={outerR * 0.045}
              lineHeight={1.5}
              fontFamily="Inter, sans-serif"
              fill="rgba(95,82,60,0.45)"
              listening={false}
            />
          )}

          {/* 9a. Pliegues: cuñas alternadas de luz y sombra */}
          {folds.slice(0, -1).map((a, i) => {
            const b = folds[i + 1]
            return (
              <Shape
                key={`wedge-${a}`}
                listening={false}
                sceneFunc={(ctx, shape) => {
                  const p1 = polar(cx, cy, outerR * 1.02, a)
                  const p2 = polar(cx, cy, outerR * 1.02, b)
                  ctx.beginPath()
                  ctx.moveTo(cx, cy)
                  ctx.lineTo(p1.x, p1.y)
                  ctx.lineTo(p2.x, p2.y)
                  ctx.closePath()
                  ctx.fillStrokeShape(shape)
                }}
                fill={i % 2 === 0 ? 'rgba(70,50,25,0.060)' : 'rgba(255,255,255,0.055)'}
              />
            )
          })}

          {/* 9b. Marca de la varilla bajo la tela */}
          {ribs.map((theta) => {
            const p1 = polar(cx, cy, innerR, theta)
            const p2 = polar(cx, cy, outerR, theta)
            return (
              <Line
                key={`ribline-${theta}`}
                points={[p1.x, p1.y, p2.x, p2.y]}
                stroke="rgba(60,42,20,0.10)"
                strokeWidth={Math.max(1.2, outerR * 0.004)}
                listening={false}
              />
            )
          })}

          {/* 9c. Brillo superior suave */}
          <Shape
            listening={false}
            sceneFunc={(ctx, shape) => {
              drawFabricPath(ctx)
              ctx.fillStrokeShape(shape)
            }}
            fillRadialGradientStartPoint={{ x: cx, y: cy - outerR * 1.15 }}
            fillRadialGradientEndPoint={{ x: cx, y: cy - outerR * 1.15 }}
            fillRadialGradientStartRadius={0}
            fillRadialGradientEndRadius={outerR * 1.5}
            fillRadialGradientColorStops={[0, 'rgba(255,255,255,0.16)', 0.55, 'rgba(255,255,255,0.04)', 1, 'rgba(40,30,15,0.05)']}
          />
        </Group>

        {/* Borde de la tela */}
        <Shape
          listening={false}
          sceneFunc={(ctx, shape) => {
            drawFabricPath(ctx)
            ctx.fillStrokeShape(shape)
          }}
          stroke="rgba(70,52,28,0.22)"
          strokeWidth={1.4}
        />

        {/* Guía de área imprimible (tab Tela) */}
        {showPrintableGuide && (
          <Shape
            listening={false}
            sceneFunc={(ctx, shape) => {
              drawFabricPath(ctx)
              ctx.fillStrokeShape(shape)
            }}
            stroke="#2f7fc1"
            strokeWidth={1.6}
            dash={[9, 7]}
            opacity={0.85}
          />
        )}

        {/* 5b. Guía derecha: por encima de la tela, con placa norte® */}
        <Group listening={false}>
          <Line
            points={ribPoints(cx, cy, endTheta, -outerR * 0.115, outerR * 1.045, guardW, guardW * 1.12)}
            closed
            fill={ribColor.hex}
            stroke={ribColor.darkHex}
            strokeWidth={1.2}
            shadowColor="rgba(0,0,0,0.35)"
            shadowBlur={5}
            shadowOffsetX={2}
            shadowOffsetY={3}
          />
          <Circle
            x={polar(cx, cy, -outerR * 0.115, endTheta).x}
            y={polar(cx, cy, -outerR * 0.115, endTheta).y}
            radius={guardW}
            fill={ribColor.hex}
            stroke={ribColor.darkHex}
            strokeWidth={1}
          />
          <Rect
            x={polar(cx, cy, outerR * 0.9, endTheta).x}
            y={polar(cx, cy, outerR * 0.9, endTheta).y}
            rotation={endTheta - 90}
            width={outerR * 0.15}
            height={outerR * 0.034}
            offsetX={outerR * 0.075}
            offsetY={outerR * 0.017}
            cornerRadius={outerR * 0.008}
            fill={ribColor.darkHex}
            opacity={0.95}
          />
          <Text
            text="norte®"
            x={polar(cx, cy, outerR * 0.9, endTheta).x}
            y={polar(cx, cy, outerR * 0.9, endTheta).y}
            rotation={endTheta - 90}
            width={outerR * 0.15}
            align="center"
            offsetX={outerR * 0.075}
            offsetY={outerR * 0.011}
            fontSize={outerR * 0.021}
            fontStyle="600"
            fontFamily="Space Grotesk, Inter, sans-serif"
            fill={ribColor.engravingHex}
            opacity={0.9}
          />
        </Group>

        {/* 8. Grabado láser sobre la varilla guía derecha */}
        {product.allowsEngraving && engraving.enabled && engraving.text.trim() !== '' && (
          <Text
            text={engraving.text.trim()}
            x={polar(cx, cy, innerR * 1.18, endTheta).x}
            y={polar(cx, cy, innerR * 1.18, endTheta).y}
            rotation={endTheta - 90}
            offsetY={outerR * 0.012}
            fontSize={outerR * 0.028}
            fontStyle="600"
            letterSpacing={1.5}
            fontFamily="Space Grotesk, Inter, sans-serif"
            fill={ribColor.engravingHex}
            opacity={0.95}
            listening={false}
          />
        )}

        {/* Colita en el pivote (modelos sin pulsera, como la foto hero) */}
        {!product.hasWristStrap && (
          <Rect
            x={cx}
            y={cy}
            rotation={52}
            width={outerR * 0.105}
            height={outerR * 0.027}
            offsetX={-outerR * 0.008}
            offsetY={outerR * 0.0135}
            cornerRadius={outerR * 0.0135}
            fill={ribColor.darkHex}
            listening={false}
            shadowColor="rgba(0,0,0,0.3)"
            shadowBlur={3}
            shadowOffsetY={2}
          />
        )}

        {/* 6. Remache */}
        <Circle
          x={cx}
          y={cy}
          radius={outerR * 0.029}
          listening={false}
          fillRadialGradientStartPoint={{ x: -outerR * 0.008, y: -outerR * 0.01 }}
          fillRadialGradientEndPoint={{ x: 0, y: 0 }}
          fillRadialGradientStartRadius={0}
          fillRadialGradientEndRadius={outerR * 0.034}
          fillRadialGradientColorStops={[0, '#9d9d9d', 0.5, '#5a5a5a', 1, '#2b2b2b']}
          stroke="#1b1b1b"
          strokeWidth={1}
          shadowColor="rgba(0,0,0,0.4)"
          shadowBlur={4}
          shadowOffsetY={2}
        />
        <Circle
          x={cx - outerR * 0.008}
          y={cy - outerR * 0.009}
          radius={outerR * 0.008}
          fill="rgba(255,255,255,0.6)"
          listening={false}
        />

        {/* Transformer para mover/escalar/rotar el diseño */}
        <Transformer
          ref={trRef}
          rotateEnabled
          keepRatio
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          anchorSize={11}
          anchorCornerRadius={6}
          anchorStroke="#1f3d33"
          anchorFill="#ffffff"
          borderStroke="#1f3d33"
          borderDash={[5, 4]}
          rotateAnchorOffset={28}
          boundBoxFunc={(oldBox, newBox) =>
            newBox.width < 24 || newBox.height < 24 ? oldBox : newBox
          }
        />
      </Layer>
    </Stage>
  )
})

export default FanCanvas
