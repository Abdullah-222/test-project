import { Injectable, BadRequestException, OnModuleInit } from '@nestjs/common';
// import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class FileUploadService implements OnModuleInit {
  // private s3Client: S3Client;
  // private bucketName: string;
  // private region: string;
  private uploadDir: string;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    // S3 setup (disabled for local dev)
    // const bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME');
    // const region = this.configService.get<string>('AWS_REGION');
    // const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    // const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');
    // if (!bucketName || !region || !accessKeyId || !secretAccessKey) {
    //   throw new Error('Missing AWS S3 configuration. Check your environment variables.');
    // }
    // this.bucketName = bucketName;
    // this.region = region;
    // this.s3Client = new S3Client({
    //   region,
    //   credentials: { accessKeyId, secretAccessKey },
    // });

    // Local uploads directory setup
    this.uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  /**
   * Generate a unique filename for S3 uploads
   */
  private generateUniqueFileName(originalName: string): string {
    const fileExtension = originalName.split('.').pop() || 'unknown';
    const randomString = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    return `${timestamp}-${randomString}.${fileExtension}`;
  }

  /**
   * Upload file to S3 bucket and return the direct URL
   */
  async uploadFile(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    try {
      // Local save
      const filename = this.generateUniqueFileName(file.originalname);
      const filePath = path.join(this.uploadDir, filename);
      fs.writeFileSync(filePath, file.buffer);
      // Public URL served by Nest static assets (configured in main.ts)
      const base = this.configService.get<string>('APP_BASE_URL') || 'http://localhost:3000';
      const url = `${base}/uploads/${filename}`;
      return url;
    } catch (error) {
      throw new BadRequestException(`Failed to upload file: ${error.message}`);
    }
  }
  
  /**
   * Upload multiple files to S3 bucket and return the direct URLs
   */
  async uploadMultipleFiles(files: Express.Multer.File[]): Promise<string[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('Files are required');
    }
    
    const uploadPromises = files.map(file => this.uploadFile(file));
    return Promise.all(uploadPromises);
  }
}