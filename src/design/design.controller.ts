import { Controller } from '@nestjs/common'
import { Implement, implement, ORPCError } from '@orpc/nest'
import { contract } from '../contracts/index.js'
import { PrismaService } from '../prisma/prisma.service.js'
import { StorageService } from '../storage/storage.service.js'
import { ProcessingService } from '../processing/processing.service.js'

@Controller()
export class DesignController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly processing: ProcessingService,
  ) {}

  @Implement(contract.design.upload)
  upload() {
    return implement(contract.design.upload).handler(async ({ input }) => {
      const file = input.file
      const buffer = Buffer.from(await file.arrayBuffer())

      const metadata = await this.processing.getMetadata(buffer)

      const { storagePath } = await this.storage.saveOriginal(
        file.name,
        buffer,
      )

      return this.prisma.designFile.create({
        data: {
          originalFilename: file.name,
          storagePath,
          mimeType: file.type,
          fileSizeBytes: file.size,
          widthPx: metadata.width ?? null,
          heightPx: metadata.height ?? null,
          dpiX: metadata.dpiX ?? null,
          dpiY: metadata.dpiY ?? null,
        },
      })
    })
  }

  @Implement(contract.design.get)
  get() {
    return implement(contract.design.get).handler(async ({ input }) => {
      const design = await this.prisma.designFile.findUnique({
        where: { id: input.id },
      })
      if (!design) {
        throw new ORPCError('NOT_FOUND', { message: 'Design file not found' })
      }
      return design
    })
  }

  @Implement(contract.design.process)
  process() {
    return implement(contract.design.process).handler(async ({ input }) => {
      const design = await this.prisma.designFile.findUnique({
        where: { id: input.id },
      })
      if (!design) {
        throw new ORPCError('NOT_FOUND', { message: 'Design file not found' })
      }

      const originalBuffer = await this.storage.readFile(design.storagePath)

      const result = await this.processing.processForPrint(originalBuffer, {
        targetDpi: input.targetDpi,
        targetWidthMm: input.targetWidthMm,
        targetHeightMm: input.targetHeightMm,
      })

      const { storagePath } = await this.storage.savePrintReady(
        result.filename,
        result.buffer,
      )

      return this.prisma.printReadyFile.create({
        data: {
          designFileId: design.id,
          storagePath,
          mimeType: result.mimeType,
          fileSizeBytes: result.buffer.length,
          widthPx: result.width,
          heightPx: result.height,
          dpi: result.dpi,
        },
      })
    })
  }
}
