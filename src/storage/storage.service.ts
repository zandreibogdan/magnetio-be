import { Injectable, OnModuleInit } from '@nestjs/common'
import * as fs from 'node:fs/promises'
import * as path from 'node:path'

@Injectable()
export class StorageService implements OnModuleInit {
  private uploadDir: string

  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads'
  }

  async onModuleInit() {
    await fs.mkdir(path.resolve(this.uploadDir, 'originals'), {
      recursive: true,
    })
    await fs.mkdir(path.resolve(this.uploadDir, 'print-ready'), {
      recursive: true,
    })
  }

  async saveOriginal(
    filename: string,
    buffer: Buffer,
  ): Promise<{ storagePath: string }> {
    const uniqueName = `${Date.now()}-${filename}`
    const storagePath = path.join('originals', uniqueName)
    const fullPath = path.resolve(this.uploadDir, storagePath)
    await fs.writeFile(fullPath, buffer)
    return { storagePath }
  }

  async savePrintReady(
    filename: string,
    buffer: Buffer,
  ): Promise<{ storagePath: string }> {
    const uniqueName = `${Date.now()}-${filename}`
    const storagePath = path.join('print-ready', uniqueName)
    const fullPath = path.resolve(this.uploadDir, storagePath)
    await fs.writeFile(fullPath, buffer)
    return { storagePath }
  }

  getFullPath(storagePath: string): string {
    return path.resolve(this.uploadDir, storagePath)
  }

  async readFile(storagePath: string): Promise<Buffer> {
    const fullPath = this.getFullPath(storagePath)
    return fs.readFile(fullPath)
  }
}
