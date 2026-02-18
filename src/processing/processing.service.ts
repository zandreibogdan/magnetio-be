import { Injectable } from '@nestjs/common'
import sharp from 'sharp'

export interface ProcessingResult {
  buffer: Buffer
  width: number
  height: number
  dpi: number
  mimeType: string
  filename: string
}

export interface ImageMetadata {
  width: number | undefined
  height: number | undefined
  dpiX: number | undefined
  dpiY: number | undefined
}

@Injectable()
export class ProcessingService {
  async getMetadata(buffer: Buffer): Promise<ImageMetadata> {
    const metadata = await sharp(buffer).metadata()
    return {
      width: metadata.width,
      height: metadata.height,
      dpiX: metadata.density,
      dpiY: metadata.density,
    }
  }

  async processForPrint(
    buffer: Buffer,
    options: {
      targetDpi: number
      targetWidthMm?: number
      targetHeightMm?: number
    },
  ): Promise<ProcessingResult> {
    const { targetDpi, targetWidthMm, targetHeightMm } = options

    let pipeline = sharp(buffer)
    const metadata = await sharp(buffer).metadata()

    let targetWidthPx: number | undefined
    let targetHeightPx: number | undefined

    if (targetWidthMm) {
      targetWidthPx = Math.round((targetWidthMm / 25.4) * targetDpi)
    }
    if (targetHeightMm) {
      targetHeightPx = Math.round((targetHeightMm / 25.4) * targetDpi)
    }

    if (targetWidthPx || targetHeightPx) {
      pipeline = pipeline.resize(targetWidthPx, targetHeightPx, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      })
    }

    pipeline = pipeline.png({ quality: 100 }).withMetadata({
      density: targetDpi,
    })

    const outputBuffer = await pipeline.toBuffer()
    const outputMeta = await sharp(outputBuffer).metadata()

    return {
      buffer: outputBuffer,
      width: outputMeta.width ?? metadata.width ?? 0,
      height: outputMeta.height ?? metadata.height ?? 0,
      dpi: targetDpi,
      mimeType: 'image/png',
      filename: `print-ready-${Date.now()}.png`,
    }
  }
}
