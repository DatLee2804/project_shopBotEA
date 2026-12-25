import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as crypto from 'crypto';

export const MAX_EXECUTABLE_FILE_BYTES = 25 * 1024 * 1024; // 25MB
const ALLOWED_EXTENSIONS = ['.ex4', '.ex5'];

@Injectable()
export class StorageService {
  private getConfig() {
    const endpoint = process.env.S3_ENDPOINT?.trim() || '';
    const region =
      process.env.S3_REGION?.trim() || process.env.AWS_REGION?.trim() || 'auto';
    const bucketName =
      process.env.S3_BUCKET_NAME?.trim() ||
      process.env.AWS_S3_BUCKET?.trim() ||
      '';
    const accessKeyId =
      process.env.S3_ACCESS_KEY_ID?.trim() ||
      process.env.AWS_ACCESS_KEY_ID?.trim() ||
      '';
    const secretAccessKey =
      process.env.S3_SECRET_ACCESS_KEY?.trim() ||
      process.env.AWS_SECRET_ACCESS_KEY?.trim() ||
      '';

    return { endpoint, region, bucketName, accessKeyId, secretAccessKey };
  }

  isConfigured(): boolean {
    const { endpoint, bucketName, accessKeyId, secretAccessKey } =
      this.getConfig();
    if (!endpoint || !bucketName || !accessKeyId || !secretAccessKey) {
      return false;
    }
    const placeholders = ['dummy', 'your-access-key', 'your-secret-key', 'your-r2-'];
    const lowerCombined = `${endpoint} ${accessKeyId} ${secretAccessKey}`.toLowerCase();
    if (placeholders.some((p) => lowerCombined.includes(p)) || endpoint.includes('<account_id>')) {
      return false;
    }
    return true;
  }

  private createClient(): { client: S3Client; bucketName: string } {
    if (!this.isConfigured()) {
      throw new HttpException(
        {
          errorCode: 'STORAGE_NOT_CONFIGURED',
          message:
            'Hệ thống lưu trữ file Cloudflare R2 chưa được cấu hình. Vui lòng thiết lập các biến S3_ENDPOINT, S3_BUCKET_NAME, S3_ACCESS_KEY_ID và S3_SECRET_ACCESS_KEY.',
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const { endpoint, region, bucketName, accessKeyId, secretAccessKey } =
      this.getConfig();

    const client = new S3Client({
      region,
      endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    return { client, bucketName };
  }

  validateExecutableFile(fileName: string, fileSize: number): string {
    const trimmed = (fileName || '').trim();
    const dotIndex = trimmed.lastIndexOf('.');
    const ext = dotIndex >= 0 ? trimmed.substring(dotIndex).toLowerCase() : '';

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      throw new HttpException(
        {
          errorCode: 'BOT_002',
          message: 'Định dạng file không hợp lệ (Chỉ chấp nhận .ex4 hoặc .ex5)',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > MAX_EXECUTABLE_FILE_BYTES) {
      throw new HttpException(
        {
          errorCode: 'STORAGE_FILE_TOO_LARGE',
          message: 'Dung lượng file không hợp lệ (tối đa 25MB)',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    return ext;
  }

  async createPresignedUploadUrl(
    folder: 'bots' | 'indicators' | 'signals',
    productId: string,
    kind: 'main' | 'demo',
    fileName: string,
    fileSize: number,
  ): Promise<{ uploadUrl: string; fileKey: string; expiresIn: number; maxBytes: number }> {
    const ext = this.validateExecutableFile(fileName, fileSize);
    const { client, bucketName } = this.createClient();

    const safeToken = crypto.randomBytes(6).toString('hex');
    const fileKey = `${folder}/${productId}/${kind}-${Date.now()}-${safeToken}${ext}`;

    try {
      const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: fileKey,
        ContentType: 'application/octet-stream',
      });

      const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
      return {
        uploadUrl,
        fileKey,
        expiresIn: 300,
        maxBytes: MAX_EXECUTABLE_FILE_BYTES,
      };
    } catch {
      throw new HttpException(
        {
          errorCode: 'STORAGE_UPLOAD_SIGN_ERROR',
          message: 'Không thể tạo đường dẫn tải lên Cloudflare R2. Vui lòng kiểm tra cấu hình R2.',
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async verifyUploadedObject(fileKey: string, expectedPrefix: string): Promise<void> {
    if (!fileKey || !fileKey.startsWith(expectedPrefix)) {
      throw new HttpException(
        {
          errorCode: 'STORAGE_INVALID_KEY',
          message: 'Đường dẫn fileKey không hợp lệ cho sản phẩm này',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const dotIndex = fileKey.lastIndexOf('.');
    const ext = dotIndex >= 0 ? fileKey.substring(dotIndex).toLowerCase() : '';
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      throw new HttpException(
        {
          errorCode: 'BOT_002',
          message: 'Định dạng file không hợp lệ (Chỉ chấp nhận .ex4 hoặc .ex5)',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const { client, bucketName } = this.createClient();

    try {
      const head = await client.send(
        new HeadObjectCommand({
          Bucket: bucketName,
          Key: fileKey,
        }),
      );

      const contentLength = Number(head.ContentLength || 0);
      if (contentLength <= 0 || contentLength > MAX_EXECUTABLE_FILE_BYTES) {
        throw new HttpException(
          {
            errorCode: 'STORAGE_FILE_TOO_LARGE',
            message: 'File trên lưu trữ không hợp lệ hoặc vượt quá giới hạn 25MB',
          },
          HttpStatus.BAD_REQUEST,
        );
      }
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new HttpException(
        {
          errorCode: 'STORAGE_OBJECT_NOT_FOUND',
          message: 'Không tìm thấy file đã tải lên trên Cloudflare R2. Vui lòng upload lại.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async getPresignedDownloadUrl(key: string | null | undefined): Promise<string> {
    const trimmedKey = (key || '').trim();
    if (!trimmedKey || trimmedKey.includes('pending_upload')) {
      throw new HttpException(
        {
          errorCode: 'STORAGE_FILE_PENDING',
          message: 'File sản phẩm đang được cập nhật. Vui lòng quay lại sau hoặc liên hệ hỗ trợ.',
        },
        HttpStatus.NOT_FOUND,
      );
    }

    const { client, bucketName } = this.createClient();

    try {
      const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: trimmedKey,
      });

      return await getSignedUrl(client, command, { expiresIn: 60 });
    } catch {
      throw new HttpException(
        {
          errorCode: 'STORAGE_DOWNLOAD_ERROR',
          message: 'Không thể tạo link tải file từ Cloudflare R2 lúc này. Vui lòng thử lại sau.',
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
