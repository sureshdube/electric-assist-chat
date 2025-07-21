import { Injectable } from '@nestjs/common';
import { promises as fs } from 'fs';
import { join } from 'path';

@Injectable()
export class UploadService {
  async getFile(filename: string) {
    const filePath = join('./uploads', filename);
    
    try {
      await fs.access(filePath);
      return filePath;
    } catch (error) {
      throw new Error('File not found');
    }
  }

  async deleteFile(filename: string) {
    const filePath = join('./uploads', filename);
    
    try {
      await fs.unlink(filePath);
      return { message: 'File deleted successfully' };
    } catch (error) {
      throw new Error('Failed to delete file');
    }
  }

  async getFileInfo(filename: string) {
    const filePath = join('./uploads', filename);
    
    try {
      const stats = await fs.stat(filePath);
      return {
        filename,
        size: stats.size,
        uploadedAt: stats.birthtime,
        lastModified: stats.mtime,
      };
    } catch (error) {
      throw new Error('File not found');
    }
  }
}